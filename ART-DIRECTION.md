# 모두의 한방 — 아트 디렉션 & 생성 프롬프트

> 이미지 생성은 **Codex**가 담당(Claude 세션엔 image_gen 없음).
> 아래 프롬프트를 그대로 복사해 쓰고, 결과물 통합·검증은 Claude가 한다.
> 생성물은 `D:/AI/workspace/game/images/`에 **영문 파일명**으로 저장 후 프로젝트로 복사.

---

## 0. 왜 지금 급한가

현재 앱에 박혀 있는 아이콘은 **이전 게임(Shape Survivor)의 것**이다.
파란 삼각형 우주선이 위로 쏘는 그림 — 모두의 한방과 아무 관련이 없는데
`com.moduseries.hanbal`로 스토어에 올라가 있다.

| 파일 | 현재 내용 | 상태 |
|---|---|---|
| `hanbal-app/assets/icon-only.png` | Shape Survivor 우주선 | ❌ 교체 필요 |
| `hanbal-app/assets/icon-foreground.png` | 위와 **동일 파일** (md5 일치) | ❌ 교체 필요 |
| `hanbal-app/icon-512.svg` | Shape Survivor 도형들 | ❌ 교체 필요 |
| `android/.../mipmap-*/ic_launcher*.png` | 위에서 생성된 것 | ❌ 재생성 필요 |
| `hanbal-app/space-title.png`, `space-play.png` | Shape Survivor 스크린샷 | 🗑 삭제 대상 |

---

## 1. 시각적 정체성 (게임 코드에서 도출)

이 게임은 **가로 조준선 위의 원샷 슈터**다. 화면을 가로지르는 한 줄 위에서
오른쪽 총 → 가운데 회전 구조물 → 왼쪽 과녁으로 이어진다.

### 확정 팔레트 (코드에 실제로 쓰이는 값)

| 역할 | HEX | 쓰임 |
|---|---|---|
| 배경 베이스 | `#0a0c16` | 전체 바탕 |
| 배경 그라데이션(심해) | `#111834` → `#080a14` | 처치 0~15 |
| 배경 그라데이션(보랏빛) | `#2a1440` → `#0d0718` | 처치 16~35 |
| 배경 그라데이션(용암) | `#3a1410` → `#150604` | 처치 36+ |
| **구조물(장애물)** | `#ff8048` / 차단 시 `#ff5a3c` | 주황 회전 코어 |
| **그레이즈 링** ⭐ | `#ffd34d` | **게임의 시그니처** |
| 과녁(타겟) | `#57d9ff` | 청록 |
| 보스 | `#ffd34d` | 금색 |
| 총/발사대 | `#3a4670` 바디 + `#8fa8ff` 테두리 | 파랑 |
| 포인트(브랜드) | `#ff7a2c` | 버튼·강조 |

### 톤
네온 글로우, 어두운 배경, **플랫 + 발광**. 사실적 렌더링·그라데이션 남발 금지.
게임 화면이 캔버스 도형이므로 아트도 **같은 언어**를 써야 한다 — 복잡한 일러스트는 이질감이 난다.

### 한 문장 컨셉
> **"금색 링을 아슬아슬하게 스치며 지나가는 한 발."**

PERFECT(그레이즈)가 이 게임의 전부다. 모든 아트가 이 순간을 말해야 한다.

---

## 2. 생성 프롬프트

### ⚠️ 공통 주의
- **한글 텍스트를 이미지로 생성시키지 말 것.** 이미지 모델은 한글을 깨뜨린다.
  "모두의 한방" 레터링은 SVG/벡터로 직접 조판한다(§3).
- 모든 프롬프트 끝에 붙일 공통 꼬리말:
  `flat vector game art, neon glow, dark navy background #0a0c16, no text, no letters, no watermark, centered composition, crisp edges`

---

### P0-1. 앱 아이콘 (가장 급함)

**산출물**: `hanbal_icon_1024.png` (1024×1024, 정사각, 여백 없음)

```
A mobile game app icon on a dark navy background (#0a0c16).
Center: a glowing orange mechanical core disc (#ff8048) with six radial gear
teeth and three horizontal slits across it, lit from inside like hot metal.
Around the core, a thin dashed golden ring (#ffd34d) glowing softly — a
"near-miss" halo, clearly separated from the core by a dark gap.
A single bright white-gold bullet streaks horizontally from the right edge
toward the left, its motion trail grazing the inner edge of the golden ring
without touching the orange core. Small gold sparks where the trail brushes
the ring.
Bottom-left: a small cyan target reticle (#57d9ff) as the bullet's destination.
flat vector game art, neon glow, dark navy background #0a0c16, no text,
no letters, no watermark, centered composition, crisp edges
```

**왜 이 구도인가**: 아이콘 하나로 게임 규칙 전체가 설명된다 —
막는 것(주황 코어), 노리는 것(금색 링), 하는 것(스치는 한 발).

---

### P0-2. 적응형 아이콘 전경 (Android adaptive icon)

**산출물**: `hanbal_icon_foreground_1024.png` (1024×1024, **투명 배경**)

```
Transparent background PNG. Only the subject, no backdrop.
A glowing orange mechanical core disc (#ff8048) with six radial gear teeth
and three horizontal slits, surrounded by a thin dashed golden ring (#ffd34d).
A white-gold bullet with a short motion trail grazes the ring from the right.
The entire subject fits within the central 66% of the canvas (Android adaptive
icon safe zone) with generous empty margin on all four sides.
flat vector game art, neon glow, transparent background, no text, no letters,
no watermark, centered composition, crisp edges
```

**배경 레이어**는 생성하지 말고 단색 `#0a0c16` 으로 처리(안드로이드 `ic_launcher_background.xml`).

---

### P0-3. Play 스토어 피처 그래픽

**산출물**: `hanbal_feature_1024x500.png` (1024×500)

```
A wide banner for a mobile arcade shooting game, 1024x500, dark navy
background (#0a0c16) with a subtle square grid and drifting dust particles.
Composition reads left to right as a single horizontal firing line:
on the far right a small blue cannon turret (#3a4670 body, #8fa8ff outline)
with a muzzle flash; a bright bullet trail streaking leftward along the line;
in the center a large glowing orange gear-like core (#ff8048) ringed by a
dashed golden halo (#ffd34d), the bullet trail threading the gap between core
and halo with gold sparks; on the left a cyan concentric target ring (#57d9ff)
exploding into cyan particles.
Deep purple-to-lava gradient creeping in from the right edge.
Leave the left third relatively empty for a logo to be placed later.
flat vector game art, neon glow, dark navy background #0a0c16, no text,
no letters, no watermark, crisp edges
```

**좌측 1/3을 비우는 이유**: 거기에 §3의 한글 로고를 벡터로 얹는다.

---

### P1-1. 구조물 스프라이트 3종 (테마별)

**산출물**: `hanbal_core_deep.png` / `hanbal_core_void.png` / `hanbal_core_lava.png`
(각 512×512, 투명 배경, 정면·정중앙·회전축 정확히 중심)

```
Transparent background. A single circular mechanical obstacle core, viewed
head-on, perfectly centered, filling 80% of the canvas.
Six radial gear teeth around the rim, three horizontal slits across the face,
a small bright hot center dot. Industrial, heavy, slightly beveled.
Color scheme: {THEME}
Must be rotationally symmetrical enough to spin on its center without wobble.
flat vector game art, neon glow, transparent background, no text, no letters,
no watermark, centered composition, crisp edges
```

`{THEME}` 치환:
- `deep` → `molten orange (#ff8048) body with dark red-brown shadows (#140a06), cool blue rim light`
- `void` → `violet-magenta (#b060ff) body with deep purple shadows (#1a0a2e), pink rim light`
- `lava` → `incandescent red-orange (#ff4a2c) body with black char shadows (#150604), yellow-white hot core`

**제약**: 게임이 `ctx.rotate()`로 돌리므로 **회전 중심 = 이미지 중심**이어야 하고,
상하좌우 여백이 동일해야 한다. 생성 후 반드시 중심 정렬 확인.

---

### P1-2. 총기 아이콘 4종 (현재 이모지 🔫🎯💣⚡ 대체)

**산출물**: `hanbal_gun_revolver.png` 외 3종 (각 256×256, 투명 배경)

```
Transparent background. A single weapon icon for a game UI, side view,
pointing left, centered, filling 85% of the canvas.
{WEAPON}
Consistent chunky flat-vector style across the set, thick outlines,
inner glow on the energy parts.
flat vector game art, neon glow, transparent background, no text, no letters,
no watermark, centered composition, crisp edges
```

| 파일 | `{WEAPON}` |
|---|---|
| `hanbal_gun_revolver` | `A compact revolver-style cannon, warm pale-gold barrel (#fff2a0), balanced and simple, blue-grey body (#3a4670)` |
| `hanbal_gun_sniper` | `A long thin precision rail-sniper with a slim scope, icy blue energy line (#8fd0ff), blue-grey body` |
| `hanbal_gun_cannon` | `A short fat mortar cannon with a wide muzzle, heavy orange energy glow (#ff9a4a), bulky blue-grey body` |
| `hanbal_gun_railgun` | `A sleek futuristic railgun with twin parallel rails and violet arcing lightning between them (#c9a3ff), blue-grey body` |

---

### P1-3. 과녁 / 보스

**산출물**: `hanbal_target.png`, `hanbal_boss.png` (각 512×512, 투명 배경)

```
Transparent background. Concentric circular target reticle viewed head-on,
perfectly centered, filling 80% of canvas: outer glowing ring, dark gap,
inner ring, small bright white bullseye dot. Clean, readable at small size.
Color: {COLOR}
flat vector game art, neon glow, transparent background, no text, no letters,
no watermark, centered composition, crisp edges
```

- `target` → `cyan (#57d9ff) with dark navy gaps (#0a0c16)`
- `boss` → `gold (#ffd34d) with dark gaps, thicker rings, three small red hit-point pips above it (#ff5a6e), slightly menacing`

---

### P2-1. 강화 아이콘 5종 (현재 이모지 ❤️✨🛡️🪙🔥 대체)

**산출물**: `hanbal_up_life/graze/shield/gold/combo.png` (각 192×192, 투명 배경)

```
Transparent background. A single flat game UI upgrade icon, centered,
filling 80% of canvas, thick outline, soft inner glow, no background shape.
{ICON}
Consistent style across the set.
flat vector game art, neon glow, transparent background, no text, no letters,
no watermark, centered composition, crisp edges
```

| 파일 | `{ICON}` |
|---|---|
| `hanbal_up_life` | `A glowing red heart with a small plus sign (#ff5a6e)` |
| `hanbal_up_graze` | `A golden dashed ring with a bullet trail grazing its edge and gold sparks (#ffd34d)` |
| `hanbal_up_shield` | `A mint-green hexagonal energy shield with a bullet deflecting off it (#9fe8c8)` |
| `hanbal_up_gold` | `A stack of glowing gold coins with an upward arrow (#ffd34d)` |
| `hanbal_up_combo` | `A stylized orange flame wrapping around a chain link (#ff7a2c)` |

---

## 3. 한글 로고 (생성 ❌ · 벡터 조판 ⭕)

"모두의 한방"은 **이미지 생성에 맡기지 않는다.** 한글이 깨진다.

직접 조판 사양:
- 서체: 두껍고 각진 고딕 (Black/ExtraBold 웨이트)
- "모두의" — 작게, `#9fb4e8`, 자간 넓게
- "한방" — 크게, `#eafcff`, 글로우 `0 0 10px #ff9a3c, 0 0 26px #ff5a2c`
  (게임 내 `h1` 스타일과 동일하게 — 이미 코드에 있는 값)
- "한방"의 'ㅏ' 세로획 하나를 **탄환 트레일**로 치환하는 것이 아이덴티티 포인트
- 산출: `hanbal_logo.svg` + `hanbal_logo_1024.png`(투명)

---

## 4. 통합 체크리스트 (생성 후 Claude가 수행)

- [ ] `assets/icon-only.png` ← `hanbal_icon_1024.png`
- [ ] `assets/icon-foreground.png` ← `hanbal_icon_foreground_1024.png` (★ 현재 둘이 같은 파일 — 분리해야 함)
- [ ] `icon-512.svg` 교체 또는 PNG 참조로 전환 (`manifest.webmanifest`도 같이)
- [ ] `npx cap sync android` → `mipmap-*` 전 해상도 재생성 확인
- [ ] `ic_launcher_background.xml` 단색 `#0a0c16` 확인
- [ ] `space-title.png`, `space-play.png` 삭제 (Shape Survivor 잔재)
- [ ] 인게임 스프라이트 적용 시: 현재 캔버스 도형 렌더와 **동시 유지 불가** —
      이미지 로드 실패 시 기존 도형으로 폴백하는 경로를 반드시 남길 것
      (OTA 로더가 원격 HTML만 받고 이미지는 상대경로라 404 가능성 있음)
- [ ] 스토어 스크린샷은 생성물이 아니라 **실제 플레이 캡처**로 (심사 규정)

---

## 5. 우선순위

| | 항목 | 이유 |
|---|---|---|
| **P0** | 앱 아이콘 3종 + 피처 그래픽 | 지금 남의 게임 아이콘으로 서비스 중 |
| **P1** | 구조물·과녁·보스·총기 | 게임 화면의 인상을 좌우 |
| **P2** | 강화 아이콘·배경 레이어 | 이모지로도 당장은 동작 |

인게임 스프라이트(P1~P2)는 **파일 용량과 OTA 구조를 먼저 검토**해야 한다.
현재 게임은 단일 HTML 1개로 OTA 배포되므로, 이미지를 쓰려면
① 별도 호스팅 경로 + 404 폴백, 또는 ② base64 인라인(용량 급증) 중 선택해야 한다.
