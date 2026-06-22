package com.hela.repository;

import com.hela.entity.Transaction;
import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TransactionRepository extends JpaRepository<Transaction, UUID> {

    // Check for duplicate M-Pesa transaction
    boolean existsByUserIdAndMpesaTxnId(UUID userId, String mpesaTxnId);

    // Paginated list for user — newest first
    Page<Transaction> findByUserIdOrderByTransactedAtDesc(UUID userId, Pageable pageable);

    // Filter by top category
    Page<Transaction> findByUserIdAndTopCategoryOrderByTransactedAtDesc(
            UUID userId, TopCategory topCategory, Pageable pageable);

    // Filter by spending category
    Page<Transaction> findByUserIdAndSpendingCategoryOrderByTransactedAtDesc(
            UUID userId, SpendingCategory spendingCategory, Pageable pageable);

    // Transactions needing user categorization
    List<Transaction> findByUserIdAndNeedsReviewTrueOrderByTransactedAtDesc(UUID userId);

    // Count unreviewed
    long countByUserIdAndNeedsReviewTrue(UUID userId);

    // All transactions in a date range
    List<Transaction> findByUserIdAndTransactedAtBetweenOrderByTransactedAtDesc(
            UUID userId, LocalDateTime from, LocalDateTime to);

    // Spending sum by category for a month
    @Query("""
        SELECT t.spendingCategory, SUM(t.amount)
        FROM Transaction t
        WHERE t.user.id = :userId
          AND t.topCategory = 'SPENDING'
          AND t.transactedAt >= :from
          AND t.transactedAt < :to
        GROUP BY t.spendingCategory
    """)
    List<Object[]> sumSpendingByCategoryForPeriod(
            @Param("userId") UUID userId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    // Total by top category for a period
    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.user.id = :userId
          AND t.topCategory = :topCategory
          AND t.transactedAt >= :from
          AND t.transactedAt < :to
    """)
    BigDecimal sumByTopCategoryForPeriod(
            @Param("userId") UUID userId,
            @Param("topCategory") TopCategory topCategory,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    // Total charges for period
    @Query("""
        SELECT COALESCE(SUM(t.transactionCost), 0)
        FROM Transaction t
        WHERE t.user.id = :userId
          AND t.transactedAt >= :from
          AND t.transactedAt < :to
          AND t.transactionCost > 0
    """)
    BigDecimal sumTransactionCostsForPeriod(
            @Param("userId") UUID userId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    // Spending for a specific category in a period (for budget progress)
    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.user.id = :userId
          AND t.spendingCategory = :category
          AND t.transactedAt >= :from
          AND t.transactedAt < :to
    """)
    BigDecimal sumSpendingForCategoryAndPeriod(
            @Param("userId") UUID userId,
            @Param("category") SpendingCategory category,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    // Most recent transaction to get latest balance
    Optional<Transaction> findFirstByUserIdOrderByTransactedAtDesc(UUID userId);

    // Transactions by counterparty (for recurring detection)
    @Query("""
        SELECT t FROM Transaction t
        WHERE t.user.id = :userId
          AND UPPER(t.counterparty) = UPPER(:counterparty)
          AND t.topCategory = 'SPENDING'
        ORDER BY t.transactedAt DESC
    """)
    List<Transaction> findByUserIdAndCounterparty(
            @Param("userId") UUID userId,
            @Param("counterparty") String counterparty);
}
