import Foundation

public enum APIError: LocalizedError, Equatable {
    case networkUnavailable
    case timeout
    case unauthorized
    case serverError(String)
    case insecureScheme

    public var errorDescription: String? {
        switch self {
        case .networkUnavailable: return "网络异常，请检查连接后重试"
        case .timeout: return "请求超时，请稍后重试"
        case .unauthorized: return "登录已过期，请重新登录"
        case .serverError(let msg): return msg
        case .insecureScheme: return "仅允许 HTTPS 安全连接"
        }
    }
}

public protocol APIClientProtocol {
    func fetchRecipes(keyword: String) async throws -> [RecipeItem]
    func fetchInventoryBatches() async throws -> [InventoryBatch]
    func fetchPrinters() async throws -> [PrinterDevice]
    func login(method: LoginMethod, identifier: String, secret: String) async throws -> (token: String, user: UserProfile)
    func bindFeiePrinter(sn: String, name: String, key: String) async throws -> PrinterDevice
    func submitLabelPrint(_ request: LabelPrintRequest) async throws -> String
    func reportRecipeNote(recipeId: String, reason: String) async throws
    func exportUserData() async throws -> String
    func deleteAccount() async throws
}

/// 默认 Mock 接口层，便于无后端环境下本地编译、预览与单元测试
public final class MockAPIClient: APIClientProtocol {
    public var shouldSimulateError: Bool = false
    public var shouldSimulateEmpty: Bool = false

    public init() {}

    private func simulateLatency() async throws {
        try await Task.sleep(nanoseconds: 250_000_000)
        if shouldSimulateError {
            throw APIError.networkUnavailable
        }
    }

    public func fetchRecipes(keyword: String) async throws -> [RecipeItem] {
        try await simulateLatency()
        if shouldSimulateEmpty { return [] }
        let items = [
            RecipeItem(
                id: "rcp-001",
                name: "霸气四季春奶盖",
                category: "原叶鲜茶",
                isPublic: true,
                prepMinutes: 3,
                shelfLifeHours: 4,
                yieldSpec: "500ml / 中杯",
                ingredients: ["四季春茶汤 200ml", "冰块 150g", "蔗糖 20g", "海盐奶盖 45g"],
                steps: ["摇壶加入冰块与蔗糖", "倒入四季春茶汤摇匀 12 下", "出品杯表层铺满海盐奶盖"]
            ),
            RecipeItem(
                id: "rcp-002",
                name: "黑糖厚乳珍珠",
                category: "波波牛乳",
                isPublic: true,
                prepMinutes: 4,
                shelfLifeHours: 3,
                yieldSpec: "500ml / 中杯",
                ingredients: ["黑糖珍珠 80g", "厚乳 60ml", "鲜牛奶 180ml", "黑糖挂壁浆 15g"],
                steps: ["黑糖浆沿杯壁旋转挂壁", "加入温热黑糖珍珠", "倒入冰块、厚乳与鲜牛奶"]
            )
        ]
        let trimmed = keyword.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return items }
        return items.filter { $0.name.localizedCaseInsensitiveContains(trimmed) || $0.category.localizedCaseInsensitiveContains(trimmed) }
    }

    public func fetchInventoryBatches() async throws -> [InventoryBatch] {
        try await simulateLatency()
        if shouldSimulateEmpty { return [] }
        let now = Date()
        return [
            InventoryBatch(
                id: "bat-101",
                materialName: "四季春茶汤（已煮）",
                batchCode: "SC-20261223-A",
                quantityText: "3.2 L",
                storageLocation: "吧台保温桶 1 号",
                openedAt: now.addingTimeInterval(-2 * 3600),
                expiresAt: now.addingTimeInterval(2 * 3600)
            ),
            InventoryBatch(
                id: "bat-102",
                materialName: "黑糖珍珠（已焖）",
                batchCode: "BZ-20261223-B",
                quantityText: "1.5 kg",
                storageLocation: "吧台保温锅",
                openedAt: now.addingTimeInterval(-3.5 * 3600),
                expiresAt: now.addingTimeInterval(-0.5 * 3600)
            ),
            InventoryBatch(
                id: "bat-103",
                materialName: "海盐芝士奶盖",
                batchCode: "NG-20261223-C",
                quantityText: "2.0 L",
                storageLocation: "冷藏操作台",
                openedAt: now.addingTimeInterval(-6 * 3600),
                expiresAt: now.addingTimeInterval(18 * 3600)
            )
        ].sorted { $0.expiresAt < $1.expiresAt } // FEFO 先到期先出
    }

    public func fetchPrinters() async throws -> [PrinterDevice] {
        try await simulateLatency()
        return [
            PrinterDevice(id: "prt-01", name: "吧台效期机-1号", maskedSn: "FEIE-****-0088", isOnline: true)
        ]
    }

    public func login(method: LoginMethod, identifier: String, secret: String) async throws -> (token: String, user: UserProfile) {
        try await simulateLatency()
        let masked: String
        switch method {
        case .phone:
            masked = identifier.count >= 7 ? String(identifier.prefix(3)) + "****" + String(identifier.suffix(4)) : "138****8000"
        case .email:
            masked = identifier.isEmpty ? "demo@yaomanager.app" : identifier
        case .wechat:
            masked = "微信授权用户"
        }
        let user = UserProfile(
            id: "usr-demo-01",
            displayName: "林店长",
            storeName: "摇管理示例门店",
            loginMethod: method,
            maskedIdentifier: masked
        )
        return ("mock-jwt-token-\(method.rawValue)", user)
    }

    public func bindFeiePrinter(sn: String, name: String, key: String) async throws -> PrinterDevice {
        try await simulateLatency()
        let suffix = sn.suffix(4)
        return PrinterDevice(
            id: UUID().uuidString,
            name: name.isEmpty ? "新飞鹅标签机" : name,
            maskedSn: "FEIE-****-\(suffix)",
            isOnline: true
        )
    }

    public func submitLabelPrint(_ request: LabelPrintRequest) async throws -> String {
        try await simulateLatency()
        return "MOCK-JOB-\(Int.random(in: 1000...9999))"
    }

    public func reportRecipeNote(recipeId: String, reason: String) async throws {
        try await simulateLatency()
    }

    public func exportUserData() async throws -> String {
        try await simulateLatency()
        return "{\"app\":\"摇管理\",\"exportedAt\":\"2026-12-23\",\"recipesCount\":2}"
    }

    public func deleteAccount() async throws {
        try await simulateLatency()
    }
}
