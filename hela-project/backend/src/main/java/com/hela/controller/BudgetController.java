package com.hela.controller;

import com.hela.dto.request.BudgetRequest;
import com.hela.dto.response.BudgetProgressResponse;
import com.hela.entity.User;
import com.hela.service.BudgetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    // GET /api/v1/budgets — current month budgets with progress
    @GetMapping
    public ResponseEntity<List<BudgetProgressResponse>> list(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(budgetService.getCurrentBudgets(user));
    }

    // POST /api/v1/budgets — create or update budget for a category
    @PostMapping
    public ResponseEntity<BudgetProgressResponse> createOrUpdate(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody BudgetRequest request) {
        return ResponseEntity.ok(budgetService.createOrUpdate(user, request));
    }

    // DELETE /api/v1/budgets/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal User user,
            @PathVariable UUID id) {
        budgetService.delete(user, id);
        return ResponseEntity.noContent().build();
    }
}
