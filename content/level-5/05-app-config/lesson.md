---
id: app-config
title: Name it, then build a real app file
level: 5
order: 5
summary: Give your app its real name and a unique ID, set up EAS Build, and make an Android app file you can install on any Android phone, for free.
minutes: 45
outcomes:
  - Set the app's name, version and store IDs in app.json
  - Configure EAS Build with eas.json
  - Build an installable Android APK in the cloud
---

## Why this matters

So far you've opened your app inside **Expo Go**. Real users won't have Expo Go. They need **your own app file** with your name and icon on it. This lesson makes one.

## app.json: who your app is

| Key | What it is | Example |
|---|---|---|
| `name` | The name under the icon | `Habit Streaks` |
| `slug` | A short web-safe name, used by Expo | `habit-streaks` |
| `version` | The version people see in the store | `1.0.0` |
| `android.package` | Your app's unique ID on Google Play | `com.amaosei.habitstreaks` |
| `ios.bundleIdentifier` | Your app's unique ID on the App Store | `com.amaosei.habitstreaks` |

The two IDs are written like a website address backwards: `com.yourname.appname`. Use **your own name**, lowercase letters only. They must be unique in each store, and **you can't change them after you publish**, so choose carefully.

Your icon is `assets/images/icon.png`: a 1024 by 1024 pixel square image. Swap in your own any time.

## EAS Build: a computer in the cloud builds your app

Turning your code into an Android or iPhone app file needs big tools. **EAS Build** (Expo Application Services) runs them for you in the cloud. The free plan includes up to **15 Android and 15 iOS builds a month**. Free builds wait in a queue, so a build can take a while to start.

`eas.json` holds your **build profiles**. Your `preview` profile makes an **APK**: an Android app file you can install straight onto a phone, no store needed.

## Your secrets don't go to the cloud

Your Supabase URL and publishable key live in `.env.local`, which Git ignores, so EAS Build **can't see them**. You give them to EAS separately, once, for the `preview` environment:

```
npx eas-cli@latest env:set --environment preview --visibility plaintext --name EXPO_PUBLIC_SUPABASE_URL --value https://YOUR-PROJECT.supabase.co
npx eas-cli@latest env:set --environment preview --visibility plaintext --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value sb_publishable_YOUR-KEY
```

`plaintext` is right for these two: they end up inside your app anyway, and your Row Level Security keeps the data safe. **Never** do this with your **secret** key.

## Make your APK

1. Create a free account at **expo.dev**, then in `habit-app` run `npx eas-cli@latest login`.
2. Run the two `env:set` commands above, with your own values.
3. Run `npx eas-cli@latest build -p android --profile preview`. The first time, it asks to create a project and an Android signing key: say **yes** to both. EAS keeps the key safe for you.
4. When it finishes, open the link on an Android phone and tap **Install**.

**iPhone?** Installing your own build on an iPhone needs the Apple Developer Program, which costs **99 US dollars a year**. Until then, use Expo Go or the web version you'll publish in the next lesson.
