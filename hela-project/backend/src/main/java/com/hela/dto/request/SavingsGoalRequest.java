package com.hela.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SavingsGoalRequest(
        @NotBlank String title,
        @NotNull @Positive BigDecimal targetAmount,
        LocalDate deadline,
        String emoji
) {}
