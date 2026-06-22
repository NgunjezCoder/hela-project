package com.hela.dto.response;

import com.hela.enums.SpendingCategory;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record InsightsResponse(
        String month,
        BigDecimal totalIncome,
        BigDecimal totalSpending,
        BigDecimal totalCharges,
        BigDecimal netBalance,
        long transactionCount,
        SpendingCategory topSpendingCategory,
        Map<SpendingCategory, BigDecimal> categoryBreakdown,
        Map<SpendingCategory, BigDecimal> prevMonthBreakdown,
        List<String> insightFlags
) {}
