package com.hela.controller;

import com.hela.dto.request.SavingsContributionRequest;
import com.hela.dto.request.SavingsGoalRequest;
import com.hela.dto.response.SavingsGoalResponse;
import com.hela.entity.User;
import com.hela.service.SavingsGoalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/savings")
@RequiredArgsConstructor
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;

    // GET /api/v1/savings — active goals
    @GetMapping
    public ResponseEntity<List<SavingsGoalResponse>> getActive(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(savingsGoalService.getActive(user));
    }

    // GET /api/v1/savings/all — all goals including completed/cancelled
    @GetMapping("/all")
    public ResponseEntity<List<SavingsGoalResponse>> getAll(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(savingsGoalService.getAll(user));
    }

    // POST /api/v1/savings
    @PostMapping
    public ResponseEntity<SavingsGoalResponse> create(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody SavingsGoalRequest request) {
        return ResponseEntity.ok(savingsGoalService.create(user, request));
    }

    // PUT /api/v1/savings/{id}
    @PutMapping("/{id}")
    public ResponseEntity<SavingsGoalResponse> update(
            @AuthenticationPrincipal User user,
            @PathVariable UUID id,
            @Valid @RequestBody SavingsGoalRequest request) {
        return ResponseEntity.ok(savingsGoalService.update(user, id, request));
    }

    // POST /api/v1/savings/{id}/contribute — link a transaction to this goal
    @PostMapping("/{id}/contribute")
    public ResponseEntity<SavingsGoalResponse> contribute(
            @AuthenticationPrincipal User user,
            @PathVariable UUID id,
            @Valid @RequestBody SavingsContributionRequest request) {
        return ResponseEntity.ok(savingsGoalService.contribute(user, id, request));
    }

    // DELETE /api/v1/savings/{id} — cancel goal
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancel(
            @AuthenticationPrincipal User user,
            @PathVariable UUID id) {
        savingsGoalService.cancel(user, id);
        return ResponseEntity.noContent().build();
    }
}
