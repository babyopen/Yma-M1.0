-- 摇管理（YaoManager）核心数据库表结构（PostgreSQL / Supabase 通用）
-- 设计原则：支持公开/私有配方隔离、原料批次 FEFO 效期台账、飞鹅打印记录与软删除合规

CREATE TABLE users (
    id UUID PRIMARY KEY,
    nickname TEXT NOT NULL,
    avatar_url TEXT,
    auth_provider TEXT NOT NULL CHECK (auth_provider IN ('phone', 'email', 'wechat')),
    role TEXT NOT NULL CHECK (role IN ('guest', 'staff', 'manager')) DEFAULT 'staff',
    store_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE recipes (
    id UUID PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('果茶', '奶茶', '咖啡', '小料煮制', '茶汤制备')),
    cover_image_url TEXT,
    visibility TEXT NOT NULL CHECK (visibility IN ('public', 'private')) DEFAULT 'public',
    steps_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    ratios_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ingredients (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    sku_code TEXT UNIQUE,
    unit TEXT NOT NULL CHECK (unit IN ('g', 'ml', '瓶', '袋', '桶')),
    stock_qty NUMERIC(12, 2) NOT NULL DEFAULT 0,
    safe_stock_qty NUMERIC(12, 2) NOT NULL DEFAULT 0,
    shelf_life_open_hours INTEGER NOT NULL,
    storage_temp TEXT NOT NULL CHECK (storage_temp IN ('常温', '冷藏', '冷冻'))
);

CREATE TABLE inventory_batches (
    id UUID PRIMARY KEY,
    ingredient_id UUID NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
    batch_no TEXT NOT NULL UNIQUE,
    opened_at TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('active', 'used_up', 'expired', 'discarded')) DEFAULT 'active',
    operator_id UUID REFERENCES users(id)
);

-- 安全红线：飞鹅的 USER 与 UKEY 仅保存在后端环境变量中，不进入客户端与本表
CREATE TABLE printers (
    id UUID PRIMARY KEY,
    store_id UUID NOT NULL,
    name TEXT NOT NULL,
    sn TEXT NOT NULL UNIQUE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE print_logs (
    id UUID PRIMARY KEY,
    batch_id UUID NOT NULL REFERENCES inventory_batches(id) ON DELETE CASCADE,
    printer_sn TEXT NOT NULL,
    copies INTEGER NOT NULL DEFAULT 1 CHECK (copies >= 1 AND copies <= 20),
    status TEXT NOT NULL CHECK (status IN ('success', 'failed')),
    error_msg TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_recipes_visibility ON recipes(visibility);
CREATE INDEX idx_batches_expires_at ON inventory_batches(status, expires_at);
CREATE INDEX idx_print_logs_batch_id ON print_logs(batch_id);
