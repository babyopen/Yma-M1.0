package com.yaomanager.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.yaomanager.app.data.MockYaoApiClient
import com.yaomanager.app.model.InventoryBatch
import com.yaomanager.app.model.LoginMethod
import com.yaomanager.app.model.PrinterDevice
import com.yaomanager.app.model.RecipeItem
import com.yaomanager.app.model.UiState
import com.yaomanager.app.model.UserProfile
import com.yaomanager.app.ui.theme.YaoManagerTheme
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            YaoManagerTheme {
                YaoManagerApp()
            }
        }
    }
}

@Composable
fun YaoManagerApp() {
    val api = remember { MockYaoApiClient() }
    val scope = rememberCoroutineScope()

    var selectedTab by remember { mutableIntStateOf(0) }
    var privacyAccepted by remember { mutableStateOf(false) }
    var currentUser by remember { mutableStateOf<UserProfile?>(null) }
    var statusMessage by remember { mutableStateOf<String?>(null) }
    var recipesState by remember { mutableStateOf<UiState<List<RecipeItem>>>(UiState.Loading) }
    var inventoryState by remember { mutableStateOf<UiState<List<InventoryBatch>>>(UiState.Loading) }
    var printers by remember { mutableStateOf<List<PrinterDevice>>(emptyList()) }

    fun loadAll() {
        scope.launch {
            recipesState = UiState.Loading
            inventoryState = UiState.Loading
            runCatching {
                val recipes = api.fetchRecipes()
                recipesState = if (recipes.isEmpty()) UiState.Empty("暂无公开配方") else UiState.Content(recipes)
                val batches = api.fetchInventoryBatches()
                inventoryState = if (batches.isEmpty()) UiState.Empty("暂无仓库批次记录") else UiState.Content(batches)
                printers = api.fetchPrinters()
            }.onFailure { err ->
                recipesState = UiState.Error(err.message ?: "网络异常，请重试")
                inventoryState = UiState.Error(err.message ?: "网络异常，请重试")
            }
        }
    }

    LaunchedEffect(Unit) { loadAll() }

    if (!privacyAccepted) {
        AlertDialog(
            onDismissRequest = {},
            title = { Text("隐私政策与数据说明") },
            text = {
                Text("摇管理仅在您同意后处理账号、门店效期与飞鹅打印机绑定数据。敏感凭证保存在系统 Keystore 中；未登录时仍可浏览公开奶茶配方。")
            },
            confirmButton = {
                Button(onClick = { privacyAccepted = true }) {
                    Text("同意并继续")
                }
            }
        )
    }

    val tabs = listOf("配方", "仓库效期", "效期贴", "我的")

    Scaffold(
        bottomBar = {
            NavigationBar {
                tabs.forEachIndexed { index, title ->
                    NavigationBarItem(
                        selected = selectedTab == index,
                        onClick = { selectedTab = index },
                        icon = {},
                        label = { Text(title) }
                    )
                }
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(16.dp)
        ) {
            statusMessage?.let { msg ->
                Card(modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(msg, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                        TextButton(onClick = { statusMessage = null }) { Text("关闭") }
                    }
                }
            }

            when (selectedTab) {
                0 -> StateView(recipesState, onRetry = ::loadAll) { recipes ->
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(recipes) { recipe ->
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Column(modifier = Modifier.padding(14.dp)) {
                                    Text(recipe.name, style = MaterialTheme.typography.titleMedium)
                                    Text(
                                        "${recipe.category} · ${recipe.yieldSpec} · 效期 ${recipe.shelfLifeHours}h",
                                        style = MaterialTheme.typography.bodySmall
                                    )
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text("配料：${recipe.ingredients.joinToString("、")}", style = MaterialTheme.typography.bodyMedium)
                                }
                            }
                        }
                    }
                }

                1 -> StateView(inventoryState, onRetry = ::loadAll) { batches ->
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(batches) { batch ->
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Row(
                                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column {
                                        Text(batch.materialName, style = MaterialTheme.typography.titleMedium)
                                        Text("${batch.quantityText} · ${batch.storageLocation}", style = MaterialTheme.typography.bodySmall)
                                        Text("批次：${batch.batchCode}", style = MaterialTheme.typography.bodySmall)
                                    }
                                    Text(batch.expiryStatus().label, style = MaterialTheme.typography.labelMedium)
                                }
                            }
                        }
                    }
                }

                2 -> {
                    var itemName by remember { mutableStateOf("四季春茶汤") }
                    val sn = printers.firstOrNull()?.maskedSn ?: "FEIE-****-0088"
                    Text("飞鹅云打印机绑定（$sn）", style = MaterialTheme.typography.titleMedium)
                    Spacer(modifier = Modifier.height(12.dp))
                    OutlinedTextField(
                        value = itemName,
                        onValueChange = { itemName = it },
                        label = { Text("原料 / 茶汤名称") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Button(
                        onClick = {
                            if (currentUser == null) {
                                statusMessage = "请先登录后再提交效期贴打印任务"
                            } else {
                                scope.launch {
                                    statusMessage = "已提交：" + api.submitLabelPrint(itemName, 4, sn)
                                }
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("发送飞鹅效期贴打印任务")
                    }
                }

                3 -> {
                    if (currentUser == null) {
                        Text("登录摇管理（未登录可浏览公开配方）", style = MaterialTheme.typography.titleMedium)
                        Spacer(modifier = Modifier.height(12.dp))
                        LoginMethod.entries.forEach { method ->
                            Button(
                                onClick = {
                                    scope.launch {
                                        currentUser = api.login(method, "demo", "123456")
                                        statusMessage = "已通过${method.label}登录"
                                    }
                                },
                                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)
                            ) {
                                Text("使用${method.label}登录（Mock）")
                            }
                        }
                    } else {
                        val user = currentUser!!
                        Text("门店：${user.storeName}", style = MaterialTheme.typography.titleMedium)
                        Text("操作员：${user.displayName}（${user.loginMethod.label}）")
                        Spacer(modifier = Modifier.height(12.dp))
                        OutlinedButton(
                            onClick = {
                                scope.launch { statusMessage = "导出结果：${api.exportUserData()}" }
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) { Text("导出个人数据（JSON）") }
                        Spacer(modifier = Modifier.height(8.dp))
                        OutlinedButton(
                            onClick = {
                                scope.launch {
                                    api.deleteAccount()
                                    currentUser = null
                                    statusMessage = "账号与个人数据已申请删除"
                                }
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) { Text("删除账号与个人数据") }
                        Spacer(modifier = Modifier.height(8.dp))
                        TextButton(onClick = { currentUser = null }) { Text("退出登录") }
                    }
                }
            }
        }
    }
}

@Composable
private fun <T> StateView(
    state: UiState<T>,
    onRetry: () -> Unit,
    content: @Composable (T) -> Unit
) {
    when (state) {
        UiState.Loading -> Column(
            modifier = Modifier.fillMaxSize(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            CircularProgressIndicator()
            Spacer(modifier = Modifier.height(8.dp))
            Text("正在加载...")
        }
        is UiState.Empty -> Column(
            modifier = Modifier.fillMaxSize(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(state.message)
            TextButton(onClick = onRetry) { Text("重新加载") }
        }
        is UiState.Error -> Column(
            modifier = Modifier.fillMaxSize(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(state.message)
            Button(onClick = onRetry) { Text("重试") }
        }
        is UiState.Content -> content(state.data)
    }
}
