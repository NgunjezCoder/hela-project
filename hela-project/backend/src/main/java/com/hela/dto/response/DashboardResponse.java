package com.hela.dto.response;

import com.hela.enums.SpendingCategory;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DashboardResponse(
        BigDecimal mpesaBalance,
        BigDecimal totalIncome,
        BigDecimal totalSpending,
        BigDecimal totalCharges,
        BigDecimal netBalance,
        Map<SpendingCategory, BigDecimal> categoryBreakdown,
        long transactionsNeedingReview,
        List<BudgetProgressResponse> budgetProgress,
        String month
) {}
