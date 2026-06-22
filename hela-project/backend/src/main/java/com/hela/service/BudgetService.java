package com.hela.service;

import com.hela.dto.request.BudgetRequest;
import com.hela.dto.response.BudgetProgressResponse;
import com.hela.entity.Budget;
import com.hela.entity.User;
import com.hela.enums.SpendingCategory;
import com.hela.repository.BudgetRepository;
import com.hela.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;

    @Transactional
    public BudgetProgressResponse createOrUpdate(User user, BudgetRequest request) {
        LocalDate month = YearMonth.now().atDay(1);

        Budget budget = budgetRepository
                .findByUserIdAndSpendingCategoryAndMonth(user.getId(), request.category(), month)
                .orElseGet(() -> Budget.builder()
                        .user(user)
                        .spendingCategory(request.category())
                        .month(month)
                        .build());

        budget.setAmountLimit(request.amountLimit());
        budgetRepository.save(budget);

        return toProgress(user.getId(), budget, month);
    }

    public List<BudgetProgressResponse> getCurrentBudgets(User user) {
        LocalDate month = YearMonth.now().atDay(1);
        return budgetRepository.findByUserIdAndMonth(user.getId(), month)
                .stream()
                .map(b -> toProgress(user.getId(), b, month))
                .toList();
    }

    @Transactional
    public void delete(User user, UUID budgetId) {
        budgetRepository.findById(budgetId)
                .filter(b -> b.getUser().getId().equals(user.getId()))
                .ifPresent(budgetRepository::delete);
    }

    private BudgetProgressResponse toProgress(UUID userId, Budget budget, LocalDate month) {
        LocalDateTime from = month.atStartOfDay();
        LocalDateTime to   = YearMonth.from(month).atEndOfMonth().atTime(23, 59, 59);

        BigDecimal spent = orZero(transactionRepository.sumSpendingForCategoryAndPeriod(
                userId, budget.getSpendingCategory(), from, to));

        int percent = budget.getAmountLimit().compareTo(BigDecimal.ZERO) == 0 ? 0
                : spent.multiply(BigDecimal.valueOf(100))
                       .divide(budget.getAmountLimit(), 0, RoundingMode.HALF_UP)
                       .intValue();

        return new BudgetProgressResponse(
                budget.getId(),
                budget.getSpendingCategory(),
                budget.getAmountLimit(),
                spent,
                Math.min(percent, 100),
                percent > 100
        );
    }

    private BigDecimal orZero(BigDecimal v) {
        return v != null ? v : BigDecimal.ZERO;
    }
}
