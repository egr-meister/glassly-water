# Glassly Water

Glassly Water is an offline, manual water tracker built around your own glasses, cups, and bottles. Instead of typing milliliters every time, you create the containers you actually use — a morning mug, an office bottle, a bedside glass — and tap a card to log water in one touch. The main screen is a personal glass shelf, not a generic counter.

This project is a complete React Native (Expo) Android app. It works fully offline, stores everything on the device, requests no runtime permissions, and sends no notifications.

## Features

- Personal glass shelf as the main screen (custom-glass-first interaction).
- Create, edit, favorite, and delete custom glasses with name, volume, type, and color.
- Default starter glasses (Small Cup 150 ml, Daily Glass 250 ml, Water Bottle 500 ml) and a one-tap reset.
- Quick add by tapping a saved glass; each tap creates a water entry with a saved snapshot of the glass name, type, and amount.
- Undo last entry, edit entry, delete entry, and reset a day (with confirmation).
- Daily water goal with a thin water-strip progress indicator (default 2000 ml).
- Today's log shown as small drink slips.
- History: reverse-chronological daily summaries (total, goal state, entry count, most used glass).
- Statistics: usage by glass and by glass type with simple horizontal bars, plus 7-day total, 30-day total, and daily average.
- Gentle in-app reminder cards based on the time of day and today's progress.
- Units: switch between ml and oz (ml is always the internal source of truth).
- Full local storage with safe defaults and corruption-proof loading.
- Onboarding, settings, disclaimers, and a privacy note.

## Manual tracking disclaimer

Glassly Water is a manual water tracker. It does not detect drinking automatically and does not connect to Health Connect, Google Fit, sensors, or wearable devices. Water intake is entered manually by tapping a glass or adding an entry.

## Offline-first

The app has no backend and no cloud sync. All screens render and all features work with no network connection at all. There is no account and no registration.

## No internet / no permissions

The app does not request runtime permissions and does not require internet, location, camera, microphone, contacts, storage/gallery, files, notifications, calendar, alarms, activity recognition, or body sensors. The Android manifest does not include the `INTERNET` permission (it is listed under `blockedPermissions` in `app.json` so Expo strips it during prebuild).

## No sensors

Glassly Water reads no device sensors. It does not use the accelerometer, gyroscope, step counter, or any body sensor.

## No Google Fit

The app does not integrate with Google Fit and includes no Google Fit SDK.

## No Health Connect

The app does not integrate with Android Health Connect and includes no Health Connect SDK.

## No wearable integration

The app does not connect to smartwatches or any wearable device.

## No automatic water detection

Nothing is tracked automatically. Every water entry is created by you, either by tapping a glass on the shelf or by adding an entry manually.

## Non-medical disclaimer

Glassly Water is a simple daily-routine utility. It is not a medical, diagnostic, or treatment app. It does not provide medical advice and does not diagnose dehydration or any condition. If you have questions about your hydration or health, talk to a qualified professional.

## In-app reminders

Reminders are gentle cards shown only inside the app while it is open. When you open the app, it checks the current time and today's progress and may show a calm reminder on the home screen — for example, a nudge in the late morning if nothing is logged yet, or an evening check-in if the goal is not reached. You can enable or disable reminders and toggle morning, afternoon, and evening reminders in Settings.

Glassly Water uses in-app reminder cards only. It does not send system notifications, does not run in the background, and does not use alarms or calendar access.

## No notification permission

The app does not request notification permission, does not use `expo-notifications`, and never posts a system notification. `POST_NOTIFICATIONS` and `SCHEDULE_EXACT_ALARM` are explicitly blocked in `app.json`.

## Units: ml / oz

You can switch between milliliters and ounces in Settings. Conversion uses `1 oz ≈ 29.5735 ml`. Displayed oz values are rounded to one decimal place to avoid floating-point clutter (e.g. `500 ml` → `16.9 oz`). When editing a glass, entry, or goal in oz mode, you enter the value in oz and it is converted to whole ml for storage.

## Internal ml storage

All amounts are stored internally as whole milliliters. Switching units only changes how values are displayed and how new input is interpreted; it never rewrites your stored data.

## Airplane mode support

Because there is no network usage of any kind, the app launches and works exactly the same in airplane mode.

## Local storage

Data is stored with `@react-native-async-storage/async-storage` under a single key. On load, the app merges stored data with safe defaults, handles empty storage, missing fields, and corrupted JSON without crashing. Stored data includes: custom glasses, water entries, daily goal, unit setting, reminder settings, app settings, and the onboarding-completed flag. Data survives app restarts.

## Custom glasses

Each glass has an `id`, `name`, `volumeMl`, `glassType` (`Cup`, `Glass`, `Bottle`, `Mug`, or `Custom`), `colorKey`, `favorite` flag, and `createdAt`/`updatedAt` timestamps. Name must not be empty, volume must be greater than 0, and volume must not exceed 5000 ml. Invalid input shows friendly validation text and never crashes the app.

## Quick add by glass

Tapping a glass card creates a water entry immediately. Each entry stores a snapshot of the glass name, type, and amount, so editing or deleting a glass later never changes past history. Only future entries reflect updated glass settings.

## Daily goal

The daily goal defaults to 2000 ml and can be changed in Settings (must be greater than 0 and not exceed 10000 ml). Progress is `dailyTotal / dailyGoal`, capped visually at 100% while still showing the real total. If the goal is missing or 0, the app falls back to 2000 ml.

## History

History lists daily summaries in reverse chronological order. Each card shows the date, total amount, whether the goal was reached, the number of entries, and the most used glass. Opening a day lets you edit or delete entries and reset the day. History is fully local.

## Statistics by glass / type

The statistics screen is a calm glass-usage report. It shows the most used glass and type, totals and entry counts by glass and by type as horizontal bars, plus 7-day and 30-day totals and a daily average. No heavy chart library is used.

## App icon concept

A rounded-square pale-aqua tile with a simple sky-blue glass silhouette resting on a small sand-colored shelf line and a small soft-teal water drop. No medical symbols. Readable at small sizes. Generated by `scripts/make_assets.py` into `assets/icon.png` and `assets/adaptive-icon.png` (adaptive foreground on the pale-aqua background from `app.json`).

## Splash screen concept

A centered glass-on-shelf symbol with the app name "Glassly Water" on a pale-aqua background — a calm personal-water-shelf feeling with no heavy image assets. Generated into `assets/splash.png`.

## Visual style concept

"Glassly Personal Water Shelf": personal, clean, soft, practical, fresh, organized, calm, and non-medical. Palette: warm white background, pale aqua shelf panels, deep blue-gray text, soft teal progress, sky blue glass cards, light sand labels, and muted slate dividers. No medical, fitness-competition, childish, neon, casino, heavy-gradient, 3D, or mascot styling.

## Personal glass shelf layout uniqueness

The home screen is intentionally not a generic dashboard, circular tracker, bottle tracker, drop grid, spreadsheet log, or mascot-centered layout, and it avoids a large vertical stack of identical buttons. Instead it presents a compact header, a thin water strip, a shelf of custom glass cards (favorites first, plus an "add glass" slot), today's entries as small log slips, and small shelf-report shortcuts to History and Statistics. The statistics screen reads like a glass usage report, and history reads like a saved daily drinking log.

---

## Project structure

```
glassly-water/
├── App.js                     # Navigation + providers
├── index.js                   # Entry point (registerRootComponent)
├── app.json                   # Expo config (portrait, blocked permissions, icons)
├── package.json
├── babel.config.js
├── proguard-rules.pro         # Standard R8/ProGuard keep rules
├── assets/                    # Custom icon, adaptive icon, splash (generated)
├── scripts/make_assets.py     # Regenerates the assets
├── src/
│   ├── theme/theme.js
│   ├── storage/
│   │   ├── models.js          # Data models, defaults, normalization
│   │   └── storage.js         # AsyncStorage load/save (guarded)
│   ├── utils/
│   │   ├── date.js            # YYYY-MM-DD / HH:mm helpers
│   │   ├── units.js           # ml/oz conversion + formatting
│   │   ├── stats.js           # Totals, history, statistics
│   │   └── reminders.js       # In-app reminder logic
│   ├── context/AppContext.js  # Global state + persistence
│   ├── components/            # GlassCard, GlassGlyph, ProgressStrip, ui, ConfirmModal
│   └── screens/               # 11 screens
└── .github/workflows/android-build.yml
```

## How to scaffold with the Expo template

This repository is already scaffolded. If you want to recreate the base project, start from a fresh Expo app and then copy `App.js`, `index.js`, `src/`, `assets/`, `app.json`, and `babel.config.js` into it:

```bash
npx create-expo-app glassly-water
```

## How to install dependencies through `npx expo install`

Always install packages with `npx expo install` so versions match your Expo SDK. Do not hand-edit dependency versions.

```bash
cd glassly-water

# Core Expo modules (explicit direct dependencies)
npx expo install expo-asset expo-constants expo-font expo-modules-core expo-status-bar

# Local storage
npx expo install @react-native-async-storage/async-storage

# Navigation (all direct dependencies)
npx expo install @react-navigation/native @react-navigation/native-stack \
  react-native-screens react-native-safe-area-context

# Reconcile everything with your installed SDK
npx expo install --fix
```

Then verify the project:

```bash
npx expo-doctor
npx expo install --check
```

## How to run locally

```bash
npm install
npx expo install --fix
npx expo start
```

Open the project on an Android device/emulator from the Expo CLI. For a full native run:

```bash
npx expo run:android
```

## How to build Android

Generate the native Android project, then build with Gradle:

```bash
npx expo prebuild --platform android
cd android

# Debug APK
./gradlew assembleDebug

# Release APK
./gradlew assembleRelease

# Release AAB (for Google Play)
./gradlew bundleRelease
```

Outputs:
- APK: `android/app/build/outputs/apk/release/app-release.apk`
- AAB: `android/app/build/outputs/bundle/release/app-release.aab`

## How to generate a PKCS12 keystore

Do not commit keystores or passwords. Generate a PKCS12 keystore locally and use the same password for the keystore and the key:

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore glassly-water-release-key.p12 -alias glassly_water_key -keyalg RSA -keysize 2048 -validity 10000
```

Convert it to base64 for GitHub Secrets:

```bash
base64 -w0 glassly-water-release-key.p12 > keystore.b64   # Linux
# macOS: base64 -i glassly-water-release-key.p12 -o keystore.b64
```

## How to add GitHub Secrets

In your GitHub repository, go to Settings → Secrets and variables → Actions, and add:

```
ANDROID_KEYSTORE_BASE64   # contents of keystore.b64
ANDROID_KEYSTORE_PASSWORD # your keystore password
ANDROID_KEY_ALIAS         # glassly_water_key
ANDROID_KEY_PASSWORD      # same as keystore password
```

## GitHub Actions

`.github/workflows/android-build.yml` runs on push to `main` (and on manual dispatch). It installs Node.js and JDK 17, sets up the Android SDK with Platform 35 and Build Tools 35.0.0, installs dependencies, runs `npx expo install --fix`, `npx expo-doctor`, and `npx expo install --check`, prebuilds the Android project, decodes the keystore from secrets, injects the PKCS12 signing config into Gradle, and builds and uploads the signed release APK and AAB as artifacts. It does not launch an emulator, keeping CI fast on free runners.

## Google Play compatibility notes

- `compileSdkVersion` / `targetSdkVersion` are 35 (required by Google Play). Do not use 34.
- `minSdkVersion` is 24 (compatible with React Native 0.79).
- No Firebase, ads, analytics, payment, Google Fit, Health Connect, sensor, wearable, notification, or background-task SDKs.
- No `INTERNET` permission, so the store listing reflects an offline app.

## Android API 35 notes

The app uses a current Expo SDK / React Native version that supports Android API 35. Keep `targetSdkVersion` at 35 and avoid adding old native libraries that would pin an older target.

## 16 KB page size compatibility note

Android 15+ devices may use 16 KB memory pages. The app ships only current, page-size-aligned native libraries from Expo/React Native and adds no legacy native SDKs, so the final AAB supports 16 KB page sizes. Building with the current Expo SDK toolchain (AGP + NDK) produces aligned native code.

## Release optimization notes

Standard Android R8/ProGuard only — no third-party obfuscation. First verify a non-minified release build:

```gradle
minifyEnabled false
shrinkResources false
```

Then enable optimization and re-test launch:

```gradle
minifyEnabled true
shrinkResources true
proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
```

`proguard-rules.pro` keeps React Native, Hermes, Expo, and AsyncStorage classes.

## Local launch verification checklist

A green CI build is not proof that the app launches. Before release:

```bash
adb install app-release.apk
adb logcat
```

Launch the app and confirm there are no errors such as: "Cannot find native module", "Module has not been registered", "Invariant Violation", `theme.fonts.regular is undefined`, AsyncStorage JSON parse crash, missing route params crash, invalid date crash, invalid number crash, or unit conversion crash.

Test these flows:

- First launch with empty storage; use starter glasses.
- Create a custom glass; edit its volume; mark it favorite; delete it.
- Tap a glass to add water; undo last; edit an entry; delete an entry.
- Reset the selected day; change the daily goal.
- Switch ml → oz and oz → ml.
- View history; view statistics by glass and by type.
- Check in-app reminders; reset all local data; relaunch.
- Launch in airplane mode.
- Confirm no sensor, Google Fit, Health Connect, wearable, notification, or internet permission is requested.

## Privacy note

Glassly Water stores glasses, water entries, goals, units, reminders, and statistics only on this device. No account, no ads, no analytics, no internet connection, no sensors, no Google Fit, no Health Connect, and no notification permission.
