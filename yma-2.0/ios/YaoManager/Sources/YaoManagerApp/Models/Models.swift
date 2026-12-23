import Foundation

public enum LoginMethod: String, CaseIterable, Identifiable, Codable {
    case phone
    case email
    case wechat

    public var id: String { rawValue }

    public var displayName: String {
        switch self {
        case .phone: return "手机号"
        case .email: return "邮箱"
        case .wechat: return "微信"
        }
    }
}

public struct UserProfile: Identifiable, Codable, Equatable {
    public let id: String
    public let displayName: String
    public let storeName: String
    public let loginMethod: LoginMethod
    public let maskedIdentifier: String

    public init(
        id: String,
        displayName: String,
        storeName: String,
        loginMethod: LoginMethod,
        maskedIdentifier: String
    ) {
        self.id = id
        self.displayName = displayName
        self.storeName = storeName
        self.loginMethod = loginMethod
        self.maskedIdentifier = maskedIdentifier
    }
}

public struct RecipeItem: Identifiable, Codable, Equatable {
    public let id: String
    public let name: String
    public let category: String
    public let isPublic: Bool
    public let prepMinutes: Int
    public let shelfLifeHours: Int
    public let yieldSpec: String
    public let ingredients: [String]
    public let steps: [String]
}

public enum ExpiryStatus: String, Equatable {
    case normal
    case expiringSoon
    case expired

    public var label: String {
        switch self {
        case .normal: return "正常"
        case .expiringSoon: return "临期预警"
        case .expired: return "已过期"
        }
    }
}

public struct InventoryBatch: Identifiable, Codable, Equatable {
    public let id: String
    public let materialName: String
    public let batchCode: String
    public let quantityText: String
    public let storageLocation: String
    public let openedAt: Date
    public let expiresAt: Date

    public init(
        id: String,
        materialName: String,
        batchCode: String,
        quantityText: String,
        storageLocation: String,
        openedAt: Date,
        expiresAt: Date
    ) {
        self.id = id
        self.materialName = materialName
        self.batchCode = batchCode
        self.quantityText = quantityText
        self.storageLocation = storageLocation
        self.openedAt = openedAt
        self.expiresAt = expiresAt
    }

    public func expiryStatus(relativeTo now: Date = Date()) -> ExpiryStatus {
        let remaining = expiresAt.timeIntervalSince(now)
        if remaining <= 0 {
            return .expired
        } else if remaining <= 4 * 3600 {
            return .expiringSoon
        } else {
            return .normal
        }
    }
}

public struct PrinterDevice: Identifiable, Codable, Equatable {
    public let id: String
    public let name: String
    public let maskedSn: String
    public let isOnline: Bool
}

public struct LabelPrintRequest: Codable, Equatable {
    public let printerSn: String
    public let itemName: String
    public let openedAt: Date
    public let expiresAt: Date
    public let operatorName: String
    public let copies: Int
}

public enum LoadState<Value: Equatable>: Equatable {
    case idle
    case loading
    case loaded(Value)
    case empty(String)
    case failed(String)
}
