# 统一接口契约与飞鹅效期贴对接方案

所有生产接口强制使用 **HTTPS（TLS 1.2+）**。飞鹅云 `USER` 与 `UKEY` 仅保存在后端环境变量中，严禁写入客户端安装包或数据库 `printers` 表。

## 1. 认证与账号合规
- `POST /api/v1/auth/login/phone`：`{ phone, otp }` -> `{ code, message, data: { token, user } }`
- `POST /api/v1/auth/login/email`：`{ email, password }`
- `POST /api/v1/auth/login/wechat`：`{ code }`
- `GET /api/v1/user/export`：导出个人与门店数据（JSON）
- `DELETE /api/v1/user/account`：软删除账号（写入 `users.deleted_at`）

## 2. 配方知识库
- `GET /api/v1/recipes?visibility=public&keyword=`：未登录可浏览 `visibility = public` 配方；登录后可查看/保存 `private` 配方。
- `POST /api/v1/recipes/{id}/report`：举报用户生成备注（UGC 合规）。

## 3. 原料库存与批次效期
- `GET /api/v1/ingredients`：原料主表及安全库存预警（`stock_qty < safe_stock_qty`）。
- `GET /api/v1/inventory/batches?status=active`：按 `expires_at` 升序返回 FEFO 批次。
- `PATCH /api/v1/inventory/batches/{batchNo}/status`：扫描效期贴二维码后将批次更新为 `used_up`（已用完）或 `discarded`（已废弃）。

## 4. 飞鹅打印机效期贴接口（核心）
推荐链路：`App 选择原料/小料 -> 后端计算到期时间 -> 后端签名调用飞鹅云 Open_printLabelMsg -> 返回状态给 App`

- 路径：`POST /api/v1/print/expiry-label`
- 请求体：
```json
{
  "ingredientId": "ing_001",
  "printerSn": "920500001",
  "copies": 2,
  "openedAt": "2026-12-23T08:30:00+08:00"
}
```
- 响应体：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "printJobId": "job_98765",
    "expiresAt": "2026-12-23T12:30:00+08:00",
    "status": "sent"
  }
}
```

### 飞鹅 40x30mm / 50x30mm 标签指令模板
```xml
<TEXT x="10" y="10" font="12" w="1" h="2" r="0">四季春茶汤</TEXT>
<TEXT x="10" y="65" font="12" w="1" h="1" r="0">制作：12-23 08:30</TEXT>
<TEXT x="10" y="100" font="12" w="1" h="1" r="0">废弃：12-23 12:30</TEXT>
<TEXT x="10" y="140" font="12" w="1" h="1" r="0">保存：常温  操作：张三</TEXT>
<QR x="230" y="65" w="2" e="L">BATCH-20261223-001</QR>
```
扫码贴纸上的二维码 `BATCH-20261223-001`，App 即可调用状态接口把该批次标记为「已用完」或「已废弃」。

## 5. 错误码约定
- `401`：登录过期，清理 Keychain / Keystore 并引导重登
- `408` / `504`：网络超时，UI 展示「重试」按钮
- `5xx`：服务异常，记录 `print_logs`（`status = failed`、`error_msg`）并提示用户重试
