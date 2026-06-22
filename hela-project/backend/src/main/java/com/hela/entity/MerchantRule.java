package com.hela.entity;

import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "merchant_rules")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MerchantRule {

    @Id
    @UuidGenerator
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(name = "merchant_pattern", unique = true, nullable = false, length = 200)
    private String merchantPattern;

    @Enumerated(EnumType.STRING)
    @Column(name = "top_category", nullable = false)
    private TopCategory topCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "spending_category")
    private SpendingCategory spendingCategory;

    @Column(name = "match_type", length = 20, nullable = false)
    @Builder.Default
    private String matchType = "CONTAINS";

    @Column(name = "confidence", nullable = false)
    @Builder.Default
    private Short confidence = 100;

    @Column(name = "promoted_count", nullable = false)
    @Builder.Default
    private Integer promotedCount = 0;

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
