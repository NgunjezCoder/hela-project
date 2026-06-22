package com.hela.repository;

import com.hela.entity.MerchantRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface MerchantRuleRepository extends JpaRepository<MerchantRule, UUID> {
    List<MerchantRule> findAllByOrderByConfidenceDesc();
}
