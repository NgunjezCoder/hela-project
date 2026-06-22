package com.hela.entity;

import com.hela.enums.OwnAccountIntent;
import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_merchant_overrides",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "merchant_pattern"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserMerchantOverride {

    @Id
    @UuidGenerator
    @Column(updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "merchant_pattern", nullable = false, length = 200)
    private String merchantPattern;

    @Enumerated(EnumType.STRING)
    @Column(name = "top_category", nullable = false)
    private TopCategory topCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "spending_category")
    private SpendingCategory spendingCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "own_account_intent")
    private OwnAccountIntent ownAccountIntent;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
