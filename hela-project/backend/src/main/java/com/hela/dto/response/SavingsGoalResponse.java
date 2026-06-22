package com.hela.dto.response;

import com.hela.enums.SavingsGoalStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record SavingsGoalResponse(
        UUID id,
        String title,
        String emoji,
        BigDecimal targetAmount,
        BigDecimal currentAmount,
        BigDecimal remainingAmount,
        int progressPercent,
        LocalDate deadline,
        SavingsGoalStatus status,
        LocalDateTime createdAt
) {}
