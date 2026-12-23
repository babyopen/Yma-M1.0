package com.yaomanager.app.model

enum class LoginMethod(val label: String) {
    PHONE("手机号"),
    EMAIL("邮箱"),
    WECHAT("微信")
}

data class UserProfile(
    val id: String,
    val displayName: String,
    val storeName: String,
    val loginMethod: LoginMethod,
    val maskedIdentifier: String
)

data class RecipeItem(
    val id: String,
    val name: String,
    val category: String,
    val isPublic: Boolean,
    val prepMinutes: Int,
    val shelfLifeHours: Int,
    val yieldSpec: String,
    val ingredients: List<String>,
    val steps: List<String>
)

enum class ExpiryStatus(val label: String) {
    NORMAL("正常"),
    EXPIRING_SOON("临期预警"),
    EXPIRED("已过期")
}

data class InventoryBatch(
    val id: String,
    val materialName: String,
    val batchCode: String,
    val quantityText: String,
    val storageLocation: String,
    val remainingHours: Double
) {
    fun expiryStatus(): ExpiryStatus = when {
        remainingHours <= 0.0 -> ExpiryStatus.EXPIRED
        remainingHours <= 4.0 -> ExpiryStatus.EXPIRING_SOON
        else -> ExpiryStatus.NORMAL
    }
}

data class PrinterDevice(
    val id: String,
    val name: String,
    val maskedSn: String,
    val isOnline: Boolean
)

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Content<T>(val data: T) : UiState<T>
    data class Empty(val message: String) : UiState<Nothing>
    data class Error(val message: String) : UiState<Nothing>
}
