package com.hela.dto.request;

import com.hela.enums.OwnAccountIntent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record OwnAccountRequest(
        @NotBlank String paybillNumber,
        String accountNumber,
        @NotBlank String bankName,
        @NotNull OwnAccountIntent intent,
        String nickname
) {}
