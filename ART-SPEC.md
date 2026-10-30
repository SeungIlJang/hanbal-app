# 모두의 한방 — 에셋 사양서 & 통합 설계

> [ART-DIRECTION.md](ART-DIRECTION.md)의 다음 단계 문서.
> ART-DIRECTION이 **무엇을 그릴지**를 정했다면, 이 문서는 **어떤 규격으로 받아서 어디에 넣고 어떻게 동작시킬지**를 정한다.
> 모든 수치는 추정이 아니라 **현재 저장소를 직접 측정**해서 적었다. 측정 출처는 각 표에 명시한다.
> 작성 시점: 2026-10-30 / 기준 커밋: `ef8d062` (hanbal-app), `games@main`

---

## 0. 측정된 현재 상태

문서를 쓰기 전에 실제로 확인한 사실들. 이후 모든 판단의 근거다.

| 항목 | 측정값 | 확인 방법 |
|---|---|---|
| `games/hanbal.html` 크기 | **50,007 B** (48.8KB) | `ls -la` |
| GitHub Pages 배포본 크기 | **50,007 B** (로컬과 일치) | `curl -I https://seungiljang.github.io/games/hanbal.html` |
| Pages 응답 헤더 | `Access-Control-Allow-Origin: *`, `Cache-Control: max-age=600`, `ETag` 있음, 엣지 `koreacentral` | 위 curl |
| OTA fetch 타임아웃 | **5,000ms** | `www/index.html:23` |
| OTA fetch 캐시 정책 | `cache:'no-store'` + `?t=Date.now()` → **매 실행 전체 재다운로드** | `www/index.html:25` |
| 오프라인 캐시 | `localStorage['ota_hanbal']`에 HTML 전문 저장 | `www/index.html:27` |
| 캔버스 DPR 상한 | **2** (`Math.min(devicePixelRatio||1, 2)`) | `hanbal.html:155` |
| 게임 내 이미지 사용 | **0개** (전부 Canvas 2D 도형) | `grep "new Image\|<img"` → 없음 |
| `getImageData`/`toDataURL` | **사용 안 함** → 캔버스 오염(taint) 무관 | `grep` → 없음 |
| `assets/icon-only.png` | 1024×1024, 388,759 B, **colorType=2 (RGB, 알파 채널 없음)** | PNG IHDR 직접 파싱 |
| `assets/icon-foreground.png` | 1024×1024, 388,759 B, colorType=2 — **icon-only와 완전 동일 파일** | md5 `1edc436a…` 양쪽 일치 |
| 앱 버전 | `versionCode 5` / `versionName "1.4"` | `android/app/build.gradle:14` |
| Java 네임스페이스 | **`com.moduseries.shapesurvivor`** (applicationId는 `...hanbal`) | `build.gradle:8`, `MainActivity.java` |
| 스플래시 이미지 | **Capacitor 기본 스플래시** (흰 배경 + 파란 X 로고) | `drawable-port-xxxhdpi/splash.png` 육안 확인 |
| `node_modules` | **없음** — 작업 전 `npm install` 필요 | `ls` |

### 0.1 ART-DIRECTION.md에서 정정해야 할 3가지

측정 결과 ART-DIRECTION의 통합 체크리스트에 사실과 다른 항목이 있었다.

| ART-DIRECTION 기술 | 실제 | 영향 |
|---|---|---|
| "`npx cap sync android` → `mipmap-*` 전 해상도 재생성 확인" | **`cap sync`는 런처 아이콘을 절대 건드리지 않는다.** `www/` → `android/.../assets/public/` 복사와 플러그인 갱신만 한다. 아이콘 생성은 별개 도구 `@capacitor/assets` | 이 순서대로 하면 **아이콘이 안 바뀐다.** §1.3·§4 참조 |
| "`ic_launcher_background.xml` 단색 `#0a0c16` 확인" | 적응형 아이콘이 참조하는 배경은 **`@mipmap/ic_launcher_background` (PNG 래스터)**다. `drawable/ic_launcher_background.xml`(안드로이드 스튜디오 기본 청록 벡터)과 `values/ic_launcher_background.xml`(`#FFFFFF`)은 **둘 다 현재 미사용** | XML만 고쳐봐야 화면에 반영 안 됨. 배경도 PNG로 넣어야 함 |
| 인게임 스프라이트: "① 별도 호스팅 + 404 폴백, 또는 ② base64 인라인 중 선택" | **세 번째 길이 있고 그게 최선이다.** `document.write`는 문서 URL을 바꾸지 않으므로 상대경로가 앱 번들로 해석된다 | §3 전체 |

### 0.2 현재 아이콘 육안 확인 결과

`assets/icon-only.png`를 직접 열어 확인했다. 파란 삼각형 우주선이 위로 빔을 쏘고, 민트 사각형·분홍 원이 떠 있는 **짙은 남색 풀블리드** 이미지다. Shape Survivor 그림이 맞다.

이게 `icon-foreground.png`로도 그대로 쓰이고 있어서 적응형 아이콘에 **세 가지 결함**이 동시에 있다.

1. **전경에 알파 채널이 아예 없다.** PNG IHDR의 `colorType = 2`(RGB) — 투명할 수가 없는 파일이다. 전경 레이어가 캔버스를 불투명하게 꽉 채우므로 **배경 레이어는 영원히 보이지 않는다.**
2. **적응형 아이콘의 시차(parallax) 연출이 죽는다.** 런처가 전경/배경을 어긋나게 움직여도 보이는 건 전경뿐이다.
3. **피사체가 안전영역 밖이다.** 우주선이 캔버스 아래쪽으로 치우쳐 있고 빔이 위쪽 끝까지 닿는다. 원형 마스크 기기에서 빔이 잘린다.

→ 전경은 **반드시 별도 파일**로, **투명 배경**에, **안전영역 안에** 들어가야 한다. §1.2·§4 참조.

---

## 1. 에셋 매니페스트

### 1.1 P0 — 소스 에셋 (Codex 생성 → `D:/AI/workspace/game/images/`에 영문명 저장)

Codex가 만들어 넘겨야 하는 **원본(master)** 파일 목록이다. 여기서 각 배치 경로로 복사·리사이즈된다.

| # | 파일명 | 픽셀 | 포맷 | 투명 | 쓰는 곳 | ART-DIRECTION |
|---|---|---|---|---|---|---|
| 1 | `hanbal_icon_1024.png` | 1024×1024 | PNG-24 | **불투명** (풀블리드) | 레거시 런처 아이콘·Play 스토어 아이콘·PWA 아이콘의 소스 | P0-1 |
| 2 | `hanbal_icon_foreground_1024.png` | 1024×1024 | PNG-32 | **투명 필수** | 적응형 아이콘 전경 레이어 | P0-2 |
| 3 | `hanbal_icon_background_1024.png` | 1024×1024 | PNG-24 | **불투명** | 적응형 아이콘 배경 레이어 — **ART-DIRECTION에 없던 추가 항목**, §1.2 참조 | (신규) |
| 4 | `hanbal_feature_1024x500.png` | 1024×500 | PNG-24 | **투명 금지** | Play 피처 그래픽 | P0-3 |
| 5 | `hanbal_splash_2732.png` | 2732×2732 | PNG-24 | 불투명 | 앱 스플래시 — **추가 항목**, 현재 Capacitor 기본 흰 화면 | (신규) |

**#3이 왜 필요한가.** `@capacitor/assets`는 `assets/icon-background.png`가 있으면 그걸 쓰고, 없으면 동작이 달라진다(현재 저장소엔 이 파일이 없는데 `mipmap-*/ic_launcher_background.png`는 생성돼 있다 — 과거 어느 시점의 생성 결과가 남은 것). 결과를 재현 가능하게 만들려면 명시적으로 넣는 게 맞다. 내용은 단색 `#0a0c16` 1024×1024면 충분하고, 원한다면 ART-DIRECTION의 배경 격자(미세한 사각 그리드 + 먼지 입자)를 아주 약하게 깔아도 된다. **단, 마스크가 가장자리를 자르므로 가장자리에 의미 있는 요소를 두면 안 된다.**

**#5가 왜 필요한가.** `drawable-port-xxxhdpi/splash.png`를 열어보니 **흰 배경에 Capacitor 기본 로고**다. 게임이 `#0a0c16` 암전 배경인데 실행할 때마다 흰 화면이 번쩍인다. Shape Survivor 잔재는 아니지만 "남의 그림이 서비스 중"이라는 같은 범주의 문제라 여기 포함한다. 최소한 단색 `#0a0c16` + 중앙 로고로 교체해야 한다.

### 1.2 안드로이드 런처 아이콘 — 밀도별 실제 픽셀

아래 표의 "현재" 열은 `android/app/src/main/res`의 PNG 헤더를 직접 파싱해 얻은 **실측값**이다. 즉 이 치수대로 이미 들어가 있고, 교체본도 **같은 치수**여야 한다.

#### 레거시 아이콘 (48dp 기준) — `ic_launcher.png`, `ic_launcher_round.png`

| 밀도 | 배율 | 픽셀 | 현재 파일 존재 | 소스 |
|---|---|---|---|---|
| `mipmap-ldpi` | 0.75× | **36×36** | ✅ 36×36 | `hanbal_icon_1024.png` |
| `mipmap-mdpi` | 1.0× | **48×48** | ✅ 48×48 | 〃 |
| `mipmap-hdpi` | 1.5× | **72×72** | ✅ 72×72 | 〃 |
| `mipmap-xhdpi` | 2.0× | **96×96** | ✅ 96×96 | 〃 |
| `mipmap-xxhdpi` | 3.0× | **144×144** | ✅ 144×144 | 〃 |
| `mipmap-xxxhdpi` | 4.0× | **192×192** | ✅ 192×192 | 〃 |

`ic_launcher_round.png`는 현재 `ic_launcher.png`와 바이트 수가 동일 — 같은 이미지다. 정상이다(Android 7.1 원형 아이콘용, 풀블리드 소스에서 같이 뽑힘).

#### 적응형 아이콘 레이어 (108dp 기준) — `ic_launcher_foreground.png`, `ic_launcher_background.png`

| 밀도 | 배율 | 픽셀 | 현재 파일 존재 | 소스 |
|---|---|---|---|---|
| `mipmap-ldpi` | 0.75× | **81×81** | ✅ 81×81 | fg: `hanbal_icon_foreground_1024.png` / bg: `hanbal_icon_background_1024.png` |
| `mipmap-mdpi` | 1.0× | **108×108** | ✅ 108×108 | 〃 |
| `mipmap-hdpi` | 1.5× | **162×162** | ✅ 162×162 | 〃 |
| `mipmap-xhdpi` | 2.0× | **216×216** | ✅ 216×216 | 〃 |
| `mipmap-xxhdpi` | 3.0× | **324×324** | ✅ 324×324 | 〃 |
| `mipmap-xxxhdpi` | 4.0× | **432×432** | ✅ 432×432 | 〃 |

#### 적응형 아이콘 안전영역 — 숫자로

ART-DIRECTION의 프롬프트에 "central 66%"라고 썼는데, 정확히는 **두 개의 기준**이 있다.

| 영역 | dp | 1024px 환산 | 비율 | 의미 |
|---|---|---|---|---|
| 전체 캔버스 | 108×108dp | 1024px | 100% | 레이어 이미지 전체 |
| 마스크 뷰포트 | 72×72dp | 683px | 66.7% | 마스크가 **최대한** 보여주는 영역. 바깥 18dp씩은 시차 연출·마스크 여유분으로 **항상 잘린다** |
| **보장 안전원** | **지름 66dp** | **626px** | **61.1%** | 어떤 마스크(원·스쿼클·물방울)에서도 **반드시 보이는** 원 |

→ **피사체는 지름 626px(61%) 원 안에 넣는다.** 글로우·파티클처럼 잘려도 되는 요소만 683px(66.7%) 바깥까지 번지게 한다. ART-DIRECTION의 프롬프트는 "central 66%"라 적혀 있으니, 생성 후 **중앙 61% 원 안에 핵심 형상이 다 들어왔는지 눈으로 검수**해야 한다.

#### 참조 XML (현재 상태, 교체 불필요)

```xml
<!-- mipmap-anydpi-v26/ic_launcher.xml · ic_launcher_round.xml -->
<adaptive-icon>
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
```

배경이 `@color`나 `@drawable`이 아니라 **`@mipmap` PNG**를 가리킨다. 따라서:
- `drawable/ic_launcher_background.xml` (청록 벡터) — **미사용**, 삭제해도 무방
- `drawable-v24/ic_launcher_foreground.xml` (안드로이드 드로이드 벡터) — **미사용**, 삭제해도 무방
- `values/ic_launcher_background.xml` (`#FFFFFF`) — **미사용**

단색 배경으로 가고 싶으면 XML을 `<background android:drawable="@color/ic_launcher_background" />`로 바꾸고 `values/ic_launcher_background.xml`을 `#0a0c16`으로 고치는 방법도 있다. 하지만 `@capacitor/assets`를 다시 돌리면 **XML이 덮어써지므로** PNG 배경 방식을 유지하는 쪽이 운영상 안전하다.

### 1.3 `npx cap sync android`가 하는 일 / 안 하는 일

이게 가장 많이 틀리는 지점이다. 명확히 가른다.

| 작업 | `npx cap sync android` | `npx @capacitor/assets generate` | 수동 |
|---|---|---|---|
| `www/` → `android/app/src/main/assets/public/` 복사 | ✅ **자동** | ❌ | |
| `android/.../assets/capacitor.config.json` 생성 | ✅ 자동 | ❌ | |
| `android/.../assets/capacitor.plugins.json` 생성 | ✅ 자동 | ❌ | |
| 네이티브 플러그인 의존성 갱신 (`capacitor.build.gradle` 등) | ✅ 자동 | ❌ | |
| **`mipmap-*/ic_launcher*.png` 12종 생성** | ❌ **안 함** | ✅ 자동 | |
| **`mipmap-anydpi-v26/*.xml` 작성** | ❌ 안 함 | ✅ 자동 | |
| **`drawable*/splash.png` 생성** | ❌ 안 함 | ✅ 자동 | |
| `games/hanbal.html` → `www/game.html` | ❌ 안 함 | ❌ | ✅ `npm run copyweb` |
| **인게임 스프라이트 → `www/assets/`** | ❌ 안 함 | ❌ | ✅ **스크립트 추가 필요** (§4-C) |
| Play 스토어 아이콘·피처 그래픽 업로드 | ❌ | ❌ | ✅ Play Console |
| `versionCode` 증가 | ❌ | ❌ | ✅ `build.gradle` 직접 수정 |

**`@capacitor/assets`는 `package.json` 의존성에 없다.** `npx @capacitor/assets generate --android`로 그때그때 받아 쓰는 방식이고, 읽는 소스 경로는 다음과 같이 고정돼 있다.

| 도구가 읽는 경로 | 요구 규격 | 현재 |
|---|---|---|
| `assets/icon-only.png` | 1024×1024 이상, 정사각 | ✅ 1024×1024 (내용이 틀림) |
| `assets/icon-foreground.png` | 1024×1024, **투명** | ⚠️ icon-only와 동일 파일 (불투명) |
| `assets/icon-background.png` | 1024×1024 | ❌ **없음** |
| `assets/splash.png` | 2732×2732 | ❌ 없음 |
| `assets/splash-dark.png` | 2732×2732 | ❌ 없음 (선택) |

→ P0 통합 작업은 **`assets/` 5개 파일을 채우고 `@capacitor/assets`를 1회 실행**하는 것으로 끝난다. `cap sync`는 그 다음 웹 자산 복사용으로만 쓴다.

> ### ⚠️ `@capacitor/assets`의 적응형 아이콘 출력이 Android 규격과 다르다 (2026-10-30 실측)
>
> 현재 버전은 적응형 레이어를 **레거시 크기(36~192px)**로 뽑고 XML에 `<inset android:inset="16.7%"/>`를
> 걸어 108dp 안에 끼워넣는다. §1.2 표의 81/108/162/216/324/432와 다르다.
>
> | | Android 규격 (§1.2) | 도구 출력 |
> |---|---|---|
> | 레이어 캔버스 | **108dp** → mdpi 108px, xxxhdpi 432px | 48px, 192px |
> | `anydpi-v26` XML | `<background android:drawable="@mipmap/…"/>` | `<inset … android:inset="16.7%"/>` |
>
> **문제 1 — 1.5배 확대되어 흐려진다.** inset 16.7%는 레이어를 중앙 66.6%(=72dp 마스크 영역)에
> 맞춰 넣으므로, mdpi 기준 48px 비트맵이 72px로 늘어난다. 전 밀도 동일.
>
> **문제 2 — 피사체가 두 번 줄어든다.** §1.2대로 안전영역(중앙 61%)을 지켜 만든 전경에 inset을
> 또 먹이면 58.9% × 66.6% = **39.2%**가 되어, 마스크 안에서 한참 작게 보인다.
>
> **대응**: `images/hanbal-v1/svg/fix-adaptive.js`가 12개 레이어를 규격 크기로 다시 뽑고 `inset`을
> 걷어낸다. **`generate --android`를 돌릴 때마다 뒤이어 실행해야 한다.**
>
> ```bash
> cd hanbal-app && npx @capacitor/assets generate --android
> cd ../.art-tools && node fix-adaptive.js
> ```

### 1.4 P1/P2 — 인게임 스프라이트 규격

ART-DIRECTION이 지정한 픽셀 크기는 **원본(master) 기준으로는 타당하지만 출고(ship) 크기로는 과하다.** 게임 코드에서 실제 표시 크기를 뽑아 비교했다.

| 에셋 | 표시 크기 근거 (코드) | CSS px 최대 | DPR 2 환산 | ART-DIRECTION | **권고 출고** | 배수 차이 |
|---|---|---|---|---|---|---|
| 구조물 코어 ×3 | `sr=Math.max(18, 30-kills*0.22)` → 반지름 18~30<br>**슬롯은 `r: sr*1.7`**, 단 `SLOT_FROM=18`이고 18은 보스 웨이브라 **첫 등장은 처치 19** → 반지름 18~44 | 솔리드 60<br>**슬롯 88** | 120<br>**176** | 512×512 | **192×192** | 7× 과잉 |
| 일반 과녁 | `tr=Math.max(14, 26-kills*0.28)` (`:407`) → 반지름 14~26 | 지름 **52** | 104 | 512×512 | **128×128** | 16× |
| 보스 | `boss ? tr+12` (`:409`) → 반지름 26~38 | 지름 **76** | 152 | 512×512 | **192×192** | 7× |
| 총기 아이콘 ×4 | `.gunbtn .gi{font-size:22px}` (`:64`) | **22~26** | 52 | 256×256 | **64×64** | 16× |
| 강화 아이콘 ×5 | `.up .ui{font-size:21px;width:26px}` (`:76`) | **26** | 52 | 192×192 | **64×64** | 9× |
| HUD 목숨/골드 | `ctx.font='18px system-ui'` (`:728,731`) | 18 | 36 | — | 이모지 유지 권장 | — |

**DPR 상한이 2로 고정**(`hanbal.html:155`)이므로 그 이상 해상도는 어떤 기기에서도 쓰이지 않는다. 128px 스프라이트를 60px에 그리면 이미 2.1× 여유라 레티나에서도 선명하다.

→ **생성은 ART-DIRECTION의 큰 크기로 하고(마케팅·추후 확장 대비), 출고는 위 권고 크기로 다운스케일한다.** 이 차이가 §3의 용량 계산을 완전히 뒤바꾼다.

#### 출고 스프라이트 목록 (권고 크기 적용)

| 파일 | 픽셀 | 포맷 | 투명 | 대체하는 현재 렌더 |
|---|---|---|---|---|
| `core_deep.png` | **192×192** | PNG-32 | ✅ | `drawStructure()` 코어 원+톱니 — 솔리드·슬롯 공용 |
| `core_void.png` | **192×192** | PNG-32 | ✅ | 〃 (보랏빛 테마) |
| `core_lava.png` | **192×192** | PNG-32 | ✅ | 〃 (용암 테마) |
| `target.png` | 128×128 | PNG-32 | ✅ | `render()` 과녁 4겹 원 (`:657~661`) |
| `boss.png` | 192×192 | PNG-32 | ✅ | 〃 (금색) — **HP 핍은 스프라이트에 넣지 말 것**, `t.hp`로 동적 변함 (`:662`) |
| `gun_revolver.png` | 64×64 | PNG-32 | ✅ | `GUNS[0].icon` 🔫 |
| `gun_sniper.png` | 64×64 | PNG-32 | ✅ | `GUNS[1].icon` 🎯 |
| `gun_cannon.png` | 64×64 | PNG-32 | ✅ | `GUNS[2].icon` 💣 |
| `gun_railgun.png` | 64×64 | PNG-32 | ✅ | `GUNS[3].icon` ⚡ |
| `up_life.png` | 64×64 | PNG-32 | ✅ | `UPGRADES[0].icon` ❤️ |
| `up_graze.png` | 64×64 | PNG-32 | ✅ | `UPGRADES[1].icon` ✨ |
| `up_shield.png` | 64×64 | PNG-32 | ✅ | `UPGRADES[2].icon` 🛡️ |
| `up_gold.png` | 64×64 | PNG-32 | ✅ | `UPGRADES[3].icon` 🪙 |
| `up_combo.png` | 64×64 | PNG-32 | ✅ | `UPGRADES[4].icon` 🔥 |

배치 경로는 §3의 결론에 따라 **두 곳에 동일 상대경로로 미러링**한다.

| 위치 | 경로 | 용도 |
|---|---|---|
| 앱 번들 | `hanbal-app/www/assets/hanbal/<파일>` | 앱 실행 시 (오프라인 포함) |
| Pages | `games/assets/hanbal/<파일>` | 웹 플레이 + 앱의 원격 보조 경로 |

→ 게임 코드에서는 둘 다 `assets/hanbal/<파일>` 한 가지 상대경로로 참조된다. 이유는 §3.4.

#### 스프라이트로 바꾸면 안 되는 것 (중요)

| 요소 | 왜 벡터로 남겨야 하나 |
|---|---|
| **그레이즈 띠** | 폭이 `grazeW() = 16 + up('graze')*4` (`:202`)로 **영구강화에 따라 16~28px 변동**. `grazeGlow`로 투명도도 실시간 변함. 이 게임의 시그니처이자 **가장 동적인 요소** — 절대 스프라이트화 금지 |
| 조준선 | `grazeGlow`에 따라 색·굵기·대시 변경 (`:646~648`) |
| 총알·트레일 | `GUNS[].rMul`로 반지름, `fever`로 색 변경 (`:449`) |
| 발사대(캔버스 총) | `fever>0`일 때 금색 전환 (`:674~676`). P1-2의 총기 아이콘은 **DOM 선택 UI용**이지 캔버스 총이 아니다 |
| 보스 HP 핍 | `t.hp` 개수만큼 그려짐 (`:662`) |
| 파티클·충격파 링 | 전부 런타임 생성 |
| 배경 그라데이션·패럴랙스 점 | 처치 수에 따라 테마 보간 |

#### 상태별 색 변화 문제 (설계 결정 필요)

구조물 코어는 **총알을 막고 있을 때 색이 바뀐다.**

```js
const blocking = Math.abs(sy-aimY) < r+BULLET_R;          // hanbal.html:709
ctx.fillStyle = blocking ? '#ff5a3c' : '#ff8048';         // :712
ctx.shadowBlur = blocking ? 20 : 9;                        // :711
```

이건 "지금 쏘면 막힌다"를 알려주는 **핵심 가독성 신호**다. 스프라이트 한 장으로는 재현이 안 된다. 선택지:

| 안 | 방법 | 비용 | 평가 |
|---|---|---|---|
| i | 테마별로 normal/blocking 2장씩 → 스프라이트 6장 | 파일 2배 | 색만 다른 파일이 늘어 관리 부담 |
| ii | 스프라이트 1장 + blocking일 때 `ctx.globalCompositeOperation='lighter'`로 붉은 오버레이 | 코드 3줄 | **권고** |
| iii | `shadowColor`/`shadowBlur`만 유지하고 색 변화 포기 | 0 | 가독성 저하 — 비권장 |

→ **(ii) 권고.** 스프라이트를 그린 뒤, `blocking`이면 같은 위치에 `rgba(255,90,60,0.35)` 원을 `lighter`로 덧칠하고 `shadowBlur`는 기존대로 20으로 둔다. 신호는 유지되고 파일 수는 3장으로 끝난다.

#### 회전 정렬 제약 (생성 검수 항목)

코어는 `ctx.rotate(structure.spin)` (`:710`)으로 계속 돈다. 따라서:

- **회전 중심 = 이미지 정중앙** — 상하좌우 여백이 1px 단위로 같아야 한다
- 그리기는 `ctx.drawImage(img, -r, -r, r*2, r*2)` — 즉 **이미지의 보이는 형상이 캔버스를 꽉 채운 지름**으로 간주된다. ART-DIRECTION이 "filling 80% of the canvas"라 지정했으므로, 그대로 쓰면 코어가 의도보다 **20% 작게** 보인다. 둘 중 하나를 해야 한다:
  - 생성 후 80% 영역을 **크롭해서 100%로 재저장** (권고 — 코드 수정 없음)
  - 또는 `drawImage(img, -r/0.8, -r/0.8, r*2/0.8, r*2/0.8)`로 보정 (코드에 매직넘버가 남음)
- 6개 톱니가 60° 회전 대칭이어야 흔들림(wobble)이 없어 보인다

---

## 2. Play 스토어 등록 요건

출처: [Google Play 고객센터 — 그래픽 애셋, 스크린샷, 동영상](https://support.google.com/googleplay/android-developer/answer/9866151) (2026-10-30 확인).

### 2.1 필수 그래픽

| 항목 | 규격 | 포맷 | 최대 용량 | 투명 | 필수 |
|---|---|---|---|---|---|
| **앱 아이콘** | **512×512** | 32비트 PNG (알파 허용) | **1,024 KB** | 허용 | ✅ |
| **피처 그래픽** | **1024×500** | JPEG 또는 **24비트 PNG** | 문서 미명시 | **❌ 알파 불가** | ✅ |
| 휴대전화 스크린샷 | 최소 변 320px, 최대 변 3,840px | JPEG 또는 24비트 PNG | — | ❌ 알파 불가 | ✅ (최소 2장) |

**아이콘 제작 주의**: Play Console이 업로드된 512×512에 자체적으로 둥근 마스크·그림자를 입힌다. 따라서 **풀블리드 정사각(모서리를 둥글게 미리 깎지 말 것)**으로 올린다. `hanbal_icon_1024.png`를 512로 다운스케일해서 쓰면 된다. 순위·가격·"Google Play" 문구를 암시하는 배지나 텍스트는 정책 위반이다.

**피처 그래픽 주의**: **알파 채널이 있으면 거부된다.** ART-DIRECTION P0-3 프롬프트는 배경색을 명시하고 있어 문제없지만, 저장 시 반드시 24비트 PNG(또는 JPEG)로 평탄화해야 한다.

### 2.2 스크린샷 — 장수·종횡비

| 구분 | 최소 장수 | 권장 | 종횡비 제한 |
|---|---|---|---|
| **게시 최소 조건** | **2장** (기기 유형 전체 합산) | — | 긴 변 ≤ 짧은 변 × 2 |
| **게임 권장** | **3장 이상** | 16:9 가로(최소 1920×1080) 또는 **9:16 세로(최소 1080×1920)** | 〃 |
| 앱 권장 | 4장 이상 | 1080px 이상 | 〃 |
| 기기 유형당 최대 | — | **8장** | 〃 |
| 태블릿·크롬북 | **4장** | 1,080 ~ 7,680px | 16:9 / 9:16 |

**"긴 변 ≤ 짧은 변 × 2" 제약**이 실무상 가장 걸리기 쉽다. 모두의 한방은 세로 게임이므로 **9:16 (1080×1920)**이 정답이다. 9:16은 1920 = 1080 × 1.78 로 2배 이내라 안전하다. 요즘 폰의 20:9 (1080×2400) 화면을 그대로 캡처하면 2400 > 1080×2 = 2160 이라 **거부된다.** 캡처 후 1080×1920으로 크롭하거나, 1080×2160 이내로 맞춰야 한다.

### 2.3 스크린샷은 생성 이미지가 아니라 실제 플레이 캡처여야 한다

**이건 선택이 아니라 정책이다.** Play 스토어 등재정보 정책은 그래픽 애셋이 앱의 실제 경험을 정확히 묘사할 것을 요구한다. AI로 생성한 "게임처럼 보이는 그림"을 스크린샷으로 올리면 오해를 유발하는 메타데이터로 분류돼 **등재 거부 또는 앱 정지 사유**가 된다.

따라서:

- **피처 그래픽(1024×500)은 생성 이미지 OK** — 이건 마케팅 배너라 실제 화면일 필요가 없다
- **스크린샷은 반드시 에뮬레이터 또는 실기기에서 실제로 플레이하며 캡처** — 생성 금지
- 캡처에 UI 프레임·마케팅 문구를 덧입히는 것은 허용되지만, **게임 화면 자체는 진짜여야 한다**

#### 권장 캡처 구성 (9:16, 1080×1920, 4장)

| # | 장면 | 왜 |
|---|---|---|
| 1 | 그레이즈 띠가 금색으로 밝게 빛나고 `PERFECT!` 배너가 뜬 순간 | 게임의 정체성 그 자체 |
| 2 | `FEVER x3` 게이지 + 높은 콤보 수치 | 진행감·보상 |
| 3 | `⚠ BOSS` 보스전 (금색 과녁 + HP 핍 3개) | 난이도 변주 |
| 4 | 영구강화 상점 화면 (골드·업그레이드 5종) | 지속 플레이 요소 |

캡처 방법은 `adb exec-out screencap -p > shot.png` 또는 안드로이드 스튜디오 에뮬레이터의 스크린샷 기능. 해상도를 1080×1920으로 맞춘 에뮬레이터(예: Pixel 4 세로)를 쓰면 크롭 없이 바로 규격에 맞는다.

**또는 `shot-space.cjs`를 개작해서 쓴다.** 이 파일은 Shape Survivor용 puppeteer 캡처 스크립트인데(§4-D #8, 현재는 타 PC 경로가 박혀 실행 불가), 구조 자체는 그대로 쓸 만하다. 고칠 곳은 네 군데:

| 현재 | 변경 |
|---|---|
| `setViewport({width:540, height:960, deviceScaleFactor:1})` | `{width:1080, height:1920, deviceScaleFactor:1}` — Play 규격 직행 |
| `localStorage.setItem('ss_tut','1')` | **`hanbal_tut`** (한방의 튜토리얼 스킵 키, `hanbal.html`에서 확인) |
| `page.goto('http://localhost:8080/')` | `games/hanbal.html`을 서빙하는 주소 |
| `OUT = '.../shape-survivor'`, puppeteer 절대경로 | 현재 PC 기준 경로로 |

단 §2.3 구성안의 ①~④ 장면(PERFECT 순간, FEVER, 보스, 상점)은 **특정 게임 상태에 도달해야** 찍히므로, `page.evaluate()`로 `gold`·`kills`·`combo` 전역을 주입해 상태를 만들거나 그냥 **실기로 플레이하며 찍는 편이 빠르다.** 어느 쪽이든 결과물은 **진짜 게임 화면**이므로 정책상 문제없다.

### 2.4 선택 항목

| 항목 | 규격 | 비고 |
|---|---|---|
| 프로모션 동영상 | YouTube URL (재생목록·채널 URL 불가, 타임코드 등 파라미터 제거) | 게임은 Play의 일부 지면에 노출되려면 **사실상 필수**. 수익 창출 끄기, 공개 또는 일부공개, 연령제한 없음, 퍼가기 허용. 앞 30초만 음소거 자동재생되므로 **첫 10초 안에 실제 플레이**를 보여줄 것 |

---

## 3. 인게임 스프라이트 도입 가능성 분석 ★

이 문서의 핵심. 결론부터 말하면 **(c)의 변형 — 상대경로 + 양쪽 미러링 + 3단 폴백**을 권고한다. 근거를 순서대로 적는다.

### 3.0 제약 조건 — OTA 로더가 실제로 하는 일

`www/index.html`의 로더를 한 줄씩 읽어야 판단이 선다.

```js
var REMOTE = 'https://seungiljang.github.io/games/hanbal.html';
function render(html){ document.open(); document.write(html); document.close(); }   // ← 핵심
fetch(REMOTE + '?t=' + Date.now(), {cache:'no-store', signal: ctrl.signal})
  .then(r => r.text())
  .then(html => { localStorage.setItem('ota_hanbal', html); render(html); })
  .catch(fallback);
setTimeout(fallback, 5000);                                                          // ← 5초 데드라인
function fallback(){ var c = localStorage.getItem('ota_hanbal');
                     if(c) render(c); else location.replace('game.html'); }
```

여기서 도출되는 네 가지 사실:

| 사실 | 함의 |
|---|---|
| **① `document.write`는 문서 URL을 바꾸지 않는다** | 원격 HTML이 실행돼도 **문서의 base URL은 로더의 URL**(`https://localhost/index.html`)이다. 상대경로가 **앱 번들로 해석된다** |
| **② 5초 타임아웃** | HTML 본문이 커지면 느린 망에서 **매번 타임아웃 → 구버전 폴백** |
| **③ `cache:'no-store'` + `?t=` 캐시버스터** | HTML은 **매 실행 전체 재다운로드**. HTTP 캐시가 전혀 안 먹는다 |
| **④ `localStorage`에 HTML 전문 저장** | localStorage는 UTF-16이라 **바이트 2배**로 쿼터를 소모한다 |

②③④는 전부 **base64 인라인에 불리하게** 작용하고, ①은 **상대경로에 결정적으로 유리하게** 작용한다.

### 3.1 실측 기준 수치

용량 추산을 감으로 하지 않기 위해, **같은 저장소의 같은 생성 파이프라인으로 만들어진 PNG**들의 실제 평균 크기를 측정했다 (`games/assets/baedal` 99개, `games/img/number` 35개, `games/linedefense/sprites` 281개).

| 픽셀 | 표본 수 | 평균 크기 | 범위 |
|---|---|---|---|
| 64×64 | 108 | **9.4 KB** | 5.6 ~ 11.2 KB |
| 96×96 | 15 | **15.0 KB** | 5.0 ~ 23.8 KB |
| 128×128 | 27 | **25.0 KB** | 13.1 ~ 34.8 KB |
| 192×192 | 11 | **52.0 KB** | 31.8 ~ 82.7 KB |
| 256×256 | 11 | **121.0 KB** | 71.7 ~ 155.8 KB |
| 512×512 | 7 | **459.0 KB** | 396.8 ~ 493.5 KB |
| 1024×1024 | 12 | **1,469 KB** | 798.8 ~ 2,175 KB |

**전부 미최적화 상태다.** `pngquant`/`oxipng`를 통과시킨 흔적이 없다. 평탄한 벡터풍 + 제한된 팔레트라 **pngquant 8bit 양자화로 50~70% 감축이 현실적**이다. 아래 추산은 이 전제를 명시한다.

### 3.2 안 (a) — GitHub Pages에 올리고 절대 URL 참조

```js
const SPRITE_BASE = 'https://seungiljang.github.io/games/assets/hanbal/';
img.src = SPRITE_BASE + 'core_deep.png';
```

| 항목 | 분석 |
|---|---|
| **HTML 크기 영향** | **없음.** 50,007 B 유지. OTA 5초 데드라인 무관 |
| **CORS** | **문제없음.** 측정 결과 Pages가 `Access-Control-Allow-Origin: *`를 보낸다. 게다가 게임은 `getImageData`/`toDataURL`을 안 쓰므로 캔버스 오염 자체가 무관. `crossOrigin` 속성조차 불필요 |
| **HTTP 캐시** | **잘 먹는다.** `Cache-Control: max-age=600` + `ETag`. 첫 로드 후 10분간 캐시, 이후 `304 Not Modified`로 재검증. HTML과 달리 캐시버스터가 붙지 않으므로 WebView 캐시가 정상 동작 |
| **CDN 지연** | 엣지가 `koreacentral` — 국내 사용자 기준 양호 |
| **웹 플레이** | ✅ 완벽 동작 |
| **앱 — 온라인** | ✅ 동작. 단 게임 시작 후 이미지가 비동기로 도착하므로 **초기 수 프레임은 도형**으로 그려진다 |
| **앱 — 오프라인 (localStorage 캐시 렌더)** | ❌ **전멸.** HTML은 캐시에서 살아나지만 이미지 요청은 전부 실패 → 모든 스프라이트가 도형 폴백 |
| **앱 — 오프라인 (`www/game.html` 폴백)** | ❌ **전멸.** 동일 |

**실패 모드**

| 모드 | 증상 | 대응 |
|---|---|---|
| 기내모드·지하철·해외 로밍 | 아트가 통째로 사라지고 도형으로 되돌아감 | 폴백이 있으니 플레이는 되지만 **"가끔 그래픽이 달라지는 게임"**이 된다 |
| Pages 빌드 지연 (푸시~반영 ~1분) | 새 스프라이트 404 | `?v=` 버전 쿼리 + 폴백 |
| 경로 오타 | 조용히 404 → 도형 | **배포 전 전 파일 HTTP 200 검증 스크립트 필수** |
| Pages 장애 | 전체 404 | 드묾. 어차피 HTML도 같이 못 받음 |
| `max-age=600` 스테일 | 교체한 스프라이트가 최대 10분간 구버전 | `?v=N` 쿼리로 우회 |

**평가**: 구현이 가장 간단하고 용량 부담이 0이지만, **"오프라인에서 게임이 다르게 보인다"**는 일관성 문제가 남는다. 앱 셸이 애초에 오프라인 폴백을 공들여 구현해 둔 프로젝트에서 아트만 온라인 전용으로 두는 건 설계 의도와 어긋난다.

### 3.3 안 (b) — base64로 HTML에 인라인

```js
const CORE_DEEP = 'data:image/png;base64,iVBORw0KGgoAAAANS...';
```

#### 용량 추산 (§3.1 실측 평균 기준, base64 = ⌈n/3⌉×4 ≈ ×1.333)

| 시나리오 | 원본 합계 | base64 | **HTML 총합** | 현재 대비 | localStorage(UTF-16) |
|---|---|---|---|---|---|
| **ART-DIRECTION 원안 그대로**<br>(코어 512×3, 총기 256×4, 과녁/보스 512×2, 강화 192×5) | 2.97 MB | 3.96 MB | **4.00 MB** | **84×** | **8.01 MB** |
| **§1.4 권고 크기로 축소**<br>(코어 128×3, 과녁 128, 보스 192, 총기 64×4, 강화 64×5) | 237 KB | 316 KB | **366 KB** | 7× | 0.71 MB |
| 축소 + pngquant (−60% 가정) | 95 KB | 126 KB | **175 KB** | 3.6× | 0.34 MB |
| **실제 제작물 (2026-10-30 측정)**<br>`images/hanbal-v1/` 14종, 코어 192px | **117.8 KB** | **157.1 KB** | **205.9 KB** | **4.2×** | **0.40 MB** |

> **코어를 192px로 올린 이유 (2026-10-30 추가)**: 슬롯 구조물이 `r: sr*1.7`로 코어를 키운다.
> `sr` 공식만 보면 지름이 102 CSS px까지 가지만 그건 처치 0일 때 값이고, **슬롯은 처치 19부터
> 나오므로 실제 도달 가능한 최대는 처치 19에서 지름 87.8 CSS px = DPR 2에서 176 device px**다.
> (`SLOT_FROM=18`이지만 18은 `kills%6===0` 보스 웨이브라 밀린다.)
>
> | 처치 | 슬롯 지름 | DPR 2 | 128px 대비 | 192px 대비 |
> |---|---|---|---|---|
> | 19 (첫 등장, 최대) | 87.8 | 176 | **1.37배 확대** | 0.91배 ✅ |
> | 25 | 83.3 | 167 | 1.30배 확대 | 0.87배 ✅ |
> | 40 | 72.1 | 144 | 1.13배 확대 | 0.75배 ✅ |
> | 60+ | 61.2 | 122 | 0.96배 ✅ | 0.64배 ✅ |
>
> 즉 128px은 **처치 19~55 구간에서만** 확대된다. 그래도 슬롯이 처음 등장하는 바로 그 구간이라
> 가장 눈에 띄는 때다. 192px이면 전 구간 축소라 항상 선명하다.
> 256px도 검토했으나 비용이 +84 KB 대 +39 KB이고, 192px에서 이미 전 구간 등배 이하라 192로 정했다.
> 코어 3종만 바뀌었고 나머지 11종은 그대로다(과녁 128, 보스 192, 아이콘류 64).
> 게이트 구조물(`drawGate()`)은 전부 도형이라 스프라이트 커버리지와 무관하다.

> **추산 정정**: 실제 제작된 스프라이트는 §1.4 권고 크기 추산(237 KB)의 **1/3인 79.2 KB**로 나왔다.
> §3.1의 평균이 **이미지 생성 모델이 만든 PNG** 기준이었기 때문이다 — 생성 이미지는 미세 노이즈와
> 그라데이션 때문에 PNG 압축이 잘 안 되는 반면, **벡터로 조판한 플랫 아트는 색 수가 적어 훨씬 잘 압축된다.**
> 따라서 (b)를 기각한 근거 중 **용량 부분은 약해졌다.** 다만 ② 5초 타임아웃, ③ `cache:'no-store'`로
> 매 실행 전체 재다운로드, 에셋 1장 교체에 HTML 전체 재배포라는 **운영상의 이유는 그대로**이므로
> §3.6의 결론은 바뀌지 않는다.

#### OTA fetch 시간 — 5초 데드라인과의 충돌

| HTML 크기 | 20 Mbps (양호 LTE) | 5 Mbps (보통) | 1 Mbps (약전계·혼잡) |
|---|---|---|---|
| 50 KB (현재) | 0.0초 | 0.1초 | 0.4초 |
| 175 KB (축소+최적화) | 0.1초 | 0.3초 | 1.7초 |
| 366 KB (축소만) | 0.1초 | 0.6초 | 2.9초 |
| **4.00 MB (원안)** | 1.7초 | **6.8초 ❌** | **34.2초 ❌** |

*전송 시간만 계산한 값이다. 실제로는 DNS·TLS 핸드셰이크·TTFB가 더 붙으므로 여유가 더 줄어든다.*

**원안 크기로 인라인하면 보통 속도의 LTE에서도 5초 타임아웃에 걸린다.** 그러면 `fallback()`이 돌아 **구버전 `game.html`이 뜬다** — OTA 구조가 사실상 무력화된다. 게다가 ③ `cache:'no-store'` 때문에 이 4MB는 **앱을 켤 때마다 매번** 다시 받는다. 사용자 데이터 요금 문제로도 번진다.

#### localStorage 쿼터

대부분의 브라우저·WebView에서 오리진당 **약 5 MiB**, 문자열은 **UTF-16(2바이트/문자)**로 계산된다. base64는 ASCII지만 저장 시엔 문자당 2바이트를 먹는다.

| HTML 크기 | localStorage 소모 | 5 MiB 쿼터 |
|---|---|---|
| 175 KB | 0.34 MB | 여유 |
| 366 KB | 0.71 MB | 여유 |
| **4.00 MB** | **8.01 MB** | **❌ 초과 → `QuotaExceededError`** |

로더 코드는 `try{ localStorage.setItem(KEY, html); }catch(e){}`로 **예외를 조용히 삼킨다**(`www/index.html:27`). 즉 쿼터를 넘어도 에러가 안 보이고, 대신 **오프라인 캐시가 영구히 비어 있게 된다.** 디버깅이 극히 어려운 실패다 — "왜 비행기에서만 옛날 버전이 뜨지?"

#### 실패 모드 정리

| 모드 | 증상 |
|---|---|
| 5초 타임아웃 (원안 크기) | 매 실행 구버전 폴백. **OTA 기능 상실** |
| localStorage 쿼터 초과 | 조용히 실패, 오프라인 캐시 영구 공백 |
| 매 실행 재다운로드 | 데이터 소모·로딩 체감 악화 |
| 에셋 1장 교체 | **HTML 전체를 다시 생성·배포**해야 함 |
| 소스 관리 | 48KB 사람이 읽는 파일이 4MB 바이너리 덩어리로. diff 불가, git 저장소 비대 |

**평가**: 축소+최적화(175 KB)한다면 기술적으로는 **동작은 한다.** 하지만 ③ 매 실행 재다운로드와 "에셋 1장 바꾸려면 HTML 전체 재배포"라는 운영 비용이 남고, 무엇보다 **얻는 게 없다** — (c)가 같은 일을 더 싸게 한다. **원안 크기로는 절대 불가.**

### 3.4 안 (c) — 앱 번들(`www/assets/`)에 넣고 상대경로

핵심 질문: **OTA로 받은 원격 HTML 안의 상대경로는 어느 오리진으로 해석되는가?**

답: **로더 문서의 URL 기준으로 해석된다. 원격 서버가 아니다.**

`document.write()`는 열려 있는 문서에 HTML을 스트림으로 밀어넣을 뿐, **문서의 URL(및 base URL)을 변경하지 않는다.** `fetch`로 받은 문자열의 출처는 base URL 계산에 전혀 관여하지 않는다. 따라서:

| 실행 맥락 | 문서 URL | base URL | `assets/hanbal/core_deep.png` 해석 결과 | 실제 파일 |
|---|---|---|---|---|
| **앱 — OTA 성공** | `https://localhost/index.html` | `https://localhost/` | `https://localhost/assets/hanbal/core_deep.png` | `www/assets/hanbal/core_deep.png` ✅ |
| **앱 — localStorage 캐시 렌더** | `https://localhost/index.html` | 〃 | 〃 | ✅ |
| **앱 — `game.html` 폴백** | `https://localhost/game.html` | 〃 | 〃 | ✅ |
| **웹 — Pages 직접 플레이** | `https://seungiljang.github.io/games/hanbal.html` | `.../games/` | `https://seungiljang.github.io/games/assets/hanbal/core_deep.png` | `games/assets/hanbal/core_deep.png` ✅ |

*Capacitor 6은 `server.androidScheme` 기본값이 `https`, 호스트가 `localhost`다. `capacitor.config.json`에 `server` 설정이 없으므로 기본값이 적용된다. 스킴이 `http`든 `https`든 **base 경로가 `www/` 루트**라는 결론은 동일하다.*

**여기서 두 경로가 모두 `assets/hanbal/<파일>`로 똑같다.** 즉 **양쪽에 같은 상대 경로로 미러링해 두면 코드 한 줄로 네 가지 맥락이 전부 동작한다.**

이건 가설이 아니라 **이 저장소에 이미 있는 패턴**이다. `games/baedal.html`은 `assets/baedal/...`, `games/number.html`은 `img/number/...`로 상대 참조하고 있고, 앱 쪽에 같은 에셋을 복제해 두고 있다 (메모: "모두의 배달 — 에셋은 3곳 일치").

| 항목 | 분석 |
|---|---|
| HTML 크기 영향 | **없음.** 50,007 B 유지 |
| OTA 5초 데드라인 | **무관** |
| 앱 오프라인 | ✅ **완전 동작.** 네트워크 0바이트 |
| 로딩 지연 | ✅ 로컬 파일 — 사실상 즉시 |
| 웹 플레이 | ✅ 미러링하면 동작 |
| 데이터 요금 | ✅ 앱은 0 |

#### (c) 단독의 치명적 약점

**앱 번들에 넣은 파일은 OTA로 바꿀 수 없다.** 게임 HTML은 앱 업데이트 없이 갱신되는데, 스프라이트는 **앱 재배포(= Play 심사 1~3일)**가 필요하다. 그러면 이런 상황이 생긴다:

> OTA로 받은 최신 HTML이 `boss_phase2.png`를 참조한다 → 사용자의 설치된 앱 번들엔 그 파일이 없다 → **404 → 도형 폴백**

즉 **새 에셋을 쓰는 게임 업데이트를 OTA로 내보내면, 앱을 업데이트하지 않은 사용자에겐 그 부분만 도형으로 보인다.**

이게 "미러링"만으로 해결되지 않는 진짜 비용이다. 그리고 바로 이 지점이 **권고안이 3단 폴백을 쓰는 이유**다.

### 3.5 비교표

| 기준 | (a) 절대 URL | (b) base64 인라인 | (c) 번들 상대경로 |
|---|---|---|---|
| HTML 크기 | 50 KB (변화 없음) | 175 KB ~ **4.0 MB** | 50 KB (변화 없음) |
| OTA 5초 데드라인 | 영향 없음 | **원안 크기면 초과** | 영향 없음 |
| 매 실행 데이터 소모 | 첫 1회 + 10분마다 재검증 | **매번 전체** | **0** |
| localStorage 쿼터 | 영향 없음 | 원안 크기면 **초과** | 영향 없음 |
| 앱 오프라인에서 아트 | ❌ 사라짐 | ✅ 유지 | ✅ 유지 |
| 웹 플레이 | ✅ | ✅ | ✅ (미러링 시) |
| 에셋 1장 교체 비용 | 푸시 1회 | **HTML 전체 재생성** | 푸시 + **앱 재배포** |
| 신규 에셋을 OTA로 즉시 사용 | ✅ | ✅ | ❌ **앱 업데이트 필요** |
| git diff 가독성 | ✅ | ❌ 바이너리 덩어리 | ✅ |
| CORS | 해결됨 (ACAO `*` 확인) | 무관 | 무관 |
| 구현 난이도 | 낮음 | 중간 (빌드 스텝 필요) | 낮음 |

### 3.6 ★ 권고 — (c) 기반 3단 폴백

**(c)를 기본으로 하되, (a)를 보조 경로로 얹고, 최종 폴백은 현재 캔버스 도형으로 둔다.**

```
① assets/hanbal/<name>.png        (상대경로 → 앱 번들 / Pages, 즉시·오프라인)
      ↓ onerror (번들에 없는 신규 에셋 등)
② https://seungiljang.github.io/games/assets/hanbal/<name>.png   (원격 보조)
      ↓ onerror (오프라인·404)
③ 현재 Canvas 2D 도형 렌더                                        (최종 폴백, 항상 성공)
```

이 구성이 각 안의 약점을 정확히 메운다.

| 약점 | 어느 단이 메우나 |
|---|---|
| (a)의 "오프라인에서 아트 소실" | ①이 로컬이라 애초에 네트워크를 안 탐 |
| (c)의 "신규 에셋은 앱 업데이트 필요" | ②가 원격에서 받아옴 → **앱 재배포 없이 새 에셋 투입 가능** |
| 모든 안의 "로드 실패" | ③ 도형 — 게임은 어떤 경우에도 100% 플레이 가능 |
| (b)의 용량·타임아웃 문제 | 애초에 발생 안 함 (HTML 50 KB 유지) |

**(b)는 채택하지 않는다.** 축소·최적화하면 동작은 하지만 (c)가 제공하는 것을 하나도 더 주지 못하면서, 매 실행 재다운로드와 HTML 전체 재배포 비용만 추가한다.

#### 구현 스케치 (코드 수정은 별도 작업 — 이 문서는 설계만)

```js
// ── 스프라이트 로더 ──────────────────────────────────────────
const SPR_VER   = 1;                                                   // 교체 시 +1 (Pages max-age=600 우회)
const SPR_LOCAL = 'assets/hanbal/';
const SPR_CDN   = 'https://seungiljang.github.io/games/assets/hanbal/';
const SPR = Object.create(null);                                        // name -> Image | null

function loadSprite(name){
  SPR[name] = null;                                                     // 도착 전엔 도형
  const img = new Image();
  let stage = 0;
  img.onload  = () => { SPR[name] = img; };
  img.onerror = () => {
    if(stage++ === 0){ img.src = SPR_CDN + name + '.png?v=' + SPR_VER; } // ② 원격 보조
    else { SPR[name] = null; }                                           // ③ 도형 확정
  };
  img.src = SPR_LOCAL + name + '.png?v=' + SPR_VER;                      // ① 로컬 우선
}

function spr(name){
  const i = SPR[name];
  return (i && i.complete && i.naturalWidth > 0) ? i : null;             // 디코딩 완료만 통과
}

['core_deep','core_void','core_lava','target','boss'].forEach(loadSprite);
```

```js
// ── drawStructure() 적용 예 (현재 :710~721 대체) ─────────────
ctx.save();
ctx.translate(sx, sy);
ctx.rotate(structure.spin);
ctx.shadowColor = '#ff5a3c';
ctx.shadowBlur  = blocking ? 20 : 9;

const img = spr('core_' + theme);
if(img){
  ctx.drawImage(img, -r, -r, r*2, r*2);
  if(blocking){                                   // §1.4 상태색 문제 대응 (ii)안
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,90,60,.35)';
    ctx.beginPath(); ctx.arc(0,0,r,0,7); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
} else {
  /* ── 기존 도형 렌더 경로를 그대로 보존 ── */
  ctx.fillStyle = blocking ? '#ff5a3c' : '#ff8048';
  ctx.beginPath(); ctx.arc(0,0,r,0,7); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(20,10,6,.55)';
  for(let i=0;i<6;i++){ ctx.save(); ctx.rotate(i*Math.PI/3); ctx.fillRect(-2.6,-r-1,5.2,r*0.42); ctx.restore(); }
  ctx.fillStyle = 'rgba(20,10,6,.42)';
  for(let i=-1;i<=1;i++){ ctx.fillRect(-r*0.82, i*7-2, r*1.64, 4); }
  ctx.fillStyle = 'rgba(255,230,200,.9)';
  ctx.beginPath(); ctx.arc(0,0,r*0.17,0,7); ctx.fill();
}
ctx.restore();

// 그레이즈 띠는 이 블록 바깥, 기존 벡터 코드 그대로 유지 (:696~707)
```

#### 설계 원칙 — 폴백 경로는 삭제하지 않는다

| 원칙 | 이유 |
|---|---|
| **기존 도형 코드를 지우지 말고 `else` 분기로 보존** | 로드 실패 시 게임이 멈추면 안 됨. ART-DIRECTION 체크리스트 마지막 항목의 요구사항 |
| 도형과 스프라이트의 **실루엣·크기가 같아야 함** | 로딩 1~2프레임 동안 도형 → 스프라이트로 전환될 때 튀지 않게 |
| `img.complete && naturalWidth > 0` **둘 다** 검사 | `onerror` 이미지도 `complete === true`가 된다 |
| 스프라이트 로드는 **게임 시작을 블로킹하지 않음** | 비동기. 도형으로 시작해서 조용히 바뀜 |
| 그레이즈 띠·총알·HP 핍은 **영구히 벡터** | §1.4 "스프라이트로 바꾸면 안 되는 것" |
| `?v=` 버전 쿼리 필수 | Pages `max-age=600` 스테일 방지 |

#### 운영상 새로 생기는 의무

| 의무 | 내용 |
|---|---|
| **에셋 동기화 스크립트** | `npm run copyweb`은 HTML만 복사한다. `www/assets/hanbal/` ← `games/assets/hanbal/` 복사를 추가해야 한다 (§4-C) |
| **배포 전 200 검증** | `games/assets/hanbal/`의 모든 파일이 Pages에서 HTTP 200인지 확인 |
| **앱 재배포 타이밍** | 새 스프라이트는 ②로 일단 동작하지만, 오프라인 사용자를 위해 **다음 앱 릴리스에 번들 포함** |

---

## 4. 통합 순서 체크리스트

### A. 사전 준비

- [ ] `cd hanbal-app && npm install` — **`node_modules`가 현재 없다**
- [ ] `git -C hanbal-app status` / `git -C games status` 클린 확인
- [ ] 두 저장소 모두 `main` 브랜치인지 확인 (피처 브랜치·PR 쓰지 않음)

### B. P0 — 아이콘·스토어 그래픽 교체

#### B-1. 소스 파일 배치 (★ 가장 많이 틀리는 단계)

- [ ] `images/hanbal_icon_1024.png` → `hanbal-app/assets/icon-only.png`
- [ ] `images/hanbal_icon_foreground_1024.png` → `hanbal-app/assets/icon-foreground.png`
- [ ] `images/hanbal_icon_background_1024.png` → `hanbal-app/assets/icon-background.png` **(신규 파일)**
- [ ] `images/hanbal_splash_2732.png` → `hanbal-app/assets/splash.png` **(신규 파일)**
- [ ] *(선택)* `assets/splash-dark.png`

> ### ⚠️ `icon-only.png` ≠ `icon-foreground.png`
>
> 현재 이 둘은 **바이트 단위로 완전히 같은 파일**(각 388,759 B, md5 일치)이다. 이건 실수이고, 절대 반복하면 안 된다. 둘은 역할이 다르다.
>
> | | `icon-only.png` | `icon-foreground.png` |
> |---|---|---|
> | 역할 | 레거시 아이콘 (구형 런처·Play 스토어) | 적응형 아이콘 **전경 레이어** |
> | 배경 | **불투명** 풀블리드 (`#0a0c16`) | **반드시 투명** |
> | 피사체 크기 | 캔버스의 **~85~90%** 꽉 채움 | **중앙 61% 원(626px) 안** |
> | 마스크 | 없음 (Play Console이 자체 적용) | OS가 원·스쿼클·물방울로 자름 |
>
> **검증 커맨드** — 통합 후 반드시 실행:
> ```bash
> md5sum hanbal-app/assets/icon-only.png hanbal-app/assets/icon-foreground.png
> ```
> **두 해시가 같으면 틀린 것이다.** 반드시 달라야 한다.
>
> 투명도 확인:
> ```bash
> node -e "const b=require('fs').readFileSync('hanbal-app/assets/icon-foreground.png');console.log('colorType=',b[25],'(6이면 RGBA/투명가능, 2면 RGB/불투명)')"
> ```

#### B-2. 안드로이드 리소스 생성

- [ ] `cd hanbal-app && npx @capacitor/assets generate --android`
- [ ] `mipmap-*` 12종이 §1.2 표의 픽셀 크기 그대로 재생성됐는지 확인
      ```bash
      node -e "const fs=require('fs');['ldpi','mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'].forEach(d=>['ic_launcher','ic_launcher_foreground','ic_launcher_background'].forEach(n=>{const p='android/app/src/main/res/mipmap-'+d+'/'+n+'.png';const b=fs.readFileSync(p);console.log(b.readUInt32BE(16)+'x'+b.readUInt32BE(20),p)}))"
      ```
- [ ] `mipmap-anydpi-v26/ic_launcher.xml`이 `@mipmap/ic_launcher_background` + `@mipmap/ic_launcher_foreground`를 가리키는지 확인
- [ ] **`cap sync`로는 아이콘이 안 바뀐다** — B-2를 건너뛰면 Shape Survivor 아이콘이 그대로 남는다
- [ ] 에뮬레이터/실기기 설치 후 **홈 화면·앱 서랍·설정>앱·최근 앱** 네 군데에서 육안 확인
- [ ] 원형 마스크 런처(픽셀 기본)에서 피사체가 안 잘리는지 확인

#### B-3. 웹/PWA 측

- [ ] `hanbal-app/icon-512.svg` → Shape Survivor 도형(분홍 원·민트 사각·청록 삼각). **교체 또는 삭제**
      - 권고: 삭제하고 `icon-512.png`(`hanbal_icon_1024.png` 다운스케일)로 전환. SVG로 재조판할 실익이 없다
- [ ] `hanbal-app/manifest.webmanifest` — **현재 내용이 또 다른 게임("갤로그의 귀환")이다**:
      | 필드 | 현재 | 수정 |
      |---|---|---|
      | `name` | `갤로그의 귀환` | `모두의 한방` |
      | `short_name` | `갤로그의 귀환` | `모두의 한방` |
      | `description` | `도형 뱀서라이크 — 몰려오는 도형을...` | 한방 설명으로 |
      | `background_color` | `#0d0f1a` | `#0a0c16` (게임 실제 배경) |
      | `theme_color` | `#0d0f1a` | `#0a0c16` |
      | `icons[].src` | `icon-512.svg` ×2 | `icon-512.png` (`any`) + `icon-512-maskable.png` (`maskable`) |
      > `purpose:"maskable"`에 풀블리드 아이콘을 그대로 쓰면 잘린다. maskable용은 안전영역 여백을 준 별도 파일이어야 한다 — B-1의 전경/배경 문제와 같은 실수다
- [ ] `www/index.html:4` `<title>모두의 한발</title>` → **`한발`이 아니라 `한방`**. `capacitor.config.json`·`strings.xml`은 `모두의 한방`인데 로더만 다르다

#### B-4. Play Console 업로드

- [ ] 앱 아이콘 512×512 PNG (`hanbal_icon_1024.png` 다운스케일, 1,024 KB 이하)
- [ ] 피처 그래픽 1024×500, **24비트 PNG(알파 제거)**
- [ ] 스크린샷 **실제 플레이 캡처** 4장, 9:16 1080×1920 (§2.3 구성안)
- [ ] `android/app/build.gradle` `versionCode 5` → `6`, `versionName "1.4"` → `"1.5"`
- [ ] AAB 빌드 → 내부 테스트 트랙 업로드 → 아이콘 확인 후 프로덕션

### C. P1/P2 — 인게임 스프라이트 (§3.6 채택 시)

- [ ] 생성물을 §1.4 권고 크기로 다운스케일
- [ ] `pngquant --quality 65-85` 또는 `oxipng -o4` 통과 (실측상 미최적화 상태로 들어옴)
- [ ] 코어 3종 **중심 정렬 검증** — 상하좌우 여백 동일, 80% 영역 크롭해 100%로 재저장
- [ ] `games/assets/hanbal/`에 14개 파일 배치 → 커밋 → 푸시
- [ ] Pages 반영 후 전 파일 HTTP 200 검증
      ```bash
      for f in core_deep core_void core_lava target boss gun_revolver gun_sniper gun_cannon gun_railgun up_life up_graze up_shield up_gold up_combo; do
        printf "%-16s %s\n" "$f" "$(curl -s -o /dev/null -w '%{http_code}' https://seungiljang.github.io/games/assets/hanbal/$f.png)"
      done
      ```
- [ ] `hanbal-app/www/assets/hanbal/`에 **동일 파일 미러링**
- [ ] `package.json`의 `copyweb`에 에셋 동기화 추가:
      ```
      "copyassets": "node -e \"...games/assets/hanbal -> www/assets/hanbal 재귀 복사...\"",
      "sync": "npm run copyweb && npm run copyassets && npx cap sync android"
      ```
- [ ] `games/hanbal.html`에 §3.6 로더 + 각 `draw*`에 `if(spr(...)) … else 기존도형` 분기 추가
- [ ] **폴백 3경로 전부 실기 검증**
      | 시나리오 | 만드는 법 | 기대 결과 |
      |---|---|---|
      | ① 로컬 적중 | 앱 정상 실행 | 스프라이트 즉시 표시 |
      | ② 원격 보조 | `www/assets/hanbal/` 일부 파일 삭제 후 빌드 | 약간 늦게 스프라이트 표시 |
      | ③ 도형 폴백 | 기내모드 + `www/assets/` 비우기 | **도형으로 정상 플레이** (크래시·공백 없음) |
- [ ] 그레이즈 띠가 여전히 `grazeW()` 강화에 반응하는지 확인 (상점에서 ✨ 레벨업 후 비교)
- [ ] `blocking` 상태의 붉은 전환이 스프라이트에서도 식별되는지 확인
- [ ] `npm run copyweb`으로 `www/game.html` 갱신 (오프라인 폴백 스냅샷)
- [ ] 스프라이트 번들 포함한 앱 재배포 (`versionCode` 증가)

### D. Shape Survivor / 이전 게임 잔재 정리

| # | 대상 | 현재 내용 | 조치 | 위험도 |
|---|---|---|---|---|
| 1 | `hanbal-app/assets/icon-only.png` | Shape Survivor 우주선 (육안 확인) | **교체** (B-1) | 🔴 스토어 노출 중 |
| 2 | `hanbal-app/assets/icon-foreground.png` | #1과 동일 파일 | **교체 + 분리** (B-1) | 🔴 |
| 3 | `android/.../mipmap-*/ic_launcher*.png` 18개 | #1에서 생성됨 | **재생성** (B-2) | 🔴 |
| 4 | `hanbal-app/icon-512.svg` | Shape Survivor 도형 (분홍 원·민트 사각·청록 삼각) | **삭제 → PNG 전환** | 🟡 |
| 5 | `hanbal-app/manifest.webmanifest` | **"갤로그의 귀환"** 이름·설명 (또 다른 게임) | **전체 수정** (B-3) | 🟡 |
| 6 | `hanbal-app/space-title.png` (75,578 B, 540×960) | Shape Survivor 스크린샷 | **삭제** | 🟢 |
| 7 | `hanbal-app/space-play.png` (13,669 B, 540×960) | Shape Survivor 스크린샷 | **삭제** | 🟢 |
| 8 | `hanbal-app/shot-space.cjs` | Shape Survivor 캡처 스크립트. `localStorage['ss_tut']`, 출력 경로 `.../shape-survivor`, puppeteer 경로가 **다른 PC(`C:/Users/jaeyong/...`)로 하드코딩**돼 현재 실행 불가 | **삭제** 또는 §2.3용으로 개작 (아래) | 🟢 |
| 9 | `android/.../java/com/moduseries/shapesurvivor/MainActivity.java` | 패키지명이 **shapesurvivor** | **아래 주의 참조** | 🟡 |
| 10 | `android/app/build.gradle:8` `namespace "com.moduseries.shapesurvivor"` | 〃 | 〃 | 🟡 |
| 11 | `drawable*/splash.png` 11개 | **Capacitor 기본 스플래시** (흰 배경 + 파란 X) | **재생성** (B-1 #5 + B-2) | 🟡 게임이 암전 배경인데 흰 화면 번쩍임 |
| 12 | `drawable/ic_launcher_background.xml` | 안드로이드 스튜디오 기본 청록 벡터, **미사용** | 삭제 가능 | 🟢 |
| 13 | `drawable-v24/ic_launcher_foreground.xml` | 안드로이드 드로이드 벡터, **미사용** | 삭제 가능 | 🟢 |
| 14 | `values/ic_launcher_background.xml` | `#FFFFFF`, **미사용** | 삭제 가능 또는 `#0a0c16` | 🟢 |
| 15 | `www/index.html:4` `<title>모두의 한발</title>` | **"한발"** 오타 (다른 곳은 전부 "한방") | 수정 | 🟢 |

> ### ⚠️ #9·#10 네임스페이스 변경 주의
>
> `namespace`(= Java 패키지, `R` 클래스·`BuildConfig` 위치)와 `applicationId`(= Play가 앱을 식별하는 키)는 **다른 것**이다.
>
> | | 현재 | |
> |---|---|---|
> | `applicationId` | `com.moduseries.hanbal` | ✅ **절대 건드리지 말 것** — 바꾸면 Play가 **다른 앱**으로 인식해 기존 설치·리뷰·순위가 전부 끊긴다 |
> | `namespace` | `com.moduseries.shapesurvivor` | 바꿔도 **스토어에 영향 없음**. 다만 `MainActivity.java` 이동 + `AndroidManifest`의 `android:name=".MainActivity"` 해석 기준이 함께 바뀌므로 빌드 검증 필요 |
>
> 기능상 해는 없으니 **아이콘 교체(P0)와 같은 릴리스에 묶지 말고 별도로 처리**할 것을 권한다. P0은 지금 급하고, 이건 급하지 않다.

---

## 5. 결정 요약

| 질문 | 결론 | 근거 |
|---|---|---|
| 인게임 스프라이트 방식은? | **(c) 상대경로 + 양쪽 미러링**, 보조로 (a) 원격, 최종 폴백은 현재 도형 | §3.6 |
| base64 인라인? | **채택 안 함.** 원안 크기면 HTML 4.0 MB → 5초 OTA 타임아웃 초과 + localStorage 쿼터 초과 | §3.3 |
| 절대 URL 단독? | **채택 안 함.** 오프라인에서 아트 전멸 | §3.2 |
| 스프라이트 출고 크기? | ART-DIRECTION의 1/4~1/16. 코어·과녁 128, 보스 192, 아이콘류 64 | §1.4, DPR 상한 2 |
| 아이콘 생성 도구? | **`npx @capacitor/assets generate --android`**. `cap sync`는 아이콘을 안 건드린다 | §1.3 |
| 적응형 전경 안전영역? | 지름 **626px**(61%) 원 안. 683px(66.7%)는 마스크 최대치일 뿐 | §1.2 |
| 스크린샷? | **실제 플레이 캡처** 4장, 9:16 1080×1920. 생성 이미지 금지 | §2.3 |

## 6. 미해결 / 후속 확인

| 항목 | 상태 |
|---|---|
| 테마 전환 로직과 `core_*` 스프라이트 매핑 | `hanbal.html`의 배경 테마 보간이 처치 수 기반(0~15 / 16~35 / 36+)인데, 코어 스프라이트를 **단계 전환**할지 **크로스페이드**할지 미정. 크로스페이드하려면 2장 동시 `drawImage` + `globalAlpha` 필요 |
| localStorage 쿼터 실측 | 5 MiB는 일반적 값. Android WebView 버전별로 다를 수 있으나, 권고안에서는 HTML이 50 KB로 유지되므로 **영향 없음** |
| 피처 그래픽 로고 합성 | ART-DIRECTION §3의 한글 로고(벡터 조판)를 피처 그래픽 좌측 1/3에 얹는 작업은 **생성이 아닌 편집 단계** — 담당·도구 미정 |
| `space-*.png` / `shot-space.cjs` 삭제 | 다른 곳에서 참조하지 않는지 `grep` 확인 후 삭제 |
