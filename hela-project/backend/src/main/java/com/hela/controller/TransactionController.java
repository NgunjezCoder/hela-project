package com.hela.controller;

import com.hela.dto.request.CategorizationRequest;
import com.hela.dto.request.SmsIngestRequest;
import com.hela.dto.response.IngestSummaryResponse;
import com.hela.dto.response.TransactionResponse;
import com.hela.entity.Transaction;
import com.hela.entity.User;
import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import com.hela.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    // POST /api/v1/transactions/ingest
    // Ingest a batch of raw M-Pesa SMS messages
    @PostMapping("/ingest")
    public ResponseEntity<IngestSummaryResponse> ingest(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody SmsIngestRequest request) {
        return ResponseEntity.ok(transactionService.ingest(user, request));
    }

    // GET /api/v1/transactions?page=0&size=20&topCategory=SPENDING&spendingCategory=FOOD_AND_GROCERIES
    @GetMapping
    public ResponseEntity<Page<TransactionResponse>> list(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) TopCategory topCategory,
            @RequestParam(required = false) SpendingCategory spendingCategory) {
        return ResponseEntity.ok(
                transactionService.getTransactions(user, page, size, topCategory, spendingCategory));
    }

    // GET /api/v1/transactions/review
    // Transactions needing user categorization
    @GetMapping("/review")
    public ResponseEntity<List<Transaction>> getForReview(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(transactionService.getTransactionsNeedingReview(user));
    }

    // PATCH /api/v1/transactions/{id}/categorize
    // User sets category for a transaction
    @PatchMapping("/{id}/categorize")
    public ResponseEntity<TransactionResponse> categorize(
            @AuthenticationPrincipal User user,
            @PathVariable UUID id,
            @Valid @RequestBody CategorizationRequest request) {
        return ResponseEntity.ok(transactionService.categorizeTransaction(user, id, request));
    }
}
