package com.hela.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public record ProfileResponse(
        UUID id,
        String phoneNumber,
        String displayName,
        LocalDateTime memberSince,
        LocalDateTime lastSeenAt
) {}
