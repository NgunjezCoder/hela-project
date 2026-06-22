package com.hela.service;

import com.hela.dto.response.RecurringChargeResponse;
import com.hela.entity.RecurringCharge;
import com.hela.entity.Transaction;
import com.hela.entity.User;
import com.hela.enums.TopCategory;
import com.hela.repository.RecurringChargeRepository;
import com.hela.repository.TransactionRepository;
import com.hela.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecurringChargeService {

    private final RecurringChargeRepository recurringChargeRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    // Minimum occurrences to be considered recurring
    private static final int MIN_OCCURRENCES = 2;
    // Max days between charges to be considered recurring (35 days covers monthly)
    private static final int MAX_FREQUENCY_DAYS = 35;
    // Days since last charge before flagging as "forgotten"
    private static final int FORGOTTEN_THRESHOLD_DAYS = 45;

    /**
     * Run nightly at 2 AM to detect recurring charges across all users.
     */
    @Scheduled(cron = "0 0 2 * * *")
    @Transactional
    public void detectAllUsers() {
        log.info("Starting recurring charge detection job");
        List<User> users = userRepository.findAll();
        users.forEach(this::detectForUser);
        log.info("Recurring charge detection complete for {} users", users.size());
    }

    @Transactional
    public void detectForUser(User user) {
        LocalDateTime since = LocalDateTime.now().minusMonths(3);
        List<Transaction> recent = transactionRepository
                .findByUserIdAndTransactedAtBetweenOrderByTransactedAtDesc(
                        user.getId(), since, LocalDateTime.now());

        // Group spending transactions by counterparty
        Map<String, List<Transaction>> byCounterparty = recent.stream()
                .filter(tx -> tx.getTopCategory() == TopCategory.SPENDING
                        && tx.getCounterparty() != null)
                .collect(Collectors.groupingBy(tx ->
                        tx.getCounterparty().toUpperCase().trim()));

        for (Map.Entry<String, List<Transaction>> entry : byCounterparty.entrySet()) {
            String counterparty = entry.getKey();
            List<Transaction> txs = entry.getValue();

            if (txs.size() < MIN_OCCURRENCES) continue;

            // Check average days between charges
            List<LocalDateTime> dates = txs.stream()
                    .map(Transaction::getTransactedAt)
                    .sorted()
                    .toList();

            long totalDays = 0;
            for (int i = 1; i < dates.size(); i++) {
                totalDays += ChronoUnit.DAYS.between(dates.get(i - 1), dates.get(i));
            }
            long avgDays = totalDays / (dates.size() - 1);

            if (avgDays > MAX_FREQUENCY_DAYS) continue;

            // Calculate average amount
            BigDecimal avgAmount = txs.stream()
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(txs.size()), 2, RoundingMode.HALF_UP);

            LocalDateTime lastCharged = dates.get(dates.size() - 1);
            long daysSinceLast = ChronoUnit.DAYS.between(lastCharged, LocalDateTime.now());
            boolean isForgotten = daysSinceLast > FORGOTTEN_THRESHOLD_DAYS;

            // Save or update
            recurringChargeRepository
                    .findByUserIdAndCounterpartyIgnoreCase(user.getId(), counterparty)
                    .ifPresentOrElse(
                            rc -> {
                                rc.setAverageAmount(avgAmount);
                                rc.setLastChargedAt(lastCharged);
                                rc.setFrequencyDays((short) avgDays);
                                rc.setIsFlagged(isForgotten);
                                recurringChargeRepository.save(rc);
                            },
                            () -> {
                                RecurringCharge rc = RecurringCharge.builder()
                                        .user(user)
                                        .counterparty(entry.getKey())
                                        .averageAmount(avgAmount)
                                        .lastChargedAt(lastCharged)
                                        .frequencyDays((short) avgDays)
                                        .isFlagged(isForgotten)
                                        .build();
                                recurringChargeRepository.save(rc);
                            }
                    );
        }
    }

    public List<RecurringChargeResponse> getForUser(User user) {
        return recurringChargeRepository.findByUserId(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<RecurringChargeResponse> getFlaggedForUser(User user) {
        return recurringChargeRepository.findByUserIdAndIsFlaggedTrue(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private RecurringChargeResponse toResponse(RecurringCharge rc) {
        return new RecurringChargeResponse(
                rc.getId(),
                rc.getCounterparty(),
                rc.getAverageAmount(),
                rc.getLastChargedAt(),
                rc.getFrequencyDays(),
                rc.getIsFlagged()
        );
    }
}
