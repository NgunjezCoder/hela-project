package com.hela.service;

import com.hela.entity.MerchantRule;
import com.hela.entity.UserMerchantOverride;
import com.hela.enums.OwnAccountIntent;
import com.hela.enums.SpendingCategory;
import com.hela.enums.TopCategory;
import com.hela.enums.TransactionType;
import com.hela.repository.MerchantRuleRepository;
import com.hela.repository.OwnAccountRepository;
import com.hela.repository.UserMerchantOverrideRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CategorizationService {

    private final MerchantRuleRepository merchantRuleRepository;
    private final UserMerchantOverrideRepository userMerchantOverrideRepository;
    private final OwnAccountRepository ownAccountRepository;

    public record CategoryResult(
            TopCategory topCategory,
            SpendingCategory spendingCategory,
            OwnAccountIntent ownAccountIntent,
            boolean needsReview,
            boolean isUserCategorized
    ) {}

    /**
     * Main entry point — categorize a parsed transaction.
     * Priority order:
     * 1. Type-based auto rules (INCOME, CHARGES, LOAN types, etc.)
     * 2. Own account check
     * 3. User merchant override (learned)
     * 4. Global merchant rule (seeded)
     * 5. Unknown — flag for user review
     */
    public CategoryResult categorize(UUID userId, TransactionType type, String counterparty) {

        // --- 1. TYPE-BASED RULES ---

        switch (type) {
            case RECEIVE:
                return income();

            case OWN_ACCOUNT_IN:
                return income(); // treated as transfer in — will be refined later

            case AIRTIME:
                return spending(SpendingCategory.AIRTIME_AND_INTERNET);

            case WITHDRAW:
                return spending(SpendingCategory.OTHERS); // withdrawal — category unclear

            case FULIZA_BORROW:
            case LOAN_RECEIVE:
                return new CategoryResult(TopCategory.INCOME, null, null, false, false);

            case FULIZA_REPAY:
            case LOAN_REPAY:
                return spending(SpendingCategory.LOANS);

            case CHARGES:
                return new CategoryResult(TopCategory.CHARGES, null, null, false, false);

            default:
                break; // SEND, BUY_GOODS, PAYBILL — fall through to merchant matching
        }

        // --- 2. OWN ACCOUNT CHECK ---
        // For OWN_ACCOUNT_IN type transactions, check if we know the intent
        if (type == TransactionType.OWN_ACCOUNT_IN) {
            boolean isKnownOwn = ownAccountRepository
                    .existsByUserIdAndPaybillNumber(userId, counterparty);
            if (isKnownOwn) {
                // Let the OwnAccountService resolve intent — flag for now
                return needsReview();
            }
        }

        if (counterparty == null || counterparty.isBlank()) {
            return needsReview();
        }

        String upperCounterparty = counterparty.toUpperCase().trim();

        // --- 3. USER MERCHANT OVERRIDE (highest priority for merchant matching) ---
        Optional<UserMerchantOverride> userOverride = userMerchantOverrideRepository
                .findByUserIdAndMerchantPattern(userId, upperCounterparty);

        if (userOverride.isPresent()) {
            UserMerchantOverride override = userOverride.get();
            return new CategoryResult(
                    override.getTopCategory(),
                    override.getSpendingCategory(),
                    override.getOwnAccountIntent(),
                    false,
                    true
            );
        }

        // --- 4. GLOBAL MERCHANT RULES ---
        List<MerchantRule> rules = merchantRuleRepository.findAllByOrderByConfidenceDesc();

        for (MerchantRule rule : rules) {
            if (matches(upperCounterparty, rule)) {
                return new CategoryResult(
                        rule.getTopCategory(),
                        rule.getSpendingCategory(),
                        null,
                        false,
                        false
                );
            }
        }

        // --- 5. UNKNOWN — needs user input ---
        return needsReview();
    }

    private boolean matches(String counterparty, MerchantRule rule) {
        String pattern = rule.getMerchantPattern().toUpperCase();
        return switch (rule.getMatchType()) {
            case "EXACT"       -> counterparty.equals(pattern);
            case "STARTS_WITH" -> counterparty.startsWith(pattern);
            case "CONTAINS"    -> counterparty.contains(pattern);
            default            -> counterparty.contains(pattern);
        };
    }

    private CategoryResult income() {
        return new CategoryResult(TopCategory.INCOME, null, null, false, false);
    }

    private CategoryResult spending(SpendingCategory category) {
        return new CategoryResult(TopCategory.SPENDING, category, null, false, false);
    }

    private CategoryResult needsReview() {
        return new CategoryResult(TopCategory.SPENDING, SpendingCategory.OTHERS, null, true, false);
    }
}
