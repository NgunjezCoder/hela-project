package com.hela.repository;

import com.hela.entity.SavingsGoal;
import com.hela.enums.SavingsGoalStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SavingsGoalRepository extends JpaRepository<SavingsGoal, UUID> {
    List<SavingsGoal> findByUserIdAndStatusOrderByCreatedAtDesc(UUID userId, SavingsGoalStatus status);
    List<SavingsGoal> findByUserIdOrderByCreatedAtDesc(UUID userId);
}
