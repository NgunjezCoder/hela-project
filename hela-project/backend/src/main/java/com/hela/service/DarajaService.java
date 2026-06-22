package com.hela.service;

import com.hela.dto.response.StkPushResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class DarajaService {

    private final RestTemplate restTemplate;

    @Value("${hela.mpesa.consumer-key}")
    private String consumerKey;

    @Value("${hela.mpesa.consumer-secret}")
    private String consumerSecret;

    @Value("${hela.mpesa.passkey}")
    private String passkey;

    @Value("${hela.mpesa.shortcode}")
    private String shortcode;

    @Value("${hela.mpesa.callback-url}")
    private String callbackUrl;

    @Value("${hela.mpesa.base-url}")
    private String baseUrl;

    private static final int SUBSCRIPTION_AMOUNT = 299;

    // -------------------------------------------------------------------------
    // STK PUSH
    // -------------------------------------------------------------------------

    /**
     * Initiates an STK Push to the user's phone for KES 299 subscription.
     * Daraja calls our callback URL on completion.
     */
    public StkPushResponse initiateStkPush(String phoneNumber, String userId) {
        try {
            String accessToken = getAccessToken();
            String timestamp   = getTimestamp();
            String password    = generatePassword(timestamp);

            Map<String, Object> body = new HashMap<>();
            body.put("BusinessShortCode", shortcode);
            body.put("Password", password);
            body.put("Timestamp", timestamp);
            body.put("TransactionType", "CustomerPayBillOnline");
            body.put("Amount", SUBSCRIPTION_AMOUNT);
            body.put("PartyA", normalizePhone(phoneNumber));
            body.put("PartyB", shortcode);
            body.put("PhoneNumber", normalizePhone(phoneNumber));
            body.put("CallBackURL", callbackUrl + "/api/v1/payments/callback");
            body.put("AccountReference", "HELA-" + userId.substring(0, 8).toUpperCase());
            body.put("TransactionDesc", "Hela Premium Subscription");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(accessToken);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    baseUrl + "/mpesa/stkpush/v1/processrequest",
                    request, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<?, ?> resp = response.getBody();
                String checkoutId = (String) resp.get("CheckoutRequestID");
                String responseCode = (String) resp.get("ResponseCode");

                log.info("STK push initiated for user {} — CheckoutID: {}", userId, checkoutId);

                return new StkPushResponse(
                        "0".equals(responseCode),
                        checkoutId,
                        (String) resp.get("ResponseDescription"),
                        (String) resp.get("CustomerMessage")
                );
            }

            return new StkPushResponse(false, null, "STK push failed", null);

        } catch (Exception e) {
            log.error("STK push error for user {}: {}", userId, e.getMessage());
            return new StkPushResponse(false, null, "Internal error", null);
        }
    }

    // -------------------------------------------------------------------------
    // OAUTH TOKEN
    // -------------------------------------------------------------------------

    private String getAccessToken() {
        String credentials = Base64.getEncoder()
                .encodeToString((consumerKey + ":" + consumerSecret).getBytes());

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Basic " + credentials);

        HttpEntity<Void> request = new HttpEntity<>(headers);

        ResponseEntity<Map> response = restTemplate.exchange(
                baseUrl + "/oauth/v1/generate?grant_type=client_credentials",
                HttpMethod.GET, request, Map.class);

        if (response.getBody() == null) throw new RuntimeException("Failed to get Daraja token");
        return (String) response.getBody().get("access_token");
    }

    // -------------------------------------------------------------------------
    // HELPERS
    // -------------------------------------------------------------------------

    private String generatePassword(String timestamp) {
        String raw = shortcode + passkey + timestamp;
        return Base64.getEncoder().encodeToString(raw.getBytes());
    }

    private String getTimestamp() {
        return LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
    }

    /**
     * Normalize phone to 254XXXXXXXXX format.
     * Handles: 07XXXXXXXX, +254XXXXXXXXX, 254XXXXXXXXX
     */
    private String normalizePhone(String phone) {
        if (phone == null) throw new IllegalArgumentException("Phone number is required");
        phone = phone.trim().replaceAll("[^\\d]", "");
        if (phone.startsWith("0")) phone = "254" + phone.substring(1);
        if (phone.startsWith("+")) phone = phone.substring(1);
        if (!phone.startsWith("254")) phone = "254" + phone;
        return phone;
    }
}
