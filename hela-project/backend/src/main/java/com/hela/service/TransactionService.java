package com.hela.service;

import com.hela.dto.request.CategorizationRequest;
import com.hela.dto.request.SmsIngestRequest;
import com.hela.dto.response.IngestSummaryResponse;
import com.hela.dto.response.TransactionResponse;
import com.hela.entity.Transaction;
import com.hela.entity.User;
import com.hela.entity.UserMerchantOverride;
import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import com.hela.enums.TransactionType;
import com.hela.repository.TransactionRepository;
import com.hela.repository.UserMerchantOverrideRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserMerchantOverrideRepository userMerchantOverrideRepository;
    private final SmsParserAdapter smsParser;
    private final CategorizationService categorizationService;

    // -------------------------------------------------------------------------
    // INGEST
    // -------------------------------------------------------------------------

    /**
     * Ingest a batch of raw M-Pesa SMS messages for a user.
     * Parses, categorizes, deduplicates, and persists.
     */
    @Transactional
    public IngestSummaryResponse ingest(User user, SmsIngestRequest request) {
        List<String> messages = request.messages();
        int total = messages.size();
        int saved = 0;
        int duplicates = 0;
        int failed = 0;
        int needsReview = 0;

        List<Transaction> toSave = new ArrayList<>();

        for (String sms : messages) {
            var parseResult = smsParser.parse(sms);

            if (parseResult.isEmpty()) {
                failed++;
                continue;
            }

            SmsParserAdapter.ParseResult parsed = parseResult.get();

            // Deduplication — skip if same txn ID already exists for this user
            if (parsed.transactionId() != null &&
                transactionRepository.existsByUserIdAndMpesaTxnId(
                        user.getId(), parsed.transactionId())) {
                duplicates++;
                continue;
            }

            // Categorize
            CategorizationService.CategoryResult category = categorizationService.categorize(
                    user.getId(), parsed.type(), parsed.counterparty());

            // Auto-detect charges: add transaction cost as a separate CHARGES entry
            if (parsed.transactionCost() != null &&
                parsed.transactionCost().compareTo(BigDecimal.ZERO) > 0) {
                toSave.add(buildChargeTransaction(user, parsed));
            }

            Transaction tx = Transaction.builder()
                    .user(user)
                    .mpesaTxnId(parsed.transactionId())
                    .type(parsed.type())
                    .topCategory(category.topCategory())
                    .spendingCategory(category.spendingCategory())
                    .amount(parsed.amount())
                    .transactionCost(parsed.transactionCost())
                    .balanceAfter(parsed.balanceAfter())
                    .counterparty(parsed.counterparty())
                    .counterpartyPhone(parsed.counterpartyPhone())
                    .accountNumber(parsed.accountNumber())
                    .isUserCategorized(category.isUserCategorized())
                    .needsReview(category.needsReview())
                    .rawSms(parsed.rawSms())
                    .transactedAt(parsed.transactedAt() != null
                            ? parsed.transactedAt() : LocalDateTime.now())
                    .build();

            toSave.add(tx);

            if (category.needsReview()) needsReview++;
            saved++;
        }

        transactionRepository.saveAll(toSave);

        log.info("Ingest for user {}: total={} saved={} dupes={} failed={} needsReview={}",
                user.getId(), total, saved, duplicates, failed, needsReview);

        return new IngestSummaryResponse(total, saved, duplicates, failed, needsReview);
    }

    // -------------------------------------------------------------------------
    // READ
    // -------------------------------------------------------------------------

    public Page<TransactionResponse> getTransactions(User user, int page, int size,
                                                     TopCategory topCategory,
                                                     SpendingCategory spendingCategory) {
        Pageable pageable = PageRequest.of(page, size);

        Page<Transaction> txPage;

        if (spendingCategory != null) {
            txPage = transactionRepository
                    .findByUserIdAndSpendingCategoryOrderByTransactedAtDesc(
                            user.getId(), spendingCategory, pageable);
        } else if (topCategory != null) {
            txPage = transactionRepository
                    .findByUserIdAndTopCategoryOrderByTransactedAtDesc(
                            user.getId(), topCategory, pageable);
        } else {
            txPage = transactionRepository
                    .findByUserIdOrderByTransactedAtDesc(user.getId(), pageable);
        }

        return txPage.map(this::toResponse);
    }

    public List<Transaction> getTransactionsNeedingReview(User user) {
        return transactionRepository
                .findByUserIdAndNeedsReviewTrueOrderByTransactedAtDesc(user.getId());
    }

    public long countTransactionsNeedingReview(User user) {
        return transactionRepository.countByUserIdAndNeedsReviewTrue(user.getId());
    }

    // -------------------------------------------------------------------------
    // CATEGORIZE (user manually sets category)
    // -------------------------------------------------------------------------

    @Transactional
    public TransactionResponse categorizeTransaction(User user, UUID transactionId,
                                                     CategorizationRequest request) {
        Transaction tx = transactionRepository.findById(transactionId)
                .filter(t -> t.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        tx.setTopCategory(request.topCategory());
        tx.setSpendingCategory(request.spendingCategory());
        tx.setIsUserCategorized(true);
        tx.setNeedsReview(false);

        transactionRepository.save(tx);

        // Save merchant override so we remember for next time
        if (tx.getCounterparty() != null && request.rememberMerchant()) {
            saveUserMerchantOverride(user.getId(), tx.getCounterparty(),
                    request.topCategory(), request.spendingCategory());
        }

        // Re-categorize all other transactions with same counterparty
        if (request.rememberMerchant() && tx.getCounterparty() != null) {
            applyOverrideToExistingTransactions(user.getId(),
                    tx.getCounterparty(), request.topCategory(), request.spendingCategory());
        }

        return toResponse(tx);
    }

    // -------------------------------------------------------------------------
    // PRIVATE HELPERS
    // -------------------------------------------------------------------------

    private void saveUserMerchantOverride(UUID userId, String counterparty,
                                          TopCategory topCategory, SpendingCategory spendingCategory) {
        String pattern = counterparty.toUpperCase().trim();
        userMerchantOverrideRepository
                .findByUserIdAndMerchantPattern(userId, pattern)
                .ifPresentOrElse(
                        override -> {
                            override.setTopCategory(topCategory);
                            override.setSpendingCategory(spendingCategory);
                            userMerchantOverrideRepository.save(override);
                        },
                        () -> {
                            // Need user entity — fetch from existing transaction
                            transactionRepository
                                    .findByUserIdAndCounterparty(userId, counterparty)
                                    .stream().findFirst().ifPresent(tx -> {
                                        UserMerchantOverride override = UserMerchantOverride.builder()
                                                .user(tx.getUser())
                                                .merchantPattern(pattern)
                                                .topCategory(topCategory)
                                                .spendingCategory(spendingCategory)
                                                .build();
                                        userMerchantOverrideRepository.save(override);
                                    });
                        }
                );
    }

    @Transactional
    private void applyOverrideToExistingTransactions(UUID userId, String counterparty,
                                                      TopCategory topCategory,
                                                      SpendingCategory spendingCategory) {
        List<Transaction> existing = transactionRepository
                .findByUserIdAndCounterparty(userId, counterparty);

        existing.forEach(tx -> {
            if (!tx.getIsUserCategorized()) {
                tx.setTopCategory(topCategory);
                tx.setSpendingCategory(spendingCategory);
                tx.setNeedsReview(false);
            }
        });

        transactionRepository.saveAll(existing);
        log.info("Applied override '{}' to {} existing transactions", counterparty, existing.size());
    }

    private Transaction buildChargeTransaction(User user, SmsParserAdapter.ParseResult parsed) {
        return Transaction.builder()
                .user(user)
                .mpesaTxnId(parsed.transactionId() != null
                        ? parsed.transactionId() + "_CHARGE" : null)
                .type(TransactionType.CHARGES)
                .topCategory(TopCategory.CHARGES)
                .spendingCategory(null)
                .amount(parsed.transactionCost())
                .transactionCost(BigDecimal.ZERO)
                .balanceAfter(parsed.balanceAfter())
                .counterparty("M-PESA Charge")
                .isUserCategorized(false)
                .needsReview(false)
                .rawSms(parsed.rawSms())
                .transactedAt(parsed.transactedAt() != null
                        ? parsed.transactedAt() : LocalDateTime.now())
                .build();
    }

    private TransactionResponse toResponse(Transaction tx) {
        return new TransactionResponse(
                tx.getId(),
                tx.getMpesaTxnId(),
                tx.getType(),
                tx.getTopCategory(),
                tx.getSpendingCategory(),
                tx.getAmount(),
                tx.getTransactionCost(),
                tx.getBalanceAfter(),
                tx.getCounterparty(),
                tx.getCounterpartyPhone(),
                tx.getAccountNumber(),
                tx.getIsUserCategorized(),
                tx.getNeedsReview(),
                tx.getTransactedAt()
        );
    }
}
