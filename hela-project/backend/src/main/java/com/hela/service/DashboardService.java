package com.hela.service;

import com.hela.dto.response.BudgetProgressResponse;
import com.hela.dto.response.DashboardResponse;
import com.hela.entity.Budget;
import com.hela.entity.User;
import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import com.hela.repository.BudgetRepository;
import com.hela.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final TransactionService transactionService;

    public DashboardResponse getDashboard(User user) {
        YearMonth currentMonth = YearMonth.now();
        LocalDateTime from = currentMonth.atDay(1).atStartOfDay();
        LocalDateTime to   = currentMonth.atEndOfMonth().atTime(23, 59, 59);

        // Totals
        BigDecimal totalIncome = orZero(transactionRepository
                .sumByTopCategoryForPeriod(user.getId(), TopCategory.INCOME, from, to));

        BigDecimal totalSpending = orZero(transactionRepository
                .sumByTopCategoryForPeriod(user.getId(), TopCategory.SPENDING, from, to));

        BigDecimal totalCharges = orZero(transactionRepository
                .sumTransactionCostsForPeriod(user.getId(), from, to));

        BigDecimal netBalance = totalIncome.subtract(totalSpending).subtract(totalCharges);

        // Latest M-Pesa balance
        BigDecimal latestBalance = transactionRepository
                .findFirstByUserIdOrderByTransactedAtDesc(user.getId())
                .map(tx -> tx.getBalanceAfter() != null ? tx.getBalanceAfter() : BigDecimal.ZERO)
                .orElse(BigDecimal.ZERO);

        // Category breakdown
        List<Object[]> rawBreakdown = transactionRepository
                .sumSpendingByCategoryForPeriod(user.getId(), from, to);

        Map<SpendingCategory, BigDecimal> categoryBreakdown = new HashMap<>();
        for (Object[] row : rawBreakdown) {
            if (row[0] != null) {
                categoryBreakdown.put((SpendingCategory) row[0], (BigDecimal) row[1]);
            }
        }

        // Transactions needing review count
        long reviewCount = transactionService.countTransactionsNeedingReview(user);

        // Budget progress for current month
        List<BudgetProgressResponse> budgetProgress =
                getBudgetProgress(user, currentMonth.atDay(1), from, to);

        return new DashboardResponse(
                latestBalance,
                totalIncome,
                totalSpending,
                totalCharges,
                netBalance,
                categoryBreakdown,
                reviewCount,
                budgetProgress,
                currentMonth.toString()
        );
    }

    private List<BudgetProgressResponse> getBudgetProgress(User user,
                                                            LocalDate month,
                                                            LocalDateTime from,
                                                            LocalDateTime to) {
        List<Budget> budgets = budgetRepository.findByUserIdAndMonth(user.getId(), month);
        List<BudgetProgressResponse> result = new ArrayList<>();

        for (Budget budget : budgets) {
            BigDecimal spent = orZero(transactionRepository.sumSpendingForCategoryAndPeriod(
                    user.getId(), budget.getSpendingCategory(), from, to));

            int percent = budget.getAmountLimit().compareTo(BigDecimal.ZERO) == 0 ? 0
                    : spent.multiply(BigDecimal.valueOf(100))
                           .divide(budget.getAmountLimit(), 0, java.math.RoundingMode.HALF_UP)
                           .intValue();

            result.add(new BudgetProgressResponse(
                    budget.getId(),
                    budget.getSpendingCategory(),
                    budget.getAmountLimit(),
                    spent,
                    Math.min(percent, 100),
                    percent > 100
            ));
        }

        return result;
    }

    private BigDecimal orZero(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }
}
