package com.hela.controller;

import com.hela.dto.response.StkPushResponse;
import com.hela.dto.response.SubscriptionResponse;
import com.hela.entity.User;
import com.hela.service.SubscriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final SubscriptionService subscriptionService;

    // GET /api/v1/payments/status
    @GetMapping("/status")
    public ResponseEntity<SubscriptionResponse> getStatus(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(subscriptionService.getStatus(user));
    }

    // POST /api/v1/payments/subscribe — triggers STK push to user's phone
    @PostMapping("/subscribe")
    public ResponseEntity<StkPushResponse> subscribe(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(subscriptionService.initiate(user));
    }

    /**
     * POST /api/v1/payments/callback
     * Daraja calls this after payment completes.
     * Must be publicly accessible (no auth) — whitelisted in SecurityConfig.
     */
    @PostMapping("/callback")
    public ResponseEntity<Map<String, String>> callback(@RequestBody Map<String, Object> payload) {
        try {
            Map<?, ?> body = (Map<?, ?>) payload.get("Body");
            Map<?, ?> stkCallback = (Map<?, ?>) body.get("stkCallback");

            String checkoutRequestId = (String) stkCallback.get("CheckoutRequestID");
            int resultCode = ((Number) stkCallback.get("ResultCode")).intValue();
            boolean success = resultCode == 0;

            String mpesaRef = null;
            String phone = null;

            if (success) {
                Map<?, ?> metadata = (Map<?, ?>) stkCallback.get("CallbackMetadata");
                if (metadata != null) {
                    java.util.List<?> items = (java.util.List<?>) metadata.get("Item");
                    for (Object item : items) {
                        Map<?, ?> i = (Map<?, ?>) item;
                        String name = (String) i.get("Name");
                        if ("MpesaReceiptNumber".equals(name)) mpesaRef = String.valueOf(i.get("Value"));
                        if ("PhoneNumber".equals(name)) phone = String.valueOf(i.get("Value"));
                    }
                }
            }

            subscriptionService.handleCallback(checkoutRequestId, mpesaRef, success, phone);

            // Daraja expects this exact response format
            return ResponseEntity.ok(Map.of("ResultCode", "0", "ResultDesc", "Accepted"));

        } catch (Exception e) {
            log.error("Callback processing error: {}", e.getMessage());
            return ResponseEntity.ok(Map.of("ResultCode", "0", "ResultDesc", "Accepted"));
        }
    }
}
