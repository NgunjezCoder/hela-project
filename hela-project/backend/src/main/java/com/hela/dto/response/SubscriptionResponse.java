package com.hela.dto.response;

import com.hela.enums.SubscriptionStatus;

import java.time.LocalDateTime;

public record SubscriptionResponse(
        boolean isActive,
        SubscriptionStatus status,
        LocalDateTime startedAt,
        LocalDateTime expiresAt
) {}
