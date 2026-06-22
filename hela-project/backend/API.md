# Hela Backend — API Reference

Base URL: `https://api.hela.app/api/v1`

All endpoints except `/auth/**`, `/payments/callback`, and `/actuator/health`
require Firebase ID token in header:
```
Authorization: Bearer <firebase_id_token>
```

---

## AUTH

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Firebase token exchange. Creates user if new. |

### POST /auth/login
**Headers:** `Authorization: Bearer <firebase_id_token>`

**Response:**
```json
{
  "userId": "uuid",
  "phoneNumber": "+254712345678",
  "displayName": "Brian",
  "isPremium": false,
  "memberSince": "2026-06-01T08:00:00"
}
```

---

## TRANSACTIONS

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/transactions/ingest` | Ingest batch of M-Pesa SMS messages |
| GET | `/transactions` | Paginated transaction list |
| GET | `/transactions/review` | Transactions needing categorization |
| PATCH | `/transactions/{id}/categorize` | User sets category |

### POST /transactions/ingest
```json
{
  "messages": [
    "UFDK07WKAX Confirmed. Ksh70.00 sent to NGUGI MBUGUA on 13/6/26...",
    "UFCLR765B4 Confirmed.You have received Ksh120.00 from MONICA..."
  ]
}
```
**Response:**
```json
{
  "total": 2,
  "saved": 2,
  "duplicates": 0,
  "failed": 0,
  "needsReview": 1
}
```

### GET /transactions
Query params: `page`, `size`, `topCategory`, `spendingCategory`

### PATCH /transactions/{id}/categorize
```json
{
  "topCategory": "SPENDING",
  "spendingCategory": "FOOD_AND_GROCERIES",
  "rememberMerchant": true
}
```

---

## DASHBOARD

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Full home screen data for current month |

**Response:**
```json
{
  "mpesaBalance": 4230.00,
  "totalIncome": 32500.00,
  "totalSpending": 28270.00,
  "totalCharges": 87.00,
  "netBalance": 4143.00,
  "categoryBreakdown": {
    "FOOD_AND_GROCERIES": 8450.00,
    "TRANSPORT": 3200.00
  },
  "transactionsNeedingReview": 3,
  "budgetProgress": [...],
  "month": "2026-06"
}
```

---

## BUDGETS

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/budgets` | Current month budgets with progress |
| POST | `/budgets` | Create or update budget |
| DELETE | `/budgets/{id}` | Delete budget |

### POST /budgets
```json
{
  "category": "FOOD_AND_GROCERIES",
  "amountLimit": 10000.00
}
```

---

## SAVINGS

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/savings` | Active savings goals |
| GET | `/savings/all` | All goals incl. completed/cancelled |
| POST | `/savings` | Create savings goal |
| PUT | `/savings/{id}` | Update goal |
| POST | `/savings/{id}/contribute` | Link transaction to goal |
| DELETE | `/savings/{id}` | Cancel goal |

### POST /savings
```json
{
  "title": "New Phone",
  "targetAmount": 50000.00,
  "deadline": "2026-12-01",
  "emoji": "📱"
}
```

### POST /savings/{id}/contribute
```json
{
  "transactionId": "uuid",
  "amount": 5000.00
}
```

---

## OWN ACCOUNTS

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/accounts` | User's known own bank accounts |
| POST | `/accounts/resolve` | Resolve intent for an own account |

### POST /accounts/resolve
```json
{
  "paybillNumber": "247247",
  "accountNumber": "0712345678",
  "bankName": "Equity",
  "intent": "SAVING",
  "nickname": "My Equity Savings"
}
```
`intent` options: `SAVING` | `SPENDING` | `BUSINESS`

---

## INSIGHTS (Premium)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/insights?month=2026-06` | Monthly insights report |
| GET | `/insights/recurring` | All recurring charges |
| GET | `/insights/recurring/flagged` | Forgotten subscriptions |

**Insights Response includes:**
- Income / spending / charges / net totals
- Category breakdown + prev month comparison
- Transaction count
- Natural language insight flags (e.g. "Food spend up 22% vs last month")

---

## PAYMENTS

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/payments/status` | Current subscription status |
| POST | `/payments/subscribe` | Trigger STK push (KES 299) |
| POST | `/payments/callback` | Daraja callback (public, no auth) |

### POST /payments/subscribe — Response
```json
{
  "success": true,
  "checkoutRequestId": "ws_CO_...",
  "description": "Success. Request accepted for processing",
  "customerMessage": "Success. Request accepted for processing"
}
```

---

## PROFILE

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/profile` | Get user profile |
| PATCH | `/profile` | Update display name |

---

## SPENDING CATEGORIES
```
FOOD_AND_GROCERIES | TRANSPORT | BILLS_AND_UTILITIES
AIRTIME_AND_INTERNET | SHOPPING | HEALTH | EDUCATION
FAMILY_SUPPORT | ENTERTAINMENT | SAVINGS | LOANS
BUSINESS | TRAVEL | GIFTS | OTHERS
```

## TOP CATEGORIES
```
INCOME | SPENDING | CHARGES | TRANSFER
```
