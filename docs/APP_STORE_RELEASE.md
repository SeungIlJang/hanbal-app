# 모두의 한방 — first iOS App Store candidate

## Isolation and source

- Requested hanbal-app cloned at main `fd14f68`; original Android app is com.moduseries.hanbal / version 2.0(6), untouched. Isolated worktree hanbal-app-ios-store, branch release/ios-appstore-20261030. No repository AGENTS found.
- `www/game.html` exactly matches live https://seungiljang.github.io/games/hanbal.html SHA-256 `2532a33c586f02b8e3a22c1d438bb51f618066ea735b51d0a25920b44eb82a53`. Frozen original and provenance under ios-web/source. Never run Android copyweb/sync in this candidate.
- First iOS candidate assumes ad-free and device-local records, disclosed to owner with an optional preference question; no affirmative preference reply received yet. Android/web live services unchanged.
- Reviewed build transform removes Firebase/public leaderboard and AdMob/OTA code, retains real timing/shot/combo/weapons/earned-gold upgrades and bounded revive/double bonus mechanics. All 14 PNG sprites bundled locally, no CDN fallback. Developer tool gate/cheats removed from release while original gameplay flags stay false/default. Native visible version 1.0. Font Noto Sans KR/OFL reused unmodified and bundled for iOS Korean rendering.
- Native Capacitor 8.5.1 project under native-ios; root Android Capacitor6/AdMob dependencies untouched. App-only shared App scheme and HanbalStoreQA/3 UI test methods prepared. Native simulator build was started separately with CODE_SIGNING_ALLOWED=NO/CODE_SIGNING_REQUIRED=NO; functional results still pending, no native gesture/physical/archive/upload success claimed. Browser preview only renders current initial menu.
- Existing opaque 1024×1024 icon reused. Portrait full-screen iPhone+iPad, iOS15+; Korean locale, no tracking/data collection manifest, nonexempt encryption false. Default Capacitor splash image removed in favor of existing game background color, not a new logo design.

## Apple records and submission materials

- Explicit bundle identifier Hanbal iOS / com.moduseries.hanbal registered. Actual App Store Create accepted **모두의 한방**, app ID **6828740250**, SKU hanbal-ios-20261030, Korean/iOS1.0. Browser tab6467480890B68CF726C3AC955E36F72E. No duplicate record creation.
- Description/promo/keywords/support/copyright and existing private owner review contact fields typed through real input events, no-login selected, Save completed. Version reentry confirmed support URL, all contact field lengths, notes205 and loginRequired=false. Private drafts in ignored release/hanbal-ios-appstore-20261030 mode0600; contact values never in source/public pages.
- Subtitle and Games / Action / Casual, third-party font rights entered/saved; age questionnaire calculated13+ from frequent fantasy combat/weapons, no age override. App-info reentry confirmed subtitle, Games/Action/Casual, content rights and13+.
- No-data privacy questionnaire published and actual published-state text observed; policy URL saved.
- Public policy/support URLs https://seungiljang.github.io/privacy/hanbal-ios.html and https://seungiljang.github.io/privacy/hanbal-support.html returned200 after privacy repo commit cc64b0d18fe3a80d30bb862a48bd10169fbb3bcb, Pages41015079433success. Other Android/public policies preserved.
- Free current Korea price ₩0.00 and exact Korea availability (1 available /174 unavailable) confirmed after navigation. Untested Mac/Vision defaults initially reverted during price setup; re-disabled and saved separately, then navigated away/back and confirmed both false. Final required iPhone/iPad screenshots, build 1.0(1), and review submission are recorded in the completion section below.

## Native/signing blocker

Earlier dedicated signing setup proved locked temporary-key signing, API authentication and same-archive manual export but Xcode still logged legacy missing-Xcode-Username warnings. Existing signing guards remain. Per ios-app-readiness/references/isolated-signing.md step14, stop further Xcode/provisioning retries after that credential-load error and compare actual Accounts UI at a normal owner unlock; zero legacy entries alone do not prove logout. Owner was asked once to unlock for this app's native checks, while independent store preparation continued. Do not delete/re-add accounts or import old preferences. The guard applies to further provisioning/signing retries after the credential-load error; independent unsigned simulator builds do not request Apple identity provisioning and are proceeding without weakening the signing guards. The owner unlock request remains for actual Accounts UI comparison and distribution signing, not every background task.

## Other apps

Gallog Return 6828649970 remains 1.0(1) submitted/waiting review; do not replace/re-upload its build for connectivity testing. Season Masil and public toilet retain their prior paused gates.

## Prepared distribution profile

Developer API readback found bundle record FAPZ23MJM8. Created only `OpenClaw Hanbal AppStore 20261030` through existing portal UI with dedicated Distribution certificate DBPV4F774Y (no API privilege elevation). Profile W4J782U6FL / UUID c9f56c82-bc4a-4355-9883-596eb45994ce, expires2027-10-30, exact team/app/new certificate and App Store entitlements verified through API/CMS. Saved outside Git in ~/.config/openclaw-ios-signing/apps/hanbal; installed only the new unique UUID profile and prepared ignored manual export/upload options. The final archive/export/upload outcome is recorded below.

Next after owner unlock: inspect actual Xcode Accounts UI without changing/removing accounts; build/test HanbalStoreQA unsigned on iPhone17Pro026FA5D5-8D19-422B-8F6F-0B3C6254E6E5 and iPad13M5FAC58690-BC5B-45A6-97CB-E70F33BA0BDF using fixed DEVELOPER_DIR and owned result paths. Require nonzero intended3 tests per family and frame/visual inspection of native captures. Capture failures honestly and correct selectors only if actually proven test issues. Then app-only manual archive using dedicated identity/profile while unlocked, strict export proof, needed API upload (no duplicate build), Apple processing/build connection/server AddtoReview verification and final review readback. Do not accept an old game's QA as Hanbal's proof.

## Unsigned native QA checkpoint

Initial test attempt failed before execution because the new UI-test target omitted PRODUCT_NAME; xcresult summary confirms0 tests, not a functional failure or pass. Added $(TARGET_NAME) to the QA target only and restarted in a new result bundle /tmp/hanbal-ios-iphone-r1-oct30.xcresult with unsigned build flags. Native build completed, simulator booted; functional test result pending. No legacy credential warning found in this unsigned build checkpoint. Retain initial /tmp/hanbal-ios-iphone-oct30.xcresult/log/summary.

## 2026-10-31 resumed acceptance

Recovered the interrupted iPhone r2 result rather than rerunning blindly: `/tmp/hanbal-ios-iphone-r2-oct30.xcresult` has exactly 3 executed /3 passed /0 failed. Native input, actual shooting/results, bonus consumed across revive, nickname Pilot01 persisted across terminate/relaunch, title/tutorial frames passed. Earlier zero-test setup failure and r1 2/3 are retained. r1 nickname confirmation was `Ok`, not `OK`; r2 selector includes the observed spelling.

Visual inspection of all three r2 PNGs confirmed Korean button text repaired by explicitly applying the bundled font to form controls, but emoji HUD/menu decorations still rendered as missing glyphs. Those captures are rejected for Store use. The iOS transform now replaces only these decorations with bundled-font geometric symbols while preserving semantic labels and game mechanics; original Android/web sources remain unchanged. New iPad native run `/tmp/hanbal-ios-ipad-oct31.xcresult` is in progress; updated iPhone recapture/acceptance remains pending. No replacement test pass inferred from the old run.

Current authentication check: verified current UID501 on-console screen is locked. Hanbal ASC tab redirects to login with authResult=FAILED. Existing API credentials independently authenticate GET app6828740250; app/bundle match and version1.0 PREPARE_FOR_SUBMISSION, no uploaded builds. Owner has been informed that normal Mac unlock + ASC login are needed; do not remove/re-add accounts. Actual Accounts UI comparison still precedes further signing retries per isolated-signing reference.

### Native results recovered/completed

- iPad Pro13 M5 iOS26.3.1: `/tmp/hanbal-ios-ipad-oct31.xcresult` actual3/3 passed, summary retained under ignored release. All3 PNGs inspected. Title/gameplay are accepted at2064×2752 opaque, copied to release/screenshots/ipad; results PNG rejected because two decorative characters still lacked glyphs. Removed those two decorations (no gameplay or layout change).
- iPhone17Pro final source `/tmp/hanbal-ios-iphone-final-oct31.xcresult` actual3/3 passed, no skipped/failed tests. Final title and result PNGs visually inspected: Korean text and replacement symbols render, no tofu in reviewed result controls. Optional medium-device title/gameplay retained separately; primary required large-display captures are in progress on17ProMax.
- Interrupted intermediate phone run `/tmp/hanbal-ios-iphone-oct31.xcresult` intentionally cancelled before tests because result-screen visual QA required the final decoration fix. No pass claimed; log retained.
- Apple screenshot specs checked live2026-10-31: medium Dynamic Island1206×2622 is optional, large Dynamic Island accepts1320×2868 (among other specified sizes); required large FaceID images may be omitted if large DynamicIsland images are supplied. Capture on actual large simulator rather than resize a medium screenshot.
- Existing app-only App scheme verified via xcodebuild-list. Icon remains1024×1024/no alpha. Policy/support liveURLs return200. API readback confirms stored Korean description471chars/keywords35/supportURL present, screenshotSets empty and builds empty. No signing/export/upload performed this turn.

### Large-phone hardware-mask review

The first17ProMax two-test run passed functional assertions, but a separate simctl full-screen capture revealed the score partly beneath Dynamic Island. Its gameplay image is rejected despite the passing test. Existing safeTop was cached only at initial resize, before WKWebView's CSS safe-area value may settle. The iOS transform now refreshes the actual CSS inset before each HUD draw (no device-model/hardcoded pixel override), and gameplay evidence now also attaches XCUIScreen.main screenshots for system-screen review. Retest `/tmp/hanbal-ios-iphone-max-safearea-oct31.xcresult` is in progress; safe-area repair is not yet claimed verified. Community Safe Area8.0.1 was briefly inspected; its maintained README says this version patches Android Chromium while iOS uses native CSS env, so it was not installed as an unrelated fix.

### Large-phone safe-area fix verified

Final17ProMax safe-area result actual2/2 passed. Exported gameplay/app and XCUIScreen evidence both show score and health/gold HUD below the top obstruction zone; first stale-inset screenshot rejected. Observed corrected score glyph lies below the earlier full-screen Dynamic Island bounds, not underneath it. Final large screenshots1320×2868/no alpha/title and gameplay were visually reviewed and retained in screenshots/iphone-large, with test summary. This is simulator-rendering evidence, not physical iPhone gesture acceptance. Refreshing iPad title/gameplay captures from the identical final safe-area source now in progress; no further gameplay source changes planned.

## App Store submission completed — 2026-11-02

- Final iPad run `/tmp/hanbal-ios-ipad-final-nov2.xcresult` executed 3/3 tests with 0 failures. Final required captures are opaque 1206×2622 Dynamic Island medium iPhone images and opaque 2064×2752 13-inch iPad images; two title/gameplay images per family were visually reviewed.
- App-only archive `release/hanbal-ios-appstore-20261030/Hanbal-1.0-1.xcarchive` produced version 1.0 build 1 for `com.moduseries.hanbal`. Manual App Store export passed strict certificate/profile/entitlement verification. `export-1.0-1/App.ipa` is 8,187,956 bytes, SHA-256 `142468647741696a219f3b6e95d71fe326597875b9fc17b64f8f681907889dfa`; proof is in `export-proof.json`.
- Apple upload succeeded and live build processing returned `VALID` for build ID `5f7150a1-aa11-494a-8afb-32363225f540`. Build 1.0(1) was connected to App Store version 1.0 and saved.
- Required screenshot sets were uploaded to Korean localization and all four assets reached `COMPLETE`: `APP_IPHONE_61` (1206×2622) and `APP_IPAD_PRO_3GEN_129` (2064×2752). Optional 1320×2868 large Dynamic Island captures remain retained as QA evidence but were not required by server validation.
- App Store Connect accepted the version into the review submission, then accepted final **Submit for Review**. UI readback is **심사 대기 중** and live review-submission API readback is `WAITING_FOR_REVIEW`, submission ID `3e2c1a3e-6241-40b2-be15-92d41bbbe8c5`, submitted `2026-11-02T05:39:58.493Z`. This confirms review submission, not Apple approval or public App Store release.

## 2026-12-06 ads added; version 1.1 (2) archived, not uploaded

Owner asked for ads on the released iOS app and a resubmission. Store build 1.0 (1) is live (배포 준비됨) and still ad-free; nothing below has been uploaded or submitted.

- AdMob iOS app `ca-app-pub-9017259597860535~5099513814` (created today, no store linked yet). Units: banner `/2192093534`, interstitial `/2331035198`, rewarded `/1017953522`.
- `native-ios`: `@capacitor-community/admob` 8.5.1 (exact), listed in `includePlugins`; `Info.plist` gained `GADApplicationIdentifier`, `NSUserTrackingUsageDescription` and Google's 50 `SKAdNetworkItems`; `PrivacyInfo.xcprivacy` copied from Gallog 1.1 (3) (tracking, ad SDK data, required-reason APIs). Version 1.1, build 2.
- `scripts/build-ios-web.mjs` keeps the upstream ad code instead of stripping it, swaps in the iOS units, asks for ATT before initializing, sets the banner margin to 0, adds a 60 s minimum gap between interstitials (upstream shows one every third run), and pads `#start`/`#over` so the banner does not cover the support/privacy links. `HANBAL_IOS_TEST_ADS=1` builds with Google's test units only; the store bundle must be built without it. Leaderboard, OTA and developer tools are still removed.
- Simulator check (iPhone 14, test units): ATT prompt, banner on title and game-over screens and hidden in play, rewarded video and revive after "리워드 지급됨" passed. Interstitial not exercised. No physical-device run.
- `HanbalStoreUITests` still expects the ad-free labels (`부활하기`, `점수 2배 받기`) and asserts there is no `광고 보고` button; it was not updated or rerun.
- Release archive `release/hanbal-ios-appstore-20261206/Hanbal-1.1-2.xcarchive` (team QNURT5NDS4) succeeded with real units and `AD_USE_TEST=false`; a copy is in `~/Library/Developer/Xcode/Archives/2026-12-06/` for Organizer. `xcodebuild -exportArchive` with the API key failed: `Cloud signing permission error` / no "iOS Distribution" certificate (the key has the Developer role, and the dedicated distribution identity sits in the locked automation keychain, which was not unlocked).
- Still to do before review: upload the build, create App Store version 1.1, remove the "광고 … 없습니다" sentence from the description and the "no advertising SDK" statement from the review notes, replace the "no data collected" App Privacy answers, update https://seungiljang.github.io/privacy/hanbal-ios.html, link the App Store listing in AdMob.

## 2026-12-06 version 1.1 (2) uploaded and submitted

- Build 2 uploaded through Xcode Organizer (warnings only: iOS 26.2 SDK, missing dSYMs for the two Google frameworks). App Store version 1.1 created; description, What's New and review notes now disclose AdMob ads; App Privacy replaced with the Gallog 1.1 answers (coarse location, device ID, product interaction, advertising data: third-party advertising + analytics, linked, tracking; crash, performance, other diagnostics: analytics, not linked). Privacy/support pages updated in the privacy repo (b5eef25).
- Submitted 09:02; came back as **잘못된 바이너리 (Invalid Binary)** with no message.

## 2026-12-08 Invalid Binary fixed; 1.1 (3) resubmitted

- Cause (same as Gallog 1.1, see that repo's notes): app `PrivacyInfo.xcprivacy` had `NSPrivacyTracking = true` with an empty `NSPrivacyTrackingDomains`.
- 1.1 (3): `NSPrivacyTracking` set to false, as in Google's own SDK manifest; nothing else changed. Archive `release/hanbal-ios-appstore-20261208/Hanbal-1.1-3.xcarchive`, uploaded through Organizer.
- Build 3 selected for 1.1, review notes header updated, resubmitted 01:30. Readback: **1.1 (3) 심사 대기 중**. Not yet approved.

## 2026-12-09 Age rating "Advertising" set to Yes; 1.1 (3) resubmitted

- Rejection (automated, guideline 2.3.6): the build contains advertising but the Age Rating "Advertising" descriptor was "No".
- Fix (App Store Connect → App Information → Age Rating → Edit): Advertising = Yes. The newly added questions "Location sharing" and "Dating and relationships" were unanswered and set to No. Calculated rating unchanged (13+).
- No new build. On the version page, "Update review" moved the item to "Ready for review", then "Resubmit to App Review" on submission 06c91ff2-037c-4a03-a679-f3746bde7279 → "Waiting for Review".
- Any other app that adds ads needs the same Age Rating answer before submission.

## 2026-12-09 Guideline 2.1 (ATT prompt not found); 1.1 (4) uploaded

- Rejection (human review, iPhone 17 Pro Max / iPad Air 11-inch M3, iOS/iPadOS 27.2.1): the reviewer could not find the App Tracking Transparency prompt. Apple asks for a physical-device screen recording (fresh install → prompt → following flow) in the reply and in the review notes.
- Not reproduced on the simulator (iPhone 17 Pro, iOS 26.3): build 3 code showed the prompt on a fresh install. Likely cause (unconfirmed): the request ran at page load, before the app was active, so iOS returned "notDetermined" without showing the prompt.
- Change (`scripts/build-ios-web.mjs`): wait until the page is visible, wait 1 s, request, and ask again (up to 8 times) while the status is still "notDetermined". AdMob initializes only after an answer.
- Build 4 archived (`release/hanbal-ios-appstore-20261209/Hanbal-1.1-4.xcarchive`), uploaded by hand from Xcode Organizer, "Ready to Submit" in TestFlight.
- Prompt confirmed on a physical iPhone 14 (development install of the build 4 code, Google test ads) and screen-recorded.

## 2026-12-10 1.1 (4) resubmitted

- Version 1.1 build switched 3 → 4. Reply sent in the submission's App Review messages (2026-12-09 21:01) with the recording `ScreenRecording_12-09-2026 20-20-45_1.mp4` attached.
- Review notes updated: header now says build 4, and the tracking section describes the timing fix and points to the recording in the messages. The recording itself is not attached to the review notes.
- "Update review" → "Resubmit to App Review" on submission 06c91ff2-037c-4a03-a679-f3746bde7279 → "Waiting for Review".
