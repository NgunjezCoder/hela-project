package com.hela.service;

import com.hela.enums.TransactionType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * SmsParserAdapter
 *
 * Spring-managed wrapper around the M-Pesa SMS parsing logic.
 * Converts raw SMS strings to ParseResult records for the service layer.
 */
@Slf4j
@Component
public class SmsParserAdapter {

    public record ParseResult(
            String transactionId,
            TransactionType type,
            BigDecimal amount,
            BigDecimal transactionCost,
            BigDecimal balanceAfter,
            String counterparty,
            String counterpartyPhone,
            String accountNumber,
            LocalDateTime transactedAt,
            String rawSms
    ) {}

    // -------------------------------------------------------------------------
    // PATTERNS
    // -------------------------------------------------------------------------

    private static final Pattern TXN_ID = Pattern.compile(
            "^([A-Z0-9]{8,12})\\s", Pattern.CASE_INSENSITIVE);

    private static final Pattern AMOUNT = Pattern.compile(
            "K(?:sh|ES)\\s?([\\d,]+\\.\\d{2})", Pattern.CASE_INSENSITIVE);

    private static final Pattern BALANCE = Pattern.compile(
            "(?:New M-?PESA balance is\\s?K(?:sh|ES)?\\s?)([\\d,]+\\.\\d{2})",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern TX_COST = Pattern.compile(
            "Transaction cost,\\s?K(?:sh|ES)?\\s?([\\d,]+\\.\\d{2})",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern PHONE = Pattern.compile(
            "(0[17]\\d{2}[*\\d]{3}\\d{3})");

    private static final Pattern DATETIME_SHORT = Pattern.compile(
            "(\\d{1,2}/\\d{1,2}/\\d{2})\\s+at\\s+(\\d{1,2}:\\d{2}\\s?[AP]M)",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern DATETIME_LONG = Pattern.compile(
            "(\\d{2}/\\d{2}/\\d{4})\\s+at\\s+(\\d{2}:\\d{2}\\s?[AP]M)",
            Pattern.CASE_INSENSITIVE);

    private static final DateTimeFormatter FMT_SHORT =
            DateTimeFormatter.ofPattern("d/M/yy h:mm a");
    private static final DateTimeFormatter FMT_LONG =
            DateTimeFormatter.ofPattern("dd/MM/yyyy hh:mm a");

    private static final Pattern SEND_PAYBILL = Pattern.compile(
            "sent\\s+to\\s+(.+?)\\s+for\\s+account\\s+([\\w\\-]+)\\s+on\\s+",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern LOAN_REPAY = Pattern.compile(
            "sent\\s+K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}\\s+to\\s+(Hustler Fund|KCB M-PESA)",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern RECEIVE_PERSON = Pattern.compile(
            "received\\s+K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}\\s+from\\s+([A-Za-z\\s]+?)\\s+(0[17]\\d{2}[*\\d]{3}\\d{3})\\s+on\\s+",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern RECEIVE_BANK = Pattern.compile(
            "received\\s+K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}\\s+from\\s+(Equity Bulk Account|KCB|NCBA|Co-op)[^0-9]*([\\d]+)?\\s+on\\s+",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern LOAN_RECEIVE = Pattern.compile(
            "received\\s+K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}\\s+from\\s+(Hustler Fund)",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern BUY_GOODS = Pattern.compile(
            "K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}\\s+paid\\s+to\\s+(.+?)\\s+on\\s+",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern AIRTIME = Pattern.compile(
            "bought\\s+K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}\\s+of\\s+airtime",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern WITHDRAW = Pattern.compile(
            "Withdraw\\s+K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}\\s+from\\s+(\\d+)\\s+-\\s+(.+?)\\s+(?:New|on)",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern FULIZA_BORROW = Pattern.compile(
            "Fuliza M-PESA amount is K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern FULIZA_REPAY = Pattern.compile(
            "used to fully pay your outstanding Fuliza",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern OWN_ACCOUNT_IN = Pattern.compile(
            "transfered\\s+K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}\\s+from\\s+your\\s+(KCB M-PESA|Equity|NCBA|Co-op)\\s+account",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern SEND_PERSON = Pattern.compile(
            "K(?:sh|ES)\\s?[\\d,]+\\.\\d{2}\\s+sent\\s+to\\s+([A-Za-z\\s]+?)(?:\\s+(0[17]\\d{9}|0[17]\\d{2}\\*+\\d{3}))?\\s+on\\s+",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern FAILED = Pattern.compile(
            "^(Failed\\.|M-PESA is unable|M-PESA failed)",
            Pattern.CASE_INSENSITIVE);

    // -------------------------------------------------------------------------
    // PUBLIC API
    // -------------------------------------------------------------------------

    public Optional<ParseResult> parse(String sms) {
        if (sms == null || sms.isBlank()) return Optional.empty();
        String s = sms.trim();

        if (FAILED.matcher(s).find()) return Optional.empty();
        if (!s.toLowerCase().contains("confirmed")) return Optional.empty();

        try {
            return Optional.of(doParse(s));
        } catch (Exception e) {
            log.warn("SMS parse failed: {} — {}", e.getMessage(),
                    s.substring(0, Math.min(60, s.length())));
            return Optional.empty();
        }
    }

    public List<ParseResult> parseAll(List<String> messages) {
        List<ParseResult> results = new ArrayList<>();
        for (String sms : messages) {
            parse(sms).ifPresent(results::add);
        }
        return results;
    }

    // -------------------------------------------------------------------------
    // PARSE LOGIC
    // -------------------------------------------------------------------------

    private ParseResult doParse(String s) {
        String txnId     = extractTxnId(s);
        BigDecimal bal   = extractBalance(s);
        BigDecimal cost  = extractCost(s);
        LocalDateTime ts = extractTimestamp(s);

        // OWN ACCOUNT IN
        Matcher m = OWN_ACCOUNT_IN.matcher(s);
        if (m.find()) return result(txnId, TransactionType.OWN_ACCOUNT_IN,
                extractFirstAmount(s), cost, bal, m.group(1).trim(), null, null, ts, s);

        // FULIZA REPAY
        if (FULIZA_REPAY.matcher(s).find()) return result(txnId, TransactionType.FULIZA_REPAY,
                extractFirstAmount(s), cost, bal, "Fuliza M-PESA", null, null, ts, s);

        // FULIZA BORROW
        if (FULIZA_BORROW.matcher(s).find()) return result(txnId, TransactionType.FULIZA_BORROW,
                extractFirstAmount(s), cost, bal, "Fuliza M-PESA", null, null, ts, s);

        // LOAN RECEIVE
        m = LOAN_RECEIVE.matcher(s);
        if (m.find()) return result(txnId, TransactionType.LOAN_RECEIVE,
                extractFirstAmount(s), cost, bal, m.group(1).trim(), null, null, ts, s);

        // RECEIVE FROM BANK
        m = RECEIVE_BANK.matcher(s);
        if (m.find()) return result(txnId, TransactionType.OWN_ACCOUNT_IN,
                extractFirstAmount(s), cost, bal, m.group(1).trim(), null, null, ts, s);

        // RECEIVE FROM PERSON
        m = RECEIVE_PERSON.matcher(s);
        if (m.find()) return result(txnId, TransactionType.RECEIVE,
                extractFirstAmount(s), cost, bal, cleanName(m.group(1)), m.group(2), null, ts, s);

        // LOAN REPAY
        m = LOAN_REPAY.matcher(s);
        if (m.find()) return result(txnId, TransactionType.LOAN_REPAY,
                extractFirstAmount(s), cost, bal, m.group(1).trim(), null, null, ts, s);

        // PAYBILL
        m = SEND_PAYBILL.matcher(s);
        if (m.find()) return result(txnId, TransactionType.PAYBILL,
                extractFirstAmount(s), cost, bal, cleanName(m.group(1)), null, m.group(2).trim(), ts, s);

        // AIRTIME
        if (AIRTIME.matcher(s).find()) return result(txnId, TransactionType.AIRTIME,
                extractFirstAmount(s), cost, bal, "Safaricom Airtime", null, null, ts, s);

        // WITHDRAW
        m = WITHDRAW.matcher(s);
        if (m.find()) return result(txnId, TransactionType.WITHDRAW,
                extractFirstAmount(s), cost, bal, cleanName(m.group(2)), null, m.group(1), ts, s);

        // BUY GOODS
        m = BUY_GOODS.matcher(s);
        if (m.find()) return result(txnId, TransactionType.BUY_GOODS,
                extractFirstAmount(s), cost, bal, cleanName(m.group(1)), null, null, ts, s);

        // SEND TO PERSON
        m = SEND_PERSON.matcher(s);
        if (m.find()) return result(txnId, TransactionType.SEND,
                extractFirstAmount(s), cost, bal, cleanName(m.group(1)),
                extractPhone(s), null, ts, s);

        // Fallback
        return result(txnId, TransactionType.RECEIVE,
                extractFirstAmount(s), cost, bal, "Unknown", null, null, ts, s);
    }

    // -------------------------------------------------------------------------
    // HELPERS
    // -------------------------------------------------------------------------

    private ParseResult result(String txnId, TransactionType type, BigDecimal amount,
                               BigDecimal cost, BigDecimal balance,
                               String counterparty, String phone, String account,
                               LocalDateTime ts, String raw) {
        return new ParseResult(txnId, type, amount, cost, balance,
                counterparty, phone, account, ts, raw);
    }

    private String extractTxnId(String s) {
        Matcher m = TXN_ID.matcher(s);
        return m.find() ? m.group(1).toUpperCase() : null;
    }

    private BigDecimal extractFirstAmount(String s) {
        Matcher m = AMOUNT.matcher(s);
        return m.find() ? parseMoney(m.group(1)) : BigDecimal.ZERO;
    }

    private BigDecimal extractBalance(String s) {
        Matcher m = BALANCE.matcher(s);
        return m.find() ? parseMoney(m.group(1)) : null;
    }

    private BigDecimal extractCost(String s) {
        Matcher m = TX_COST.matcher(s);
        return m.find() ? parseMoney(m.group(1)) : BigDecimal.ZERO;
    }

    private String extractPhone(String s) {
        Matcher m = PHONE.matcher(s);
        return m.find() ? m.group(1) : null;
    }

    private LocalDateTime extractTimestamp(String s) {
        Matcher lm = DATETIME_LONG.matcher(s);
        if (lm.find()) {
            try {
                return LocalDateTime.parse(
                        lm.group(1) + " " + lm.group(2).trim().toUpperCase(), FMT_LONG);
            } catch (Exception ignored) {}
        }
        Matcher sm = DATETIME_SHORT.matcher(s);
        if (sm.find()) {
            try {
                return LocalDateTime.parse(
                        sm.group(1) + " " + sm.group(2).trim().toUpperCase(), FMT_SHORT);
            } catch (Exception ignored) {}
        }
        return null;
    }

    private BigDecimal parseMoney(String raw) {
        return new BigDecimal(raw.replace(",", "").trim());
    }

    private String cleanName(String raw) {
        if (raw == null) return null;
        return raw.trim().replaceAll("\\s{2,}", " ").replaceAll("[.]+$", "").trim();
    }
}
