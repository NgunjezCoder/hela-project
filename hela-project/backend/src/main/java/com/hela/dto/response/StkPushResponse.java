package com.hela.dto.response;

public record StkPushResponse(
        boolean success,
        String checkoutRequestId,
        String description,
        String customerMessage
) {}
