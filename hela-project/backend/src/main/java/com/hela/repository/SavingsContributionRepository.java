package com.hela.repository;

import com.hela.entity.SavingsContribution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SavingsContributionRepository extends JpaRepository<SavingsContribution, UUID> {
    List<SavingsContribution> findBySavingsGoalId(UUID savingsGoalId);
    boolean existsBySavingsGoalIdAndTransactionId(UUID savingsGoalId, UUID transactionId);
}
