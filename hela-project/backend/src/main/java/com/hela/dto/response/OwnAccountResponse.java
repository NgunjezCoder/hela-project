package com.hela.dto.response;

import com.hela.enums.OwnAccountIntent;

import java.util.UUID;

public record OwnAccountResponse(
        UUID id,
        String bankName,
        String paybillNumber,
        String accountNumber,
        OwnAccountIntent intent,
        String nickname
) {}
