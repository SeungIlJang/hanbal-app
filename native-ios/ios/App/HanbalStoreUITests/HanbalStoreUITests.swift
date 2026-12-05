import XCTest
final class HanbalStoreUITests: XCTestCase {
    private var app: XCUIApplication!
    override func setUpWithError() throws {
        continueAfterFailure = false
        app = XCUIApplication(bundleIdentifier: "com.moduseries.hanbal")
        app.terminate()
        app.launchArguments = ["-AppleLanguages", "(ko)", "-AppleLocale", "ko_KR"]
        app.launch()
        XCTAssertTrue(app.buttons["시작"].waitForExistence(timeout: 25))
    }
    private func button(_ text: String) -> XCUIElement {
        app.buttons.matching(NSPredicate(format: "label CONTAINS %@", text)).firstMatch
    }
    private func shot(_ name: String) {
        let a = XCTAttachment(screenshot: app.screenshot()); a.name = name; a.lifetime = .keepAlways; add(a)
        if name == "hanbal-gameplay" {
            let screen = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            screen.name = "hanbal-system-screen"; screen.lifetime = .keepAlways; add(screen)
        }
    }
    private func begin() {
        app.buttons["시작"].tap()
        if app.buttons["다음"].waitForExistence(timeout: 2) {
            app.buttons["다음"].tap(); app.buttons["다음"].tap()
            XCTAssertTrue(app.buttons["시작하기"].waitForExistence(timeout: 3)); app.buttons["시작하기"].tap()
        }
        XCTAssertFalse(app.buttons["시작"].isHittable)
    }
    private func shootUntilOver() {
        let retry = app.buttons["다시하기"]
        for _ in 0..<55 {
            if retry.exists && retry.isHittable { break }
            app.coordinate(withNormalizedOffset: CGVector(dx: 0.78, dy: 0.59)).tap()
            _ = retry.waitForExistence(timeout: 0.45)
        }
        XCTAssertTrue(retry.waitForExistence(timeout: 5), "Actual shots must eventually reach a result, without developer hooks")
    }
    func testTitleTabsAndTutorialFrame() {
        let title = app.staticTexts["모두의 한방"]
        XCTAssertTrue(title.exists); XCTAssertTrue(app.frame.contains(title.frame), "Title must be entirely on screen")
        shot("hanbal-title")
        app.buttons["강화"].tap()
        XCTAssertTrue(app.staticTexts["보호막"].waitForExistence(timeout: 3))
        app.buttons["무기"].tap()
        XCTAssertTrue(app.staticTexts["리볼버"].exists)
        button("조작법 다시 보기").tap()
        for heading in ["화면을 탭하면 발사", "구조물의 틈을 노리세요", "스치면 PERFECT · 점수 2배"] {
            let h = app.staticTexts[heading]; XCTAssertTrue(h.waitForExistence(timeout: 3)); XCTAssertTrue(app.frame.contains(h.frame))
            if heading != "스치면 PERFECT · 점수 2배" { app.buttons["다음"].tap() }
        }
        app.buttons["닫기"].tap()
        let privacy = app.links["개인정보처리방침"]
        for _ in 0..<6 {
            if privacy.exists && privacy.isHittable { break }
            let a = app.coordinate(withNormalizedOffset: CGVector(dx: 0.98, dy: 0.85))
            a.press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.98, dy: 0.3)))
        }
        XCTAssertTrue(privacy.isHittable); XCTAssertTrue(app.links["지원"].exists)
    }
    func testResultsBonusAndNicknamePersistence() {
        begin(); shootUntilOver(); shot("hanbal-results")
        XCTAssertFalse(button("광고 보고").exists)
        button("점수 2배 받기").tap()
        XCTAssertTrue(app.staticTexts["점수 ×2!"].waitForExistence(timeout: 3))
        button("이름").tap()
        let input = app.textFields.firstMatch
        XCTAssertTrue(input.waitForExistence(timeout: 5)); input.tap()
        let old = (input.value as? String) ?? ""
        input.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: old.count) + "Pilot01")
        let ok = app.buttons.matching(NSPredicate(format: "label IN %@", ["확인", "OK", "Ok"])).firstMatch
        XCTAssertTrue(ok.waitForExistence(timeout: 3)); ok.tap()
        XCTAssertTrue(app.staticTexts["Pilot01"].waitForExistence(timeout: 5))
        button("부활하기").tap()
        XCTAssertFalse(app.buttons["다시하기"].isHittable)
        shootUntilOver()
        XCTAssertFalse(button("점수 2배 받기").isHittable, "Per-run bonus remains consumed after revive")
        app.terminate(); app.launch(); XCTAssertTrue(app.buttons["시작"].waitForExistence(timeout: 20))
        begin(); shootUntilOver()
        XCTAssertTrue(app.staticTexts["Pilot01"].waitForExistence(timeout: 5), "Local name must survive a native restart")
    }
    func testActualTouchGameplayCapture() {
        begin()
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.6)).tap()
        XCTAssertEqual(app.state, .runningForeground)
        XCTAssertFalse(app.buttons["시작"].isHittable)
        XCTAssertFalse(app.buttons["다시하기"].isHittable)
        shot("hanbal-gameplay")
    }
}
