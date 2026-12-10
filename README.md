# Teaspot shop mobile (Android)

Expo billing app for the shop tablet: same Supabase project and users as the Next.js shop.

## Setup

```bash
cp .env.example .env
# EXPO_PUBLIC_* = same values as NEXT_PUBLIC_SUPABASE_* in the shop app
npm install
npx expo install --check
npm run android
```

If you see `AsyncStorageError: Native module is null`, install AsyncStorage **2.2.0** via `npx expo install @react-native-async-storage/async-storage`, then `npx expo start --android -c`.

Expo SDK 58 expects Node 22+.

## Features

| Tab | Purpose |
|-----|---------|
| Today | Today’s entries + In / Out / Net |
| Sale | Product grid → cart → `create_sale` |
| Add | Manual income or expense |
| Reports | Today / 7 days / month summary and lists |

Open **Settings** from the gear icon on Today: manage products, categories, shop details, and account (profile + password).

## Project layout

```
App.tsx                 # Auth gate
index.ts                # Expo entry
components/
  LoginScreen.tsx
  MainApp.tsx           # Tab shell
  screens/
    TodayScreen.tsx
    SaleScreen.tsx
    EntryScreen.tsx
    ReportScreen.tsx
lib/
  config.ts             # Env + brand name
  supabase.ts           # Client + session storage
  types.ts              # Shared types
  queries.ts            # Read-only Supabase queries
  actions.ts            # Inserts + create_sale
  dates.ts              # Asia/Kolkata ranges
  format.ts             # Currency
  theme.ts              # Colors + shared styles
assets/
  icon.png              # Launcher / splash (from app-assets 192)
  header-icon.png       # Home header + login (from app-assets 96)
  android-icon-foreground.png
  splash-icon.png
```

## Production APK

`EXPO_PUBLIC_*` values are **embedded when EAS builds** — a `.env` file on your laptop is **not** uploaded unless you configure EAS.

1. In [expo.dev](https://expo.dev) → your project → **Environment variables**, add for **preview** (and production if needed):
   - `EXPO_PUBLIC_SUPABASE_URL` (same as shop web `NEXT_PUBLIC_SUPABASE_URL`)
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` (same as shop web `NEXT_PUBLIC_SUPABASE_ANON_KEY`)

   Or via CLI:
   ```bash
   eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://YOUR_PROJECT.supabase.co" --environment preview
   eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "YOUR_ANON_KEY" --environment preview --visibility secret
   ```

2. Build and install:
   ```bash
   eas build -p android --profile preview
   ```

Without those variables, older builds crashed on launch; new builds show a configuration error instead.

Or local release: `npx expo run:android`.