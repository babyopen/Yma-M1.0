# 摇管理（YaoManager）— 奶茶店知识库与效期管理双端 App

面向奶茶店与茶饮门店的 iOS（SwiftUI）与 Android（Kotlin / Jetpack Compose）双端应用工程骨架。涵盖**配方知识库**、**仓库原料与 FEFO 效期管理**、**效期贴生成与飞鹅云打印机（`Open_printLabelMsg`）绑定**三大核心场景，同时支持未登录公开浏览与手机号 / 邮箱 / 微信三端登录。

## 目录结构

```text
版本 2.0/
├── README.md                  # 本说明文档与本地启动指南
├── CHANGELOG.md               # 版本更新日志
├── docs/
│   ├── architecture.md        # 双端架构、平台差异与安全设计
│   ├── api-contract.md        # 统一接口契约与飞鹅云打印代理规范
│   ├── privacy-and-store.md   # 隐私合规、演示账号与商店素材清单
│   └── mock-data.json         # 奶茶店场景标准 Mock 数据
├── ios/YaoManager/            # iOS SwiftUI + Swift Package Manager (iOS 15+)
│   ├── Package.swift
│   ├── Sources/YaoManagerApp/
│   └── Tests/YaoManagerAppTests/
└── android/                   # Android Kotlin + Jetpack Compose (SDK 21–36)
    ├── settings.gradle.kts
    ├── build.gradle.kts
    ├── gradle/libs.versions.toml
    └── app/
```

## 快速启动

### iOS（Xcode / Swift Package Manager）
1. 在 macOS 上使用 Xcode 15+ 打开 `ios/YaoManager/Package.swift`（或新建 iOS App Target 并将 `Sources/YaoManagerApp` 加入 Target）。
2. 目标部署版本：`iOS 15.0+`。
3. 当前默认启用 `MockAPIClient`，无需后端即可体验公开配方浏览、登录态切换、库存临期预警、效期贴预览与模拟飞鹅打印。
4. 运行单元测试：`cd ios/YaoManager && swift test`（或 Xcode 中 `Cmd + U`）。

### Android（Android Studio / Gradle）
1. 使用 Android Studio 打开 `android/` 目录，确保已安装 Android SDK 36 与 JDK 17。
2. 依赖统一由 `gradle/libs.versions.toml`（Gradle Version Catalog）管理，`minSdk = 21`、`targetSdk = 36`。
3. 正式构建已在 `app/build.gradle.kts` 中开启 `isMinifyEnabled = true` 与 `isShrinkResources = true`，混淆规则见 `app/proguard-rules.pro`。
4. 同步 Gradle 后直接运行 `app` 模块即可体验完整 Mock 流程；运行单元测试：`./gradlew testDebugUnitTest`。

## 演示账号（Mock 模式）

| 登录方式 | 账号 | 验证码 / 密码 | 说明 |
| --- | --- | --- | --- |
| 手机号 | `13800138000` | `123456` | 店长账号（可编辑库存、绑定飞鹅打印机） |
| 邮箱 | `demo@yaomanager.app` | `Demo@2026` | 标准门店账号 |
| 微信 | 点击「微信一键登录」 | Mock 授权 | 模拟 OAuth 回调，无需真实 AppID 即可验证 |

## 第三方库清单

- **iOS**：当前骨架采用纯系统框架（`SwiftUI`、`Foundation`、`Security`、`XCTest`），零第三方运行时依赖，满足轻量化与 SPM 规范。
- **Android**：
  - `androidx.core:core-ktx`
  - `androidx.lifecycle:lifecycle-runtime-ktx` / `lifecycle-viewmodel-compose`
  - `androidx.activity:activity-compose`
  - `androidx.compose.*`（Material 3、UI、Preview、Icons）
  - `junit:junit`（单元测试）

## 已知问题与后续接入项

1. **真实后端与飞鹅云代理**：目前通过 `MockAPIClient` 模拟；生产环境需部署 HTTPS 网关转发飞鹅 `Open_printLabelMsg`，严禁将商户 `UKEY` 写入客户端。
2. **微信开放平台 SDK**：上线中国大陆及全球版本前，需填入正式 WeChat `AppID` 与 Universal Links / 签名配置。
3. **证书 Pinning 与推送通知**：待生产域名与 APNs / FCM 通道确定后启用。
