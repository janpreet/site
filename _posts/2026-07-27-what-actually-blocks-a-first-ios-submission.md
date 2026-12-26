---
layout: post
title:  "What Blocks a First iOS Submission"
date:   2026-07-27 07:10:08 -0400
categories: tech
tags: [ci-cd, fastlane, app-store-connect, ios, automation, github-actions, ai]
description: "Errors I hit while automating a first App Store submission with fastlane and an API key, and the fix for each."
comments: false
permalink: /first-ios-submission-lessons
ai_assisted: true
---

I spent an evening automating a first App Store submission with fastlane and GitHub Actions. It took six pull requests, and four of them were fixing my own mistakes. These are the errors I hit and what fixed them.

## What an API key can't do

fastlane can sign in to App Store Connect with an API key or with an Apple ID. CI uses the key, and a few things only work with the Apple ID login.

These worked with a key, so they are files in the repo now:

- Age rating answers
- Privacy policy URL
- Copyright
- Primary category

These did not, and I do them by hand:

- **The App Privacy form.** It needs an Apple ID session.
- **Territory availability.** I set this in the browser. If you include China mainland, sort out the ICP filing number first. (Update, December 2026: fastlane 2.243.0 added `initial_availability_territories`, which sets it for an app that has none yet. I haven't tried it.)
- **Trader status for the EU.** I found no endpoint for it. Apps without it get removed from EU storefronts. If you are a trader, Apple also has to verify your contact details, so don't leave it for the last day.

Before writing a check for a field, search the fastlane source to see if that call works with a key. I skipped that once and built a check that could never have worked.

## precheck fails on in-app purchases

```
Precheck cannot check In-app purchases with the App Store Connect API Key (yet).
Exclude In-app purchases from precheck, disable the precheck step in your build step,
or use Apple ID login
```

precheck runs by default even if you are only uploading, and with an API key its in-app purchase scan is an error. If your app has no purchases, exclude that one scan:

```ruby
upload_to_app_store(
  api_key: api_key,
  skip_screenshots: true,
  skip_metadata: true,
  precheck_include_in_app_purchases: false,
  submit_for_review: submit
)
```

I left the rest of precheck on. It catches placeholder text, broken URLs and mentions of other platforms, and those do get apps rejected.

## invalid byte sequence in US-ASCII

```
invalid byte sequence in US-ASCII (ArgumentError)
```

Ruby reads files in the system's default encoding. That was UTF-8 on my laptop and US-ASCII on the CI runner, so any metadata with non-ASCII text broke only in CI.

I fixed the encoding in my own code first, and the next run failed with the same error inside a gem. Set it for the whole job instead:

```yaml
env:
  LANG: en_US.UTF-8
  LC_ALL: en_US.UTF-8
```

fastlane had been printing `WARNING: fastlane requires your locale to be set to UTF-8` on every run. I had been scrolling past it.

## Submitting right after uploading

```
appStoreVersions with id 'REDACTED' is not in valid state.
This resource cannot be reviewed
```

Before it submits, fastlane checks ten times, fifteen seconds apart, for the version to be ready. That is two and a half minutes, and my build was still processing.

The failed attempt also leaves a draft submission behind, and the next attempt fails because of that draft. Look for "Draft Submissions" in App Store Connect and clear it before you retry.

Keep upload and submit as separate steps. If they are one step, every retry is a full rebuild and a used-up build number.

## Screenshots

Apple wants one size per device family and scales it for the rest. My checker was asking for one exact iPhone size and failed a version the store was happy with. This is what it accepts now:

```json
{
  "iPhone": ["APP_IPHONE_67", "APP_IPHONE_65"],
  "iPad":   ["APP_IPAD_PRO_3GEN_129", "APP_IPAD_PRO_129"]
}
```

Apple changes the required sizes, so check [the current list](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications){:target="_blank" rel="noopener"} before you copy mine.

My checker had the opposite bug too. It looped over the screenshot sets it found and checked each one. There was no iPad set at all, so there was nothing to check, and it passed. App Store Connect then refused the version for missing iPad screenshots, along with a missing copyright and category. Check that the set exists first.

If the checker and App Store Connect disagree, go with the "Unable to Add for Review" list in App Store Connect.

Simulator screenshots can be uploaded as they are. Name the device when you take one, because `booted` can pick the wrong simulator if more than one is running:

```bash
xcrun simctl io <DEVICE-UDID> screenshot out.png
```

## If your apps disappear

At one point App Store Connect showed "No Apps" and "Sorry, something went wrong." Don't click "Add Apps." A second record for the same bundle ID is a mess to undo. I called the API instead and got a 500, from an account that had worked forty minutes earlier. It was an outage.
