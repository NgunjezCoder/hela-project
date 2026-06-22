package com.hela.service;

import com.hela.dto.response.InsightsResponse;
import com.hela.entity.User;
import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import com.hela.repository.RecurringChargeRepository;
import com.hela.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class InsightsService {

    private final TransactionRepository transactionRepository;
    private final RecurringChargeRepository recurringChargeRepository;

    public InsightsResponse getMonthlyInsights(User user, YearMonth month) {
        LocalDateTime from = month.atDay(1).atStartOfDay();
        LocalDateTime to   = month.atEndOfMonth().atTime(23, 59, 59);

        YearMonth prevMonth = month.minusMonths(1);
        LocalDateTime prevFrom = prevMonth.atDay(1).atStartOfDay();
        LocalDateTime prevTo   = prevMonth.atEndOfMonth().atTime(23, 59, 59);

        // Current month totals
        BigDecimal totalIncome   = orZero(transactionRepository.sumByTopCategoryForPeriod(user.getId(), TopCategory.INCOME, from, to));
        BigDecimal totalSpending = orZero(transactionRepository.sumByTopCategoryForPeriod(user.getId(), TopCategory.SPENDING, from, to));
        BigDecimal totalCharges  = orZero(transactionRepository.sumTransactionCostsForPeriod(user.getId(), from, to));
        BigDecimal netBalance    = totalIncome.subtract(totalSpending).subtract(totalCharges);

        // Previous month totals for comparison
        BigDecimal prevSpending  = orZero(transactionRepository.sumByTopCategoryForPeriod(user.getId(), TopCategory.SPENDING, prevFrom, prevTo));

        // Category breakdown
        List<Object[]> rawBreakdown = transactionRepository
                .sumSpendingByCategoryForPeriod(user.getId(), from, to);

        Map<SpendingCategory, BigDecimal> categoryBreakdown = new LinkedHashMap<>();
        SpendingCategory topCategory = null;
        BigDecimal topAmount = BigDecimal.ZERO;

        for (Object[] row : rawBreakdown) {
            if (row[0] != null) {
                SpendingCategory cat = (SpendingCategory) row[0];
                BigDecimal amt = (BigDecimal) row[1];
                categoryBreakdown.put(cat, amt);
                if (amt.compareTo(topAmount) > 0) {
                    topAmount = amt;
                    topCategory = cat;
                }
            }
        }

        // Prev month category breakdown for comparison
        List<Object[]> prevRaw = transactionRepository
                .sumSpendingByCategoryForPeriod(user.getId(), prevFrom, prevTo);

        Map<SpendingCategory, BigDecimal> prevBreakdown = new HashMap<>();
        for (Object[] row : prevRaw) {
            if (row[0] != null) prevBreakdown.put((SpendingCategory) row[0], (BigDecimal) row[1]);
        }

        // Build insight flags
        List<String> flags = new ArrayList<>();

        // Month-over-month spending change
        if (prevSpending.compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal change = totalSpending.subtract(prevSpending)
                    .multiply(BigDecimal.valueOf(100))
                    .divide(prevSpending, 0, RoundingMode.HALF_UP);

            if (change.compareTo(BigDecimal.valueOf(10)) > 0) {
                flags.add(String.format("Total spending is up %d%% vs last month", change.intValue()));
            } else if (change.compareTo(BigDecimal.valueOf(-10)) < 0) {
                flags.add(String.format("Great job — spending is down %d%% vs last month",
                        change.abs().intValue()));
            }
        }

        // Per-category MoM changes
        for (Map.Entry<SpendingCategory, BigDecimal> entry : categoryBreakdown.entrySet()) {
            BigDecimal prev = prevBreakdown.getOrDefault(entry.getKey(), BigDecimal.ZERO);
            if (prev.compareTo(BigDecimal.ZERO) == 0) continue;

            BigDecimal pct = entry.getValue().subtract(prev)
                    .multiply(BigDecimal.valueOf(100))
                    .divide(prev, 0, RoundingMode.HALF_UP);

            if (pct.compareTo(BigDecimal.valueOf(20)) > 0) {
                flags.add(String.format("%s spend is up %d%% vs last month",
                        formatCategory(entry.getKey()), pct.intValue()));
            }
        }

        // Forgotten subscriptions
        long flaggedSubs = recurringChargeRepository.findByUserIdAndIsFlaggedTrue(user.getId()).size();
        if (flaggedSubs > 0) {
            flags.add(String.format("You have %d recurring charge%s you may have forgotten",
                    flaggedSubs, flaggedSubs > 1 ? "s" : ""));
        }

        // High charges month
        if (totalCharges.compareTo(BigDecimal.valueOf(500)) > 0) {
            flags.add(String.format("You paid KES %.0f in M-PESA transaction fees this month",
                    totalCharges));
        }

        // Transaction count
        long txnCount = transactionRepository
                .findByUserIdAndTransactedAtBetweenOrderByTransactedAtDesc(user.getId(), from, to)
                .size();

        return new InsightsResponse(
                month.toString(),
                totalIncome,
                totalSpending,
                totalCharges,
                netBalance,
                txnCount,
                topCategory,
                categoryBreakdown,
                prevBreakdown,
                flags
        );
    }

    private String formatCategory(SpendingCategory cat) {
        return cat.name().replace("_", " ").toLowerCase();
    }

    private BigDecimal orZero(BigDecimal v) {
        return v != null ? v : BigDecimal.ZERO;
    }
}
