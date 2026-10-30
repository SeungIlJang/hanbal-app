# 모두의 한방 — 릴리스 AAB 빌드 인수인계

> 이 문서는 **다른 PC에서 AAB를 빌드할 담당자/에이전트**를 위한 것이다.
> 대상 커밋: `main` (3970411 이상). 레포: https://github.com/SeungIlJang/hanbal-app

---

## 0. 가장 먼저 — 키스토어 확인

`com.moduseries.hanbal`은 **이미 Play에 올라가 있는 앱**이다.

> **기존 릴리스에 썼던 키스토어와 같은 키로 서명해야 한다.**
> 다른 키로 서명하면 Play 콘솔이 업로드를 거부한다. 복구 불가에 가까우니
> 빌드 시작 전에 키스토어부터 확보할 것.

Play App Signing(구글이 서명키를 보관)을 쓰고 있다면 업로드 키만 맞으면 된다.
어느 쪽인지 모르면 **빌드하지 말고 먼저 확인**하라.

---

## 1. 빌드 절차

```bash
git clone https://github.com/SeungIlJang/hanbal-app.git
cd hanbal-app
npm install
npx cap sync android          # ← 이게 빠지면 웹 자산 없는 빈 앱이 나온다
```

### ⚠ `npm run sync` / `npm run copyweb`은 쓰지 마라

`copyweb`은 **형제 디렉터리의 `../games/hanbal.html`**을 `www/game.html`로
복사하는 스크립트다. `games` 레포가 옆에 없는 머신에서는 원본이 없다고
에러를 던지며 멈춘다(조용히 빈 www를 만들지는 않는다).

레포에 커밋된 `www/`가 이미 최신이므로 **`npx cap sync android`만 돌리면 된다.**

### 로컬 전용 파일 2개 (gitignore 대상 — 직접 만들어야 함)

`android/local.properties`
```
sdk.dir=C\:\\Users\\<사용자>\\AppData\\Local\\Android\\Sdk
```

`android/keystore.properties`
```
storeFile=<키스토어 절대경로 .jks>
storePassword=<비밀번호>
keyAlias=<별칭>
keyPassword=<비밀번호>
```
이 파일이 없으면 `signingConfigs.release`가 비어서 **서명 없이** 빌드된다
(`android/app/build.gradle`이 파일 존재를 검사해 조용히 건너뛴다).
빌드가 성공해도 업로드가 안 되므로 반드시 확인할 것.

### 빌드

```bash
cd android
./gradlew bundleRelease
```

결과물: `android/app/build/outputs/bundle/release/app-release.aab`

---

## 2. 업로드 전 검증 체크리스트

```bash
# 웹 자산이 들어갔는지 — cap sync 누락이 가장 흔한 실수
ls android/app/src/main/assets/public/index.html      # OTA 로더
ls android/app/src/main/assets/public/game.html       # 오프라인 폴백
ls android/app/src/main/assets/public/assets/hanbal/  # PNG 14개
```

- [ ] `assets/public/`에 위 3가지가 전부 있다
- [ ] 런처 아이콘이 **주황 기어 코어 + 금색 점선 링 + 스쳐가는 탄환**이다
      (파란 삼각형 우주선이면 이전 게임 아이콘이 남은 것 — 잘못된 빌드다)
- [ ] `versionCode 6`, `versionName 2.0` — **이미 설정돼 있다. 또 올리지 마라.**
- [ ] `applicationId`가 `com.moduseries.hanbal`이다
- [ ] AAB가 서명돼 있다

---

## 3. 미리 알아둘 것

### namespace 불일치는 의도된 것이다

`android/app/build.gradle`의 `namespace`가 `com.moduseries.shapesurvivor`로
남아 있고 `MainActivity`도 그 패키지에 있다. 이전 프로젝트에서 재활용한 흔적인데,
**고치지 마라.** 고치려면 패키지 이동이 필요하고 빌드 검증이 따라야 하는데
출시 직전에 할 일이 아니다. 실제로 배포되는 식별자는 `applicationId`이고
그건 이미 `com.moduseries.hanbal`로 맞다. 동작·스토어 등록·업데이트에 영향 없다.

### 광고가 실광고다

`AD_USE_TEST=false`이고 실제 AdMob 광고 단위 ID가 들어가 있다.
**테스트 중에 본인이 광고를 클릭하지 마라 — 계정 정지 사유다.**
광고 동작을 봐야 하면 AdMob 콘솔에서 테스트 기기를 등록해서 쓸 것.

### 이 빌드가 실제로 바꾸는 것은 작다

이 앱은 **OTA 구조**다. `www/index.html`이 매 실행마다
`https://seungiljang.github.io/games/hanbal.html`을 받아 실행한다.
즉 게임 내용은 앱 업데이트 없이 이미 최신이다.

새 AAB가 바꾸는 것:
- 앱 아이콘 (이전 게임 아이콘 → 모두의 한방)
- 앱 이름 표기
- **오프라인 폴백**(`www/game.html`)이 최신 버전으로 — 네트워크 없이 첫 실행할 때만 쓰임

게임플레이 변경(슬롯·게이트 구조물, 인게임 아트, 화면 개편)은 이미 라이브다.

### 릴리스 노트 초안

```
· 새 앱 아이콘
· 구조물 3종 체계 — 피해 가기 / 가운데 통과 / 통로 하나
· 인게임 아트 적용
· 시작·결과 화면 개편
```

---

## 4. 막히면

- `cap sync`가 실패 → `npm install`부터 다시. Capacitor 6.x, Node 18+ 필요
- 서명 오류 → `keystore.properties` 경로가 절대경로인지, 백슬래시 이스케이프됐는지 확인
- `assets/public/`이 비어 있음 → `npx cap sync android` 재실행
- 그 외 → 이 레포의 `ART-SPEC.md`에 에셋 규격과 통합 구조가 정리돼 있다
