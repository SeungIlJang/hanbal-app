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
- Free current Korea price ₩0.00 and exact Korea availability (1 available /174 unavailable) confirmed after navigation. Untested Mac/Vision defaults initially reverted during price setup; re-disabled and saved separately, then navigated away/back and confirmed both false. No screenshots uploaded yet because native family-specific capture/visual QA remain. No build uploaded or final review submitted.

## Native/signing blocker

Earlier dedicated signing setup proved locked temporary-key signing, API authentication and same-archive manual export but Xcode still logged legacy missing-Xcode-Username warnings. Existing signing guards remain. Per ios-app-readiness/references/isolated-signing.md step14, stop further Xcode/provisioning retries after that credential-load error and compare actual Accounts UI at a normal owner unlock; zero legacy entries alone do not prove logout. Owner was asked once to unlock for this app's native checks, while independent store preparation continued. Do not delete/re-add accounts or import old preferences. The guard applies to further provisioning/signing retries after the credential-load error; independent unsigned simulator builds do not request Apple identity provisioning and are proceeding without weakening the signing guards. The owner unlock request remains for actual Accounts UI comparison and distribution signing, not every background task.

## Other apps

Gallog Return 6828649970 remains 1.0(1) submitted/waiting review; do not replace/re-upload its build for connectivity testing. Season Masil and public toilet retain their prior paused gates.

## Prepared distribution profile

Developer API readback found bundle record FAPZ23MJM8. Created only `OpenClaw Hanbal AppStore 20261030` through existing portal UI with dedicated Distribution certificate DBPV4F774Y (no API privilege elevation). Profile W4J782U6FL / UUID c9f56c82-bc4a-4355-9883-596eb45994ce, expires2027-10-30, exact team/app/new certificate and App Store entitlements verified through API/CMS. Saved outside Git in ~/.config/openclaw-ios-signing/apps/hanbal; installed only the new unique UUID profile and prepared ignored manual export/upload options. No archive/export/upload executed for Hanbal.

Next after owner unlock: inspect actual Xcode Accounts UI without changing/removing accounts; build/test HanbalStoreQA unsigned on iPhone17Pro026FA5D5-8D19-422B-8F6F-0B3C6254E6E5 and iPad13M5FAC58690-BC5B-45A6-97CB-E70F33BA0BDF using fixed DEVELOPER_DIR and owned result paths. Require nonzero intended3 tests per family and frame/visual inspection of native captures. Capture failures honestly and correct selectors only if actually proven test issues. Then app-only manual archive using dedicated identity/profile while unlocked, strict export proof, needed API upload (no duplicate build), Apple processing/build connection/server AddtoReview verification and final review readback. Do not accept an old game's QA as Hanbal's proof.

## Unsigned native QA checkpoint

Initial test attempt failed before execution because the new UI-test target omitted PRODUCT_NAME; xcresult summary confirms0 tests, not a functional failure or pass. Added $(TARGET_NAME) to the QA target only and restarted in a new result bundle /tmp/hanbal-ios-iphone-r1-oct30.xcresult with unsigned build flags. Native build completed, simulator booted; functional test result pending. No legacy credential warning found in this unsigned build checkpoint. Retain initial /tmp/hanbal-ios-iphone-oct30.xcresult/log/summary.
