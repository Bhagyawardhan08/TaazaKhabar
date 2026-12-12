# TaazaKhabar — Bilingual React Native News App

A cross-platform React Native news and short-video application supporting **English and Hindi**, real-time alert tracking, synced offline bookmarks, and resilient API fallbacks.

## Key Features
- **Bilingual Feed (EN / HI):** Instant language toggle across headlines, categories, and UI labels via `i18next`.
- **Synced Bookmarks:** Persistent offline article saving across Home, Discover, and Article Detail views using `AsyncStorage`.
- **Short Video News Reels:** Vertical paged video feed with playback speed controls (`1x` – `2x`), seek bar, and link sharing.
- **Real-Time Alert Tracking:** Persistent unread notification counters and mark-as-read state across sessions.
- **Resilient Offline Fallback:** Graceful static JSON fallback when network requests stall or fail.
- **Authentication:** Email/OTP verification flow powered by Appwrite.

## Tech Stack
- **Framework:** React Native `0.78.2` + TypeScript
- **State & Storage:** Redux Toolkit, AsyncStorage
- **Navigation:** React Navigation (Native Stack + Bottom Tabs)
- **Backend & Media:** Appwrite, Axios, `react-native-video`
- **Localization:** `i18next`, `react-i18next`

## Getting Started
```bash
npm install
npx react-native run-android