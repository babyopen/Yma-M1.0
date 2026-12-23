import SwiftUI

@MainActor
public final class YaoAppViewModel: ObservableObject {
    @Published public var currentUser: UserProfile?
    @Published public var privacyAccepted: Bool = false
    @Published public var showPrivacySheet: Bool = true
    @Published public var recipesState: LoadState<[RecipeItem]> = .idle
    @Published public var inventoryState: LoadState<[InventoryBatch]> = .idle
    @Published public var printers: [PrinterDevice] = []
    @Published public var keyword: String = ""
    @Published public var statusBanner: String?

    public let api: APIClientProtocol
    private let tokenStore: SecureTokenStoring

    public init(api: APIClientProtocol = MockAPIClient(), tokenStore: SecureTokenStoring = KeychainStore()) {
        self.api = api
        self.tokenStore = tokenStore
    }

    public func loadRecipes() async {
        recipesState = .loading
        do {
            let list = try await api.fetchRecipes(keyword: keyword)
            recipesState = list.isEmpty ? .empty("暂无匹配配方，可清空搜索词重试") : .loaded(list)
        } catch {
            recipesState = .failed(error.localizedDescription)
        }
    }

    public func loadInventory() async {
        inventoryState = .loading
        do {
            let list = try await api.fetchInventoryBatches()
            inventoryState = list.isEmpty ? .empty("仓库暂无原料批次记录") : .loaded(list)
            printers = try await api.fetchPrinters()
        } catch {
            inventoryState = .failed(error.localizedDescription)
        }
    }

    public func login(method: LoginMethod, identifier: String, secret: String) async {
        do {
            let result = try await api.login(method: method, identifier: identifier, secret: secret)
            tokenStore.saveToken(result.token, account: result.user.id)
            currentUser = result.user
            statusBanner = "已通过\(method.displayName)登录"
        } catch {
            statusBanner = error.localizedDescription
        }
    }

    public func logout() {
        if let id = currentUser?.id {
            tokenStore.deleteToken(account: id)
        }
        currentUser = nil
    }

    public func printExpiryLabel(itemName: String, shelfLifeHours: Int) async {
        guard currentUser != nil else {
            statusBanner = "请先登录后再绑定打印机或打印效期贴"
            return
        }
        let sn = printers.first?.maskedSn ?? "FEIE-****-0088"
        let now = Date()
        let request = LabelPrintRequest(
            printerSn: sn,
            itemName: itemName,
            openedAt: now,
            expiresAt: now.addingTimeInterval(Double(shelfLifeHours) * 3600),
            operatorName: currentUser?.displayName ?? "门店员工",
            copies: 1
        )
        do {
            let jobId = try await api.submitLabelPrint(request)
            statusBanner = "已提交飞鹅打印任务：\(jobId)"
        } catch {
            statusBanner = "打印失败：\(error.localizedDescription)"
        }
    }
}

public struct RootTabView: View {
    @StateObject private var vm = YaoAppViewModel()

    public init() {}

    public var body: some View {
        TabView {
            RecipeListView(vm: vm)
                .tabItem {
                    Label("配方", systemImage: "book.closed")
                }

            InventoryListView(vm: vm)
                .tabItem {
                    Label("仓库效期", systemImage: "shippingbox")
                }

            ExpiryLabelView(vm: vm)
                .tabItem {
                    Label("效期贴", systemImage: "printer")
                }

            ProfileSettingsView(vm: vm)
                .tabItem {
                    Label("我的", systemImage: "person.crop.circle")
                }
        }
        .accentColor(YaoTheme.brandPrimary)
        .sheet(isPresented: $vm.showPrivacySheet) {
            PrivacyConsentSheet(vm: vm)
        }
    }
}

struct RecipeListView: View {
    @ObservedObject var vm: YaoAppViewModel

    var body: some View {
        NavigationView {
            StateContainerView(state: vm.recipesState, retryAction: {
                Task { await vm.loadRecipes() }
            }) { recipes in
                List(recipes) { recipe in
                    NavigationLink(destination: RecipeDetailView(recipe: recipe, vm: vm)) {
                        VStack(alignment: .leading, spacing: 6) {
                            HStack {
                                Text(recipe.name).font(.headline)
                                Spacer()
                                Text(recipe.category)
                                    .font(.caption)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(YaoTheme.brandPrimary.opacity(0.12))
                                    .cornerRadius(6)
                            }
                            Text("出品：\(recipe.yieldSpec) · 效期 \(recipe.shelfLifeHours)h")
                                .font(.subheadline)
                                .foregroundColor(.secondary)
                        }
                        .padding(.vertical, 4)
                    }
                }
                .searchable(text: $vm.keyword, prompt: "搜索茶饮配方或品类")
                .onSubmit(of: .search) { Task { await vm.loadRecipes() } }
            }
            .navigationTitle("配方知识库")
            .task { if case .idle = vm.recipesState { await vm.loadRecipes() } }
        }
        .navigationViewStyle(.stack)
    }
}

struct RecipeDetailView: View {
    let recipe: RecipeItem
    @ObservedObject var vm: YaoAppViewModel

    var body: some View {
        List {
            Section("原料配比") {
                ForEach(recipe.ingredients, id: \.self) { Text($0) }
            }
            Section("制作步骤") {
                ForEach(Array(recipe.steps.enumerated()), id: \.offset) { index, step in
                    Text("\(index + 1). \(step)")
                }
            }
            Section {
                Button("一键打印效期贴（\(recipe.shelfLifeHours)小时）") {
                    Task { await vm.printExpiryLabel(itemName: recipe.name, shelfLifeHours: recipe.shelfLifeHours) }
                }
                .foregroundColor(YaoTheme.brandPrimary)
            }
            if let banner = vm.statusBanner {
                Section {
                    Text(banner).font(.footnote).foregroundColor(.secondary)
                }
            }
        }
        .navigationTitle(recipe.name)
    }
}

struct InventoryListView: View {
    @ObservedObject var vm: YaoAppViewModel

    var body: some View {
        NavigationView {
            StateContainerView(state: vm.inventoryState, retryAction: {
                Task { await vm.loadInventory() }
            }) { batches in
                List(batches) { batch in
                    let status = batch.expiryStatus()
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(batch.materialName).font(.headline)
                            Text("\(batch.quantityText) · \(batch.storageLocation)")
                                .font(.subheadline)
                                .foregroundColor(.secondary)
                            Text("批次：\(batch.batchCode)")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                        Spacer()
                        Text(status.label)
                            .font(.caption.bold())
                            .padding(.horizontal, 8)
                            .padding(.vertical, 4)
                            .foregroundColor(statusColor(status))
                            .background(statusColor(status).opacity(0.14))
                            .cornerRadius(6)
                    }
                    .accessibilityElement(children: .combine)
                }
            }
            .navigationTitle("仓库与效期")
            .task { if case .idle = vm.inventoryState { await vm.loadInventory() } }
        }
        .navigationViewStyle(.stack)
    }

    private func statusColor(_ status: ExpiryStatus) -> Color {
        switch status {
        case .normal: return YaoTheme.brandPrimary
        case .expiringSoon: return YaoTheme.warning
        case .expired: return YaoTheme.danger
        }
    }
}

struct ExpiryLabelView: View {
    @ObservedObject var vm: YaoAppViewModel
    @State private var itemName: String = "四季春茶汤"
    @State private var shelfLifeHours: Int = 4

    var body: some View {
        NavigationView {
            Form {
                Section("飞鹅云打印机") {
                    if let printer = vm.printers.first {
                        LabeledContent("设备", value: printer.name)
                        LabeledContent("编号", value: printer.maskedSn)
                        LabeledContent("状态", value: printer.isOnline ? "在线" : "离线")
                    } else {
                        Text("尚未绑定打印机（通过服务端安全代理绑定）")
                            .foregroundColor(.secondary)
                    }
                }
                Section("效期贴内容") {
                    TextField("原料 / 茶汤名称", text: $itemName)
                    Stepper("开封效期：\(shelfLifeHours) 小时", value: $shelfLifeHours, in: 1...72)
                }
                Section {
                    Button("发送飞鹅打印任务") {
                        Task { await vm.printExpiryLabel(itemName: itemName, shelfLifeHours: shelfLifeHours) }
                    }
                }
                if let banner = vm.statusBanner {
                    Section("状态反馈") { Text(banner).font(.footnote) }
                }
            }
            .navigationTitle("效期贴打印")
        }
        .navigationViewStyle(.stack)
    }
}

struct ProfileSettingsView: View {
    @ObservedObject var vm: YaoAppViewModel
    @State private var identifier = "13800138000"
    @State private var secret = "123456"
    @State private var selectedMethod: LoginMethod = .phone

    var body: some View {
        NavigationView {
            Form {
                if let user = vm.currentUser {
                    Section("当前账号") {
                        LabeledContent("门店", value: user.storeName)
                        LabeledContent("名称", value: user.displayName)
                        LabeledContent("登录方式", value: user.loginMethod.displayName)
                        Button("退出登录", role: .destructive) { vm.logout() }
                    }
                    Section("隐私与数据") {
                        Button("导出个人数据（JSON）") {
                            Task {
                                if let payload = try? await vm.api.exportUserData() {
                                    vm.statusBanner = "已导出：\(payload)"
                                }
                            }
                        }
                        Button("删除账号与个人数据", role: .destructive) {
                            Task {
                                try? await vm.api.deleteAccount()
                                vm.logout()
                            }
                        }
                    }
                } else {
                    Section("登录摇管理（未登录可浏览公开配方）") {
                        Picker("登录方式", selection: $selectedMethod) {
                            ForEach(LoginMethod.allCases) { Text($0.displayName).tag($0) }
                        }
                        if selectedMethod != .wechat {
                            TextField(selectedMethod == .phone ? "手机号" : "邮箱", text: $identifier)
                            SecureField(selectedMethod == .phone ? "验证码" : "密码", text: $secret)
                        }
                        Button(selectedMethod == .wechat ? "微信一键登录（Mock）" : "登录") {
                            Task { await vm.login(method: selectedMethod, identifier: identifier, secret: secret) }
                        }
                    }
                }
                if let banner = vm.statusBanner {
                    Section("提示") { Text(banner).font(.footnote) }
                }
            }
            .navigationTitle("我的与隐私")
        }
        .navigationViewStyle(.stack)
    }
}

struct PrivacyConsentSheet: View {
    @ObservedObject var vm: YaoAppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("隐私政策与数据说明")
                .font(.title2.bold())
            Text("摇管理仅在您同意后处理登录账号、门店效期记录与打印机绑定信息。敏感 Token 保存在系统 Keychain 中，未登录时仍可浏览公开奶茶配方。")
                .font(.body)
                .foregroundColor(.secondary)
            Spacer()
            Button("同意并继续") {
                vm.privacyAccepted = true
                vm.showPrivacySheet = false
            }
            .buttonStyle(.borderedProminent)
            .tint(YaoTheme.brandPrimary)
            .frame(maxWidth: .infinity)
        }
        .padding(24)
    }
}
