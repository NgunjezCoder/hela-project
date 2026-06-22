package com.hela.repository;

import com.hela.entity.OwnAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OwnAccountRepository extends JpaRepository<OwnAccount, UUID> {
    List<OwnAccount> findByUserId(UUID userId);
    Optional<OwnAccount> findByUserIdAndPaybillNumberAndAccountNumber(
            UUID userId, String paybillNumber, String accountNumber);
    boolean existsByUserIdAndPaybillNumber(UUID userId, String paybillNumber);
}
