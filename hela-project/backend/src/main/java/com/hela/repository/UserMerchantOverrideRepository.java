package com.hela.repository;

import com.hela.entity.UserMerchantOverride;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserMerchantOverrideRepository extends JpaRepository<UserMerchantOverride, UUID> {
    List<UserMerchantOverride> findByUserId(UUID userId);
    Optional<UserMerchantOverride> findByUserIdAndMerchantPattern(UUID userId, String merchantPattern);
}
