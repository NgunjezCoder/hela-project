package com.hela.dto.response;

import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import com.hela.enums.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record TransactionResponse(
        UUID id,
        String mpesaTxnId,
        TransactionType type,
        TopCategory topCategory,
        SpendingCategory spendingCategory,
        BigDecimal amount,
        BigDecimal transactionCost,
        BigDecimal balanceAfter,
        String counterparty,
        String counterpartyPhone,
        String accountNumber,
        Boolean isUserCategorized,
        Boolean needsReview,
        LocalDateTime transactedAt
) {}
