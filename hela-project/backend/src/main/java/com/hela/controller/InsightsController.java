package com.hela.controller;

import com.hela.dto.response.InsightsResponse;
import com.hela.dto.response.RecurringChargeResponse;
import com.hela.entity.User;
import com.hela.service.InsightsService;
import com.hela.service.RecurringChargeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/v1/insights")
@RequiredArgsConstructor
public class InsightsController {

    private final InsightsService insightsService;
    private final RecurringChargeService recurringChargeService;

    // GET /api/v1/insights?month=2026-06
    @GetMapping
    public ResponseEntity<InsightsResponse> getInsights(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String month) {

        YearMonth ym = month != null ? YearMonth.parse(month) : YearMonth.now();
        return ResponseEntity.ok(insightsService.getMonthlyInsights(user, ym));
    }

    // GET /api/v1/insights/recurring — all detected recurring charges
    @GetMapping("/recurring")
    public ResponseEntity<List<RecurringChargeResponse>> getRecurring(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(recurringChargeService.getForUser(user));
    }

    // GET /api/v1/insights/recurring/flagged — forgotten subscriptions only
    @GetMapping("/recurring/flagged")
    public ResponseEntity<List<RecurringChargeResponse>> getFlagged(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(recurringChargeService.getFlaggedForUser(user));
    }
}
