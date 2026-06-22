package com.hela.repository;

import com.hela.entity.RecurringCharge;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RecurringChargeRepository extends JpaRepository<RecurringCharge, UUID> {
    List<RecurringCharge> findByUserId(UUID userId);
    List<RecurringCharge> findByUserIdAndIsFlaggedTrue(UUID userId);
    Optional<RecurringCharge> findByUserIdAndCounterpartyIgnoreCase(UUID userId, String counterparty);
}
