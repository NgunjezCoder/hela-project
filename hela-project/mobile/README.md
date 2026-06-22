# Hela Mobile

M-Pesa expense tracker for Android. React Native + Expo (bare workflow).

## Prerequisites

- Node 18+
- Android Studio + emulator, or physical Android device
- Firebase project with Phone Auth enabled
- `google-services.json` from Firebase Console → place in project root

## Setup

```bash
npm install

# Add your Firebase config
cp google-services.json.example google-services.json
# Edit google-services.json with your Firebase project values

# Start the backend first (see hela-backend/README)
# Then run:
npx expo run:android
```

## Project Structure

```
src/
  screens/
    auth/       — Welcome, PhoneLogin, Otp, SmsPermission, Syncing
    main/       — Home, Transactions, Budgets, Savings, Profile
    modals/     — TransactionDetail, Recategorize, CreateBudget,
                  CreateSavingsGoal, OwnAccountPrompt, MonthlyReport, Premium
  components/
    cards/      — BalanceCard, TransactionItem, BudgetItem, SavingsGoalCard, etc.
    charts/     — CategoryDonut (Victory Native)
    common/     — TabBar, CategoryFilterPills
  services/
    api.ts               — Axios client + all endpoint calls
    smsService.ts         — Android SMS reading + permissions
    notificationService.ts — Push notification setup (Expo Notifications)
  store/
    authStore.ts  — Zustand auth state
  constants/
    theme.ts      — Design tokens (colors, typography, spacing)
  types/
    index.ts      — Shared TypeScript types (mirrors backend DTOs)
```

## Key Flows

**Onboarding:** Welcome → Phone entry → OTP verify → SMS permission → Sync → Dashboard

**Categorization:** Unknown merchant → review banner on dashboard → tap → category grid → optionally remember merchant for future auto-categorization

**Own account detection:** Equity/KCB transfer detected → modal asks "is this your account, and is it for saving/spending/business?" → remembered permanently

**Premium:** KES 299/month via M-Pesa STK Push → Daraja callback activates subscription server-side

## Building for Release

```bash
# Install EAS CLI
npm install -g eas-cli
eas login

# Development build (for testing on device)
eas build --profile development --platform android

# Preview build (internal testing, APK)
eas build --profile preview --platform android

# Production build (Play Store, AAB)
eas build --profile production --platform android

# Submit to Play Store
eas submit --platform android
```

## Environment Variables

Set in `eas.json` per build profile, or `.env` for local dev:

```
API_BASE_URL=http://10.0.2.2:8080/api/v1   # Android emulator
```

## Known Limitations (v1)

- SMS reading is Android-only — iOS requires PDF statement upload (not yet built)
- Push notification triggers (budget alerts, weekly summary) need a backend
  scheduled job calling Expo Push API — not yet implemented server-side
- PDF report generation is client-side share only — no formatted PDF export yet
