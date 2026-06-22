-- ============================================================
-- Hela Database Schema — V1
-- M-Pesa Expense Tracker
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE transaction_type AS ENUM (
    'SEND',
    'RECEIVE',
    'BUY_GOODS',
    'PAYBILL',
    'AIRTIME',
    'WITHDRAW',
    'FULIZA_BORROW',
    'FULIZA_REPAY',
    'LOAN_RECEIVE',
    'LOAN_REPAY',
    'OWN_ACCOUNT_IN',
    'OWN_ACCOUNT_OUT',
    'FAILED'
);

CREATE TYPE top_category AS ENUM (
    'INCOME',
    'SPENDING',
    'CHARGES',
    'TRANSFER'
);

CREATE TYPE spending_category AS ENUM (
    'FOOD_AND_GROCERIES',
    'TRANSPORT',
    'BILLS_AND_UTILITIES',
    'AIRTIME_AND_INTERNET',
    'SHOPPING',
    'HEALTH',
    'EDUCATION',
    'FAMILY_SUPPORT',
    'ENTERTAINMENT',
    'SAVINGS',
    'LOANS',
    'BUSINESS',
    'TRAVEL',
    'GIFTS',
    'OTHERS'
);

CREATE TYPE subscription_status AS ENUM (
    'FREE',
    'ACTIVE',
    'EXPIRED',
    'CANCELLED'
);

CREATE TYPE savings_goal_status AS ENUM (
    'ACTIVE',
    'COMPLETED',
    'CANCELLED'
);

CREATE TYPE own_account_intent AS ENUM (
    'SAVING',
    'SPENDING',
    'BUSINESS'
);

-- ============================================================
-- USERS
-- ============================================================

CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firebase_uid        VARCHAR(128) UNIQUE NOT NULL,
    phone_number        VARCHAR(20) UNIQUE NOT NULL,   -- +254XXXXXXXXX
    display_name        VARCHAR(100),
    push_token          VARCHAR(255),
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    last_seen_at        TIMESTAMP,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX idx_users_phone ON users(phone_number);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================

CREATE TABLE subscriptions (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status              subscription_status NOT NULL DEFAULT 'FREE',
    started_at          TIMESTAMP,
    expires_at          TIMESTAMP,
    mpesa_reference     VARCHAR(50),                   -- Daraja transaction ref
    amount_paid         DECIMAL(10,2),
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);

-- ============================================================
-- TRANSACTIONS
-- ============================================================

CREATE TABLE transactions (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mpesa_txn_id        VARCHAR(20),                   -- e.g. UFDK07WKAX (nullable: Fuliza has none)
    type                transaction_type NOT NULL,
    top_category        top_category NOT NULL,
    spending_category   spending_category,             -- null for INCOME/CHARGES/TRANSFER
    amount              DECIMAL(12,2) NOT NULL,
    transaction_cost    DECIMAL(10,2) DEFAULT 0.00,
    balance_after       DECIMAL(12,2),
    counterparty        VARCHAR(200),                  -- merchant or person name
    counterparty_phone  VARCHAR(20),                   -- masked or full
    account_number      VARCHAR(100),                  -- paybill account
    own_account_intent  own_account_intent,            -- for OWN_ACCOUNT_IN only
    is_user_categorized BOOLEAN NOT NULL DEFAULT FALSE,-- user manually set category
    needs_review        BOOLEAN NOT NULL DEFAULT FALSE,-- unknown merchant flag
    raw_sms             TEXT NOT NULL,
    transacted_at       TIMESTAMP NOT NULL,            -- parsed from SMS
    created_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_transactions_mpesa_txn_id
    ON transactions(user_id, mpesa_txn_id)
    WHERE mpesa_txn_id IS NOT NULL;

CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_user_date ON transactions(user_id, transacted_at DESC);
CREATE INDEX idx_transactions_top_category ON transactions(user_id, top_category);
CREATE INDEX idx_transactions_spending_category ON transactions(user_id, spending_category);
CREATE INDEX idx_transactions_needs_review ON transactions(user_id, needs_review) WHERE needs_review = TRUE;
CREATE INDEX idx_transactions_month ON transactions(user_id, DATE_TRUNC('month', transacted_at));

-- ============================================================
-- MERCHANT RULES (Global — seeded by Hela)
-- ============================================================

CREATE TABLE merchant_rules (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_pattern    VARCHAR(200) NOT NULL UNIQUE,  -- e.g. "NAIVAS", "BOLT", "KPLC PREPAID"
    top_category        top_category NOT NULL,
    spending_category   spending_category,
    match_type          VARCHAR(20) NOT NULL DEFAULT 'CONTAINS', -- EXACT | CONTAINS | STARTS_WITH
    confidence          SMALLINT NOT NULL DEFAULT 100, -- 0-100
    promoted_count      INT NOT NULL DEFAULT 0,        -- times users agreed on this
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_merchant_rules_pattern ON merchant_rules(merchant_pattern);

-- Seed common Kenyan merchants
INSERT INTO merchant_rules (merchant_pattern, top_category, spending_category, match_type, confidence) VALUES
-- Food & Groceries
('NAIVAS', 'SPENDING', 'FOOD_AND_GROCERIES', 'CONTAINS', 100),
('CARREFOUR', 'SPENDING', 'FOOD_AND_GROCERIES', 'CONTAINS', 100),
('QUICKMART', 'SPENDING', 'FOOD_AND_GROCERIES', 'CONTAINS', 100),
('CLEANSHELF', 'SPENDING', 'FOOD_AND_GROCERIES', 'CONTAINS', 100),
('TUSKYS', 'SPENDING', 'FOOD_AND_GROCERIES', 'CONTAINS', 100),
('CHANDARANA', 'SPENDING', 'FOOD_AND_GROCERIES', 'CONTAINS', 100),
('BUTCHERY', 'SPENDING', 'FOOD_AND_GROCERIES', 'CONTAINS', 90),
('MAMA MBOGA', 'SPENDING', 'FOOD_AND_GROCERIES', 'CONTAINS', 85),
-- Transport
('UBER', 'SPENDING', 'TRANSPORT', 'CONTAINS', 100),
('BOLT', 'SPENDING', 'TRANSPORT', 'CONTAINS', 100),
('LITTLE CAB', 'SPENDING', 'TRANSPORT', 'CONTAINS', 100),
('FARAS', 'SPENDING', 'TRANSPORT', 'CONTAINS', 100),
('SWVL', 'SPENDING', 'TRANSPORT', 'CONTAINS', 100),
('KENYA BUS', 'SPENDING', 'TRANSPORT', 'CONTAINS', 90),
-- Bills & Utilities
('KPLC PREPAID', 'SPENDING', 'BILLS_AND_UTILITIES', 'EXACT', 100),
('KPLC POSTPAID', 'SPENDING', 'BILLS_AND_UTILITIES', 'EXACT', 100),
('KENYA POWER', 'SPENDING', 'BILLS_AND_UTILITIES', 'CONTAINS', 100),
('NAIROBI WATER', 'SPENDING', 'BILLS_AND_UTILITIES', 'CONTAINS', 100),
('STIMA', 'SPENDING', 'BILLS_AND_UTILITIES', 'CONTAINS', 90),
-- Airtime & Internet
('SAFARICOM AIRTIME', 'SPENDING', 'AIRTIME_AND_INTERNET', 'EXACT', 100),
('SAFARICOM OFFERS', 'SPENDING', 'AIRTIME_AND_INTERNET', 'CONTAINS', 100),
('MAWINGU', 'SPENDING', 'AIRTIME_AND_INTERNET', 'CONTAINS', 100),
('ZUKU', 'SPENDING', 'AIRTIME_AND_INTERNET', 'CONTAINS', 100),
('FAIBA', 'SPENDING', 'AIRTIME_AND_INTERNET', 'CONTAINS', 100),
('AIRTEL', 'SPENDING', 'AIRTIME_AND_INTERNET', 'CONTAINS', 100),
('TELKOM', 'SPENDING', 'AIRTIME_AND_INTERNET', 'CONTAINS', 100),
-- Entertainment
('DSTV', 'SPENDING', 'ENTERTAINMENT', 'CONTAINS', 100),
('SHOWMAX', 'SPENDING', 'ENTERTAINMENT', 'CONTAINS', 100),
('NETFLIX', 'SPENDING', 'ENTERTAINMENT', 'CONTAINS', 100),
('CANAL PLUS', 'SPENDING', 'ENTERTAINMENT', 'CONTAINS', 100),
('GO TV', 'SPENDING', 'ENTERTAINMENT', 'CONTAINS', 100),
-- Health
('PHARMACY', 'SPENDING', 'HEALTH', 'CONTAINS', 85),
('CHEMIST', 'SPENDING', 'HEALTH', 'CONTAINS', 85),
('HOSPITAL', 'SPENDING', 'HEALTH', 'CONTAINS', 90),
('CLINIC', 'SPENDING', 'HEALTH', 'CONTAINS', 85),
('NHIF', 'SPENDING', 'HEALTH', 'CONTAINS', 100),
-- Education
('SCHOOL', 'SPENDING', 'EDUCATION', 'CONTAINS', 85),
('UNIVERSITY', 'SPENDING', 'EDUCATION', 'CONTAINS', 90),
('COLLEGE', 'SPENDING', 'EDUCATION', 'CONTAINS', 85),
('KNEC', 'SPENDING', 'EDUCATION', 'CONTAINS', 100),
('HELB', 'SPENDING', 'EDUCATION', 'CONTAINS', 100),
-- Loans
('FULIZA M-PESA', 'SPENDING', 'LOANS', 'EXACT', 100),
('HUSTLER FUND', 'SPENDING', 'LOANS', 'EXACT', 100),
('KCB M-PESA', 'SPENDING', 'LOANS', 'CONTAINS', 100),
('M-SHWARI', 'SPENDING', 'LOANS', 'CONTAINS', 100),
('TALA', 'SPENDING', 'LOANS', 'CONTAINS', 100),
('BRANCH', 'SPENDING', 'LOANS', 'CONTAINS', 90),
('ZENKA', 'SPENDING', 'LOANS', 'CONTAINS', 100);

-- ============================================================
-- USER MERCHANT OVERRIDES (Per-user learned rules)
-- ============================================================

CREATE TABLE user_merchant_overrides (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    merchant_pattern    VARCHAR(200) NOT NULL,
    top_category        top_category NOT NULL,
    spending_category   spending_category,
    own_account_intent  own_account_intent,            -- for OWN_ACCOUNT_IN
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, merchant_pattern)
);

CREATE INDEX idx_user_merchant_overrides_user ON user_merchant_overrides(user_id);

-- ============================================================
-- OWN ACCOUNTS (User's own bank paybills)
-- ============================================================

CREATE TABLE own_accounts (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    paybill_number      VARCHAR(20),
    account_number      VARCHAR(100),
    bank_name           VARCHAR(100) NOT NULL,          -- "Equity", "KCB", "NCBA"
    intent              own_account_intent NOT NULL,    -- SAVING | SPENDING | BUSINESS
    nickname            VARCHAR(100),                   -- e.g. "My Equity Savings"
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, paybill_number, account_number)
);

CREATE INDEX idx_own_accounts_user ON own_accounts(user_id);

-- ============================================================
-- BUDGETS
-- ============================================================

CREATE TABLE budgets (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    spending_category   spending_category NOT NULL,
    amount_limit        DECIMAL(12,2) NOT NULL,
    month               DATE NOT NULL,                 -- first day of the month e.g. 2026-06-01
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, spending_category, month)
);

CREATE INDEX idx_budgets_user_month ON budgets(user_id, month);

-- ============================================================
-- SAVINGS GOALS
-- ============================================================

CREATE TABLE savings_goals (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title               VARCHAR(100) NOT NULL,
    target_amount       DECIMAL(12,2) NOT NULL,
    current_amount      DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    deadline            DATE,
    status              savings_goal_status NOT NULL DEFAULT 'ACTIVE',
    emoji               VARCHAR(10),                   -- e.g. "📱", "✈️"
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_savings_goals_user ON savings_goals(user_id);

-- ============================================================
-- SAVINGS GOAL CONTRIBUTIONS
-- Link a transaction to a savings goal
-- ============================================================

CREATE TABLE savings_contributions (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    savings_goal_id     UUID NOT NULL REFERENCES savings_goals(id) ON DELETE CASCADE,
    transaction_id      UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    amount              DECIMAL(12,2) NOT NULL,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(savings_goal_id, transaction_id)
);

-- ============================================================
-- INSIGHTS (Generated monthly summaries)
-- ============================================================

CREATE TABLE insights (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    month               DATE NOT NULL,                 -- 2026-06-01
    total_income        DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_spending      DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_charges       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_transfers     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    net_balance         DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    top_spending_cat    spending_category,
    category_breakdown  JSONB,                         -- {"FOOD_AND_GROCERIES": 8450.00, ...}
    insight_flags       JSONB,                         -- ["FOOD_SPEND_UP_22_PCT", "2_FORGOTTEN_SUBS"]
    generated_at        TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, month)
);

CREATE INDEX idx_insights_user_month ON insights(user_id, month);

-- ============================================================
-- RECURRING CHARGES (Detected subscriptions)
-- ============================================================

CREATE TABLE recurring_charges (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    counterparty        VARCHAR(200) NOT NULL,
    average_amount      DECIMAL(10,2) NOT NULL,
    last_charged_at     TIMESTAMP,
    frequency_days      SMALLINT,                      -- approx days between charges
    is_flagged          BOOLEAN NOT NULL DEFAULT FALSE,-- flagged as "forgotten"
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, counterparty)
);

CREATE INDEX idx_recurring_charges_user ON recurring_charges(user_id);

-- ============================================================
-- updated_at auto-update trigger
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_subscriptions_updated_at
    BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_merchant_rules_updated_at
    BEFORE UPDATE ON merchant_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_user_merchant_overrides_updated_at
    BEFORE UPDATE ON user_merchant_overrides
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_budgets_updated_at
    BEFORE UPDATE ON budgets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_savings_goals_updated_at
    BEFORE UPDATE ON savings_goals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_recurring_charges_updated_at
    BEFORE UPDATE ON recurring_charges
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
