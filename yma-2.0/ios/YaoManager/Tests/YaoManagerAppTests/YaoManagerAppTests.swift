import XCTest
@testable import YaoManagerApp

final class YaoManagerAppTests: XCTestCase {
    func testInventoryExpiryStatusClassification() {
        let now = Date()
        let expired = InventoryBatch(
            id: "1", materialName: "黑糖珍珠", batchCode: "B1",
            quantityText: "1kg", storageLocation: "保温锅",
            openedAt: now.addingTimeInterval(-4 * 3600),
            expiresAt: now.addingTimeInterval(-60)
        )
        let soon = InventoryBatch(
            id: "2", materialName: "四季春茶汤", batchCode: "B2",
            quantityText: "2L", storageLocation: "保温桶",
            openedAt: now.addingTimeInterval(-2 * 3600),
            expiresAt: now.addingTimeInterval(2 * 3600)
        )
        let normal = InventoryBatch(
            id: "3", materialName: "海盐奶盖", batchCode: "B3",
            quantityText: "2L", storageLocation: "冷藏台",
            openedAt: now,
            expiresAt: now.addingTimeInterval(12 * 3600)
        )

        XCTAssertEqual(expired.expiryStatus(relativeTo: now), .expired)
        XCTAssertEqual(soon.expiryStatus(relativeTo: now), .expiringSoon)
        XCTAssertEqual(normal.expiryStatus(relativeTo: now), .normal)
    }

    func testMockRecipesFilterByKeyword() async throws {
        let api = MockAPIClient()
        let matched = try await api.fetchRecipes(keyword: "四季春")
        XCTAssertEqual(matched.count, 1)
        XCTAssertEqual(matched.first?.id, "rcp-001")
    }
}
