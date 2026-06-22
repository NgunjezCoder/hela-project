package com.hela.dto.request;

import com.hela.enums.SpendingCategory;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record BudgetRequest(
        @NotNull SpendingCategory category,
        @NotNull @Positive BigDecimal amountLimit
) {}
