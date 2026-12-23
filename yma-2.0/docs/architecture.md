# 架构说明（Architecture）

## 1. 总体分层

双端保持对称的 **MVVM + Repository + Protocol/Interface** 分层，确保接口契约一致、平台差异隔离在 UI 与系统安全层：

- **UI 层**
  - iOS：`SwiftUI` + `StateContainerView`（适配刘海屏、灵动岛、Home Indicator、VoiceOver、动态类型）。
  - Android：`Jetpack Compose` + `Material 3`（适配手机、折叠屏与平板窗口尺寸，遵循系统返回键与弹窗规范）。
- **状态与业务层**
  - 统一页面状态机：`Loading` / `Content` / `Empty` / `Error(retryAction)`。
  - 核心领域逻辑：FEFO（先到期先出）排序、效期状态计算（剩余 ≤ 24 小时视为「临期」，≤ 0 视为「已过期」）。
- **数据与接口层**
  - iOS：`APIClientProtocol`（默认 `MockAPIClient`，后续无缝切换 `URLSessionAPIClient`）。
  - Android：`YaoApiClient`（默认 `MockYaoApiClient`，后续无缝切换 HTTPS 实现并统一处理超时、证书错误与服务器异常）。
- **安全存储层**
  - iOS：`KeychainStore`（基于 `Security` 框架）。
  - Android：`SecureTokenStore`（生产环境对接 Android Keystore / EncryptedSharedPreferences）。

## 2. 飞鹅云打印机安全边界

飞鹅云开放平台要求使用 `USER`、`UKEY` 与 `SIG` 签名调用 `Open_printLabelMsg`（标签机打印）接口。
- **App 客户端**：仅保存门店打印机 `SN` 编号、标签模板参数与打印记录。
- **业务后端代理**：验证用户登录 Token 与门店权限后，在服务端生成签名并调用飞鹅云 HTTPS API，彻底避免密钥泄漏到客户端安装包中。

## 3. 平台差异隔离点

| 能力 | iOS 实现 | Android 实现 |
| --- | --- | --- |
| 安全存储 | `Security.framework` Keychain | Android Keystore |
| 依赖管理 | Swift Package Manager (`Package.swift`) | Gradle Version Catalog (`libs.versions.toml`) |
| 权限申请 | `Info.plist` 用途文案 + 按需申请 | Runtime Permission + 使用场景说明对话框 |
| 响应式适配 | Safe Area / Dynamic Type / TraitCollection | Material 3 Adaptive / 折叠屏与平板分栏 |
