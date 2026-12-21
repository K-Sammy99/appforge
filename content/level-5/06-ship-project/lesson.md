---
id: ship-project
title: "Project: Publish your app"
level: 5
order: 6
summary: Add a privacy policy, put your app on the web for free, write your store listing, and learn exactly what the app stores ask for and cost.
minutes: 60
outcomes:
  - Publish the web version of your app for free
  - Write a privacy policy and a store listing
  - Know each store's costs and steps before you pay
---

## Your final project

Your habit tracker is accessible, fast, safe, lets people delete their data, and builds into a real app file. Now get it into people's hands.

## Four ways to publish

| Where | Cost | What you need |
|---|---|---|
| **The web** | Free | An Expo account. Works on any phone or computer with a browser |
| **Android APK** | Free | The APK you built in the last lesson. Share the link |
| **Google Play** | 25 US dollars, once | A Google Play developer account, and a closed test first (see below) |
| **Apple App Store** | 99 US dollars a year | The Apple Developer Program |

Start with the free ones. You can add the stores whenever you're ready, with the same code.

## Publish to the web

Your app already runs in the browser. **EAS Hosting** puts it online at an address like `https://your-app.expo.app`. The free plan is plenty for a new app.

```
npx expo export -p web
npx eas-cli@latest deploy --prod
```

`export` builds the website into a `dist` folder, using the settings in your `.env.local`. `deploy` uploads it. Run both again whenever you change your app.

## Every public app needs a privacy policy

Both stores ask for a **link to your privacy policy**, and Google Play also asks for a **web link where people can ask to delete their account**. Your privacy screen at `/privacy` is both: it explains what you store and how to delete it. Once your app is on the web, that screen has its own address.

## Your store listing

The words people see before they install:

- **Title**: 30 characters or fewer, in both stores.
- **Short description** (Google Play): 80 characters or fewer.
- **Full description**: up to 4,000 characters. Be honest and clear. No "#1" or "best app" claims.
- **Screenshots**: take them from your app on a phone.

Write them in `store-listing.md`, so they're saved with your code.

## Before you pay for a store

**Google Play.** New personal developer accounts must run a **closed test with at least 12 testers, opted in for 14 days in a row**, before the app can go public. Ask friends and family early, and plan for about three weeks. You build the Play Store version with `npx eas-cli@latest build -p android --profile production`, and you can send it with `npx eas-cli@latest submit -p android`.

**Apple App Store.** Join the Apple Developer Program (99 US dollars a year), then build with `-p ios` and submit with `npx eas-cli@latest submit -p ios`. Apple reviews every app before it goes live.

Prices and rules change. Check the official pages linked below before you pay.

## Version numbers

`1.0.0` is your first release. Fix a bug: `1.0.1`. Add a feature: `1.1.0`. Big change: `2.0.0`. Change `version` in `app.json` each time you release.

## What next?

You've learned the whole journey, from your first line of code to a published app. Now build **your own idea**, with the same steps: plan it, build it screen by screen, test it, make it accessible and safe, and ship it.
