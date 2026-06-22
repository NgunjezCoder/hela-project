package com.hela.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record RecurringChargeResponse(
        UUID id,
        String counterparty,
        BigDecimal averageAmount,
        LocalDateTime lastChargedAt,
        Short frequencyDays,
        Boolean isFlagged
) {}
