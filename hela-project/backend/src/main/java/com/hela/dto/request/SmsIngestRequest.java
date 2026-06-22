package com.hela.dto.request;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record SmsIngestRequest(
        @NotEmpty List<String> messages
) {}
