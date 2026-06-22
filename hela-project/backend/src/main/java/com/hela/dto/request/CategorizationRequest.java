package com.hela.dto.request;

import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import jakarta.validation.constraints.NotNull;

public record CategorizationRequest(
        @NotNull TopCategory topCategory,
        SpendingCategory spendingCategory,
        boolean rememberMerchant
) {}
