package com.hela.service;

import com.hela.dto.request.SavingsContributionRequest;
import com.hela.dto.request.SavingsGoalRequest;
import com.hela.dto.response.SavingsGoalResponse;
import com.hela.entity.SavingsContribution;
import com.hela.entity.SavingsGoal;
import com.hela.entity.Transaction;
import com.hela.entity.User;
import com.hela.enums.SavingsGoalStatus;
import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import com.hela.repository.SavingsContributionRepository;
import com.hela.repository.SavingsGoalRepository;
import com.hela.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final SavingsContributionRepository savingsContributionRepository;
    private final TransactionRepository transactionRepository;

    @Transactional
    public SavingsGoalResponse create(User user, SavingsGoalRequest request) {
        SavingsGoal goal = SavingsGoal.builder()
                .user(user)
                .title(request.title())
                .targetAmount(request.targetAmount())
                .deadline(request.deadline())
                .emoji(request.emoji())
                .build();

        savingsGoalRepository.save(goal);
        return toResponse(goal);
    }

    public List<SavingsGoalResponse> getActive(User user) {
        return savingsGoalRepository
                .findByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), SavingsGoalStatus.ACTIVE)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<SavingsGoalResponse> getAll(User user) {
        return savingsGoalRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    /**
     * Link a transaction to a savings goal as a contribution.
     * Also re-tags the transaction as SPENDING > SAVINGS.
     */
    @Transactional
    public SavingsGoalResponse contribute(User user, UUID goalId,
                                          SavingsContributionRequest request) {
        SavingsGoal goal = savingsGoalRepository.findById(goalId)
                .filter(g -> g.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        Transaction tx = transactionRepository.findById(request.transactionId())
                .filter(t -> t.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        // Prevent duplicate contribution
        if (savingsContributionRepository.existsBySavingsGoalIdAndTransactionId(
                goalId, request.transactionId())) {
            throw new RuntimeException("Transaction already linked to this goal");
        }

        BigDecimal contributionAmount = request.amount() != null
                ? request.amount() : tx.getAmount();

        // Save contribution record
        SavingsContribution contribution = SavingsContribution.builder()
                .savingsGoal(goal)
                .transaction(tx)
                .amount(contributionAmount)
                .build();
        savingsContributionRepository.save(contribution);

        // Update goal progress
        goal.setCurrentAmount(goal.getCurrentAmount().add(contributionAmount));

        // Auto-complete if target reached
        if (goal.getCurrentAmount().compareTo(goal.getTargetAmount()) >= 0) {
            goal.setStatus(SavingsGoalStatus.COMPLETED);
            log.info("Savings goal '{}' completed for user {}", goal.getTitle(), user.getId());
        }

        savingsGoalRepository.save(goal);

        // Re-tag transaction as Savings
        tx.setTopCategory(TopCategory.SPENDING);
        tx.setSpendingCategory(SpendingCategory.SAVINGS);
        tx.setIsUserCategorized(true);
        tx.setNeedsReview(false);
        transactionRepository.save(tx);

        return toResponse(goal);
    }

    @Transactional
    public SavingsGoalResponse update(User user, UUID goalId, SavingsGoalRequest request) {
        SavingsGoal goal = savingsGoalRepository.findById(goalId)
                .filter(g -> g.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        goal.setTitle(request.title());
        goal.setTargetAmount(request.targetAmount());
        goal.setDeadline(request.deadline());
        goal.setEmoji(request.emoji());
        savingsGoalRepository.save(goal);

        return toResponse(goal);
    }

    @Transactional
    public void cancel(User user, UUID goalId) {
        savingsGoalRepository.findById(goalId)
                .filter(g -> g.getUser().getId().equals(user.getId()))
                .ifPresent(g -> {
                    g.setStatus(SavingsGoalStatus.CANCELLED);
                    savingsGoalRepository.save(g);
                });
    }

    private SavingsGoalResponse toResponse(SavingsGoal goal) {
        int percent = goal.getTargetAmount().compareTo(BigDecimal.ZERO) == 0 ? 0
                : goal.getCurrentAmount()
                      .multiply(BigDecimal.valueOf(100))
                      .divide(goal.getTargetAmount(), 0, RoundingMode.HALF_UP)
                      .intValue();

        BigDecimal remaining = goal.getTargetAmount().subtract(goal.getCurrentAmount());
        if (remaining.compareTo(BigDecimal.ZERO) < 0) remaining = BigDecimal.ZERO;

        return new SavingsGoalResponse(
                goal.getId(),
                goal.getTitle(),
                goal.getEmoji(),
                goal.getTargetAmount(),
                goal.getCurrentAmount(),
                remaining,
                Math.min(percent, 100),
                goal.getDeadline(),
                goal.getStatus(),
                goal.getCreatedAt()
        );
    }
}
