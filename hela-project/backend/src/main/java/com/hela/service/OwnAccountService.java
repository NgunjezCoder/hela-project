package com.hela.service;

import com.hela.dto.request.OwnAccountRequest;
import com.hela.dto.response.OwnAccountResponse;
import com.hela.entity.OwnAccount;
import com.hela.entity.Transaction;
import com.hela.entity.User;
import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import com.hela.repository.OwnAccountRepository;
import com.hela.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OwnAccountService {

    private final OwnAccountRepository ownAccountRepository;
    private final TransactionRepository transactionRepository;

    /**
     * Called when user answers "Is this your account?" prompt.
     * Saves the account + intent, re-tags all existing OWN_ACCOUNT_IN
     * transactions for this paybill, never asks again.
     */
    @Transactional
    public OwnAccountResponse resolveIntent(User user, OwnAccountRequest request) {

        // Save or update the known own account
        OwnAccount account = ownAccountRepository
                .findByUserIdAndPaybillNumberAndAccountNumber(
                        user.getId(), request.paybillNumber(), request.accountNumber())
                .orElseGet(() -> OwnAccount.builder()
                        .user(user)
                        .paybillNumber(request.paybillNumber())
                        .accountNumber(request.accountNumber())
                        .bankName(request.bankName())
                        .build());

        account.setIntent(request.intent());
        account.setNickname(request.nickname());
        ownAccountRepository.save(account);

        // Resolve top/spending category based on intent
        TopCategory topCategory = switch (request.intent()) {
            case SAVING   -> TopCategory.SPENDING;
            case SPENDING -> TopCategory.SPENDING;
            case BUSINESS -> TopCategory.SPENDING;
        };

        SpendingCategory spendingCategory = switch (request.intent()) {
            case SAVING   -> SpendingCategory.SAVINGS;
            case SPENDING -> SpendingCategory.OTHERS;   // user can refine per transaction
            case BUSINESS -> SpendingCategory.BUSINESS;
        };

        // Back-apply to existing OWN_ACCOUNT_IN transactions for this paybill
        List<Transaction> existing = transactionRepository
                .findByUserIdAndCounterparty(user.getId(), request.bankName());

        existing.forEach(tx -> {
            if (!tx.getIsUserCategorized()) {
                tx.setTopCategory(topCategory);
                tx.setSpendingCategory(spendingCategory);
                tx.setOwnAccountIntent(request.intent());
                tx.setNeedsReview(false);
            }
        });

        transactionRepository.saveAll(existing);

        log.info("Own account '{}' resolved as {} for user {} — {} transactions updated",
                request.bankName(), request.intent(), user.getId(), existing.size());

        return new OwnAccountResponse(
                account.getId(),
                account.getBankName(),
                account.getPaybillNumber(),
                account.getAccountNumber(),
                account.getIntent(),
                account.getNickname()
        );
    }

    public List<OwnAccountResponse> getOwnAccounts(User user) {
        return ownAccountRepository.findByUserId(user.getId())
                .stream()
                .map(a -> new OwnAccountResponse(
                        a.getId(), a.getBankName(), a.getPaybillNumber(),
                        a.getAccountNumber(), a.getIntent(), a.getNickname()))
                .toList();
    }
}
