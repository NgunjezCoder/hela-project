package com.hela.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public record AuthResponse(
        UUID userId,
        String phoneNumber,
        String displayName,
        boolean isPremium,
        LocalDateTime memberSince
) {}
