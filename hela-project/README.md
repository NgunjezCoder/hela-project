# Hela — M-Pesa Expense Tracker

Full project for Hela: an Android app that reads M-Pesa SMS, auto-categorizes
spending, and gives Kenyan users a clear picture of where their money goes.

## Folder structure

```
hela-project/
├── backend/              Spring Boot 3 API (Java 21)
│   ├── src/main/java/com/hela/
│   │   ├── entity/        JPA entities (User, Transaction, Budget, etc.)
│   │   ├── repository/    Spring Data repositories
│   │   ├── service/       Business logic (parser, categorization, billing)
│   │   ├── controller/    REST endpoints
│   │   ├── dto/           Request/response records
│   │   ├── enums/         Shared enums
│   │   └── config/        Security, Firebase, app config
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── db/migration/  Flyway SQL schema (V1__init_schema.sql)
│   ├── src/test/          Parser unit tests (65 tests)
│   ├── pom.xml
│   ├── docker-compose.yml Local Postgres + backend
│   ├── Dockerfile
│   └── API.md             Full endpoint reference
│
├── mobile/                React Native + Expo (Android-first)
│   ├── src/
│   │   ├── screens/
│   │   │   ├── auth/        Welcome, PhoneLogin, Otp, SmsPermission, Syncing
│   │   │   ├── main/        Home, Transactions, Budgets, Savings, Profile
│   │   │   └── modals/      TransactionDetail, Recategorize, CreateBudget,
│   │   │                    CreateSavingsGoal, OwnAccountPrompt,
│   │   │                    MonthlyReport, Premium
│   │   ├── components/      cards/, charts/, common/
│   │   ├── services/        api.ts, smsService.ts, notificationService.ts
│   │   ├── store/           authStore.ts (Zustand)
│   │   ├── constants/       theme.ts (design tokens)
│   │   ├── types/           Shared TypeScript types
│   │   └── navigation/      Stack + tab navigators
│   ├── App.tsx
│   ├── app.json            Expo/Android config
│   ├── eas.json            Build profiles (dev/preview/production)
│   ├── package.json
│   └── README.md           Mobile-specific setup instructions
│
└── design-prototype.html   Static HTML mockup of all 8 screens (open in browser)
```

## Quick start

**1. Backend**
```bash
cd backend
# Add firebase-service-account.json (from Firebase Console) to this folder
docker-compose up
# API runs on http://localhost:8080
```

**2. Mobile**
```bash
cd mobile
npm install
# Add google-services.json (from Firebase Console) to this folder
npx expo run:android
```

**3. Design reference**
Open `design-prototype.html` directly in any browser to see the intended look
of all screens before/while building.

## What's built vs. what's left

See the chat history or `mobile/README.md` → "Known Limitations" section.
Short version: backend and mobile code are feature-complete for v1 scope but
**unverified** — neither has been compiled/run yet, so expect to fix small
build errors on first run. iOS support, real push notification triggers, and
PDF export are not yet implemented.
