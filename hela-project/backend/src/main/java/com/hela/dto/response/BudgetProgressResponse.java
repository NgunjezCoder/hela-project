package com.hela.dto.response;

import com.hela.enums.SpendingCategory;

import java.math.BigDecimal;
import java.util.UUID;

public record BudgetProgressResponse(
        UUID budgetId,
        SpendingCategory category,
        BigDecimal limit,
        BigDecimal spent,
        int percentUsed,
        boolean isOverBudget
) {}
