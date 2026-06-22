package com.hela.repository;

import com.hela.entity.Budget;
import com.hela.enums.SpendingCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BudgetRepository extends JpaRepository<Budget, UUID> {
    List<Budget> findByUserIdAndMonth(UUID userId, LocalDate month);
    Optional<Budget> findByUserIdAndSpendingCategoryAndMonth(
            UUID userId, SpendingCategory category, LocalDate month);
}
