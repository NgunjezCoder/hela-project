package com.hela.service;

import com.hela.dto.response.StkPushResponse;
import com.hela.dto.response.SubscriptionResponse;
import com.hela.entity.Subscription;
import com.hela.entity.User;
import com.hela.enums.SubscriptionStatus;
import com.hela.repository.SubscriptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final DarajaService darajaService;

    private static final BigDecimal SUBSCRIPTION_AMOUNT = new BigDecimal("299.00");
    private static final int SUBSCRIPTION_DAYS = 30;

    /**
     * Initiate STK push — user will see M-Pesa prompt on phone.
     * Actual activation happens in handleCallback() after Daraja confirms.
     */
    public StkPushResponse initiate(User user) {
        return darajaService.initiateStkPush(
                user.getPhoneNumber(), user.getId().toString());
    }

    /**
     * Called by Daraja callback after successful payment.
     * Activates or extends subscription.
     */
    @Transactional
    public void handleCallback(String checkoutRequestId, String mpesaReference,
                               boolean success, String phoneNumber) {
        if (!success) {
            log.warn("Payment failed for checkoutId: {}", checkoutRequestId);
            return;
        }

        // Find user by phone
        // Note: In production, store checkoutRequestId in a pending_payments table
        // and look up by that instead of phone for better reliability
        subscriptionRepository.findAll().stream()
                .filter(s -> s.getUser().getPhoneNumber().equals(normalizeForLookup(phoneNumber)))
                .findFirst()
                .ifPresent(sub -> activateSubscription(sub, mpesaReference));
    }

    @Transactional
    public void activateSubscription(Subscription sub, String mpesaReference) {
        LocalDateTime now = LocalDateTime.now();

        // Extend from current expiry if still active, otherwise from now
        LocalDateTime startFrom = (sub.getExpiresAt() != null && sub.getExpiresAt().isAfter(now))
                ? sub.getExpiresAt() : now;

        sub.setStatus(SubscriptionStatus.ACTIVE);
        sub.setStartedAt(now);
        sub.setExpiresAt(startFrom.plusDays(SUBSCRIPTION_DAYS));
        sub.setMpesaReference(mpesaReference);
        sub.setAmountPaid(SUBSCRIPTION_AMOUNT);

        subscriptionRepository.save(sub);
        log.info("Subscription activated for user {} — expires {}",
                sub.getUser().getId(), sub.getExpiresAt());
    }

    public SubscriptionResponse getStatus(User user) {
        Subscription sub = subscriptionRepository
                .findTopByUserIdOrderByCreatedAtDesc(user.getId())
                .orElse(null);

        if (sub == null) {
            return new SubscriptionResponse(false, SubscriptionStatus.FREE, null, null);
        }

        // Auto-expire check
        if (sub.getStatus() == SubscriptionStatus.ACTIVE
                && sub.getExpiresAt() != null
                && sub.getExpiresAt().isBefore(LocalDateTime.now())) {
            sub.setStatus(SubscriptionStatus.EXPIRED);
            subscriptionRepository.save(sub);
        }

        return new SubscriptionResponse(
                sub.isActive(),
                sub.getStatus(),
                sub.getStartedAt(),
                sub.getExpiresAt()
        );
    }

    private String normalizeForLookup(String phone) {
        if (phone == null) return "";
        phone = phone.trim().replaceAll("[^\\d]", "");
        if (phone.startsWith("254")) phone = "0" + phone.substring(3);
        return "+" + (phone.startsWith("0") ? "254" + phone.substring(1) : phone);
    }
}
