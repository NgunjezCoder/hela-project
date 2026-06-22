package com.hela.entity;

import com.hela.enums.*;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transaction {

    @Id
    @UuidGenerator
    @Column(updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "mpesa_txn_id", length = 20)
    private String mpesaTxnId;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false)
    private TransactionType type;

    @Enumerated(EnumType.STRING)
    @Column(name = "top_category", nullable = false)
    private TopCategory topCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "spending_category")
    private SpendingCategory spendingCategory;

    @Column(name = "amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(name = "transaction_cost", precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal transactionCost = BigDecimal.ZERO;

    @Column(name = "balance_after", precision = 12, scale = 2)
    private BigDecimal balanceAfter;

    @Column(name = "counterparty", length = 200)
    private String counterparty;

    @Column(name = "counterparty_phone", length = 20)
    private String counterpartyPhone;

    @Column(name = "account_number", length = 100)
    private String accountNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "own_account_intent")
    private OwnAccountIntent ownAccountIntent;

    @Column(name = "is_user_categorized", nullable = false)
    @Builder.Default
    private Boolean isUserCategorized = false;

    @Column(name = "needs_review", nullable = false)
    @Builder.Default
    private Boolean needsReview = false;

    @Column(name = "raw_sms", nullable = false, columnDefinition = "TEXT")
    private String rawSms;

    @Column(name = "transacted_at", nullable = false)
    private LocalDateTime transactedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
