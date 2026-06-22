package com.hela.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.util.UUID;

public record SavingsContributionRequest(
        @NotNull UUID transactionId,
        @Positive BigDecimal amount  // null = use full transaction amount
) {}
