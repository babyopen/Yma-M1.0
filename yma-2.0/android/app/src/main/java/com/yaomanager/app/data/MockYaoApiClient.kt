package com.yaomanager.app.data

import com.yaomanager.app.model.InventoryBatch
import com.yaomanager.app.model.LoginMethod
import com.yaomanager.app.model.PrinterDevice
import com.yaomanager.app.model.RecipeItem
import com.yaomanager.app.model.UserProfile

interface YaoApiClient {
    suspend fun fetchRecipes(keyword: String = ""): List<RecipeItem>
    suspend fun fetchInventoryBatches(): List<InventoryBatch>
    suspend fun fetchPrinters(): List<PrinterDevice>
    suspend fun login(method: LoginMethod, identifier: String, secret: String): UserProfile
    suspend fun submitLabelPrint(itemName: String, shelfLifeHours: Int, printerSn: String): String
    suspend fun exportUserData(): String
    suspend fun deleteAccount()
}

/**
 * 默认 Mock 接口层：生产环境请替换为 HTTPS 客户端，
 * 飞鹅 Open_printLabelMsg 打印签名必须放在服务端代理完成。
 */
class MockYaoApiClient : YaoApiClient {
    override suspend fun fetchRecipes(keyword: String): List<RecipeItem> {
        val all = listOf(
            RecipeItem(
                id = "rcp-001",
                name = "霸气四季春奶盖",
                category = "原叶鲜茶",
                isPublic = true,
                prepMinutes = 3,
                shelfLifeHours = 4,
                yieldSpec = "500ml / 中杯",
                ingredients = listOf("四季春茶汤 200ml", "冰块 150g", "蔗糖 20g", "海盐奶盖 45g"),
                steps = listOf("摇壶加入冰块与蔗糖", "倒入四季春茶汤摇匀 12 下", "出品杯表层铺满海盐奶盖")
            ),
            RecipeItem(
                id = "rcp-002",
                name = "黑糖厚乳珍珠",
                category = "波波牛乳",
                isPublic = true,
                prepMinutes = 4,
                shelfLifeHours = 3,
                yieldSpec = "500ml / 中杯",
                ingredients = listOf("黑糖珍珠 80g", "厚乳 60ml", "鲜牛奶 180ml", "黑糖挂壁浆 15g"),
                steps = listOf("黑糖浆沿杯壁旋转挂壁", "加入温热黑糖珍珠", "倒入冰块、厚乳与鲜牛奶")
            )
        )
        val trimmed = keyword.trim()
        return if (trimmed.isEmpty()) all else all.filter {
            it.name.contains(trimmed, ignoreCase = true) || it.category.contains(trimmed, ignoreCase = true)
        }
    }

    override suspend fun fetchInventoryBatches(): List<InventoryBatch> = listOf(
        InventoryBatch("bat-102", "黑糖珍珠（已焖）", "BZ-20261223-B", "1.5 kg", "吧台保温锅", -0.5),
        InventoryBatch("bat-101", "四季春茶汤（已煮）", "SC-20261223-A", "3.2 L", "吧台保温桶 1 号", 2.0),
        InventoryBatch("bat-103", "海盐芝士奶盖", "NG-20261223-C", "2.0 L", "冷藏操作台", 18.0)
    ).sortedBy { it.remainingHours }

    override suspend fun fetchPrinters(): List<PrinterDevice> = listOf(
        PrinterDevice("prt-01", "吧台效期机-1号", "FEIE-****-0088", true)
    )

    override suspend fun login(method: LoginMethod, identifier: String, secret: String): UserProfile =
        UserProfile(
            id = "usr-demo-01",
            displayName = "林店长",
            storeName = "摇管理示例门店",
            loginMethod = method,
            maskedIdentifier = if (method == LoginMethod.WECHAT) "微信授权用户" else identifier
        )

    override suspend fun submitLabelPrint(itemName: String, shelfLifeHours: Int, printerSn: String): String =
        "MOCK-JOB-8821 ($itemName · ${shelfLifeHours}h -> $printerSn)"

    override suspend fun exportUserData(): String =
        """{"app":"摇管理","exportedAt":"2026-12-23","recipesCount":2}"""

    override suspend fun deleteAccount() = Unit
}
