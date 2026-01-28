# 邮轮供应链管理系统 - 技术文档

> **版本**: 1.0.0
> **最后更新**: 2025-01-24
> **文档维护**: 开发团队

---

## 目录

1. [项目概述](#1-项目概述)
2. [系统架构](#2-系统架构)
3. [技术栈详解](#3-技术栈详解)
4. [数据库设计](#4-数据库设计)
5. [核心业务流程](#5-核心业务流程)
6. [API接口文档](#6-api接口文档)
7. [前端架构](#7-前端架构)
8. [后端架构](#8-后端架构)
9. [AI与外部服务集成](#9-ai与外部服务集成)
10. [安全机制](#10-安全机制)
11. [部署指南](#11-部署指南)
12. [开发指南](#12-开发指南)
13. [故障排查](#13-故障排查)
14. [附录](#附录)

---

## 1. 项目概述

### 1.1 项目背景

邮轮供应链管理系统（Cruise Supply Chain Management System）是一套专为邮轮行业设计的B2B采购管理平台。系统旨在解决邮轮公司与供应商之间的采购订单处理效率问题，通过AI技术实现订单自动解析、产品智能匹配、供应商自动分配等功能。

### 1.2 核心价值

| 痛点 | 解决方案 | 价值 |
|------|----------|------|
| 人工处理Excel订单耗时 | AI自动解析和匹配 | 效率提升10倍 |
| 供应商分配依赖经验 | 基于分类的智能分配 | 减少人为错误 |
| 询价单制作繁琐 | 自动生成标准Excel | 统一格式，节省时间 |
| 邮件发送手动操作 | 集成Gmail批量发送 | 一键询价 |
| PDF订单难以处理 | Gemini + OCR双重解析 | 支持多种订单格式 |

### 1.3 系统定位

```
┌─────────────────────────────────────────────────────────────┐
│                      业务定位                                │
├─────────────────────────────────────────────────────────────┤
│  采购方（邮轮公司）  ←──  本系统  ──→  供应商（食品/设备等）   │
│                           ↑                                 │
│                      管理员操作                              │
└─────────────────────────────────────────────────────────────┘
```

### 1.4 用户角色

| 角色 | 权限级别 | 主要职责 |
|------|----------|----------|
| superadmin | 最高 | 系统配置、用户管理、邮件设置 |
| admin | 管理 | 业务数据管理、订单处理 |
| user | 普通 | 日常订单处理操作 |

---

## 2. 系统架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              客户端层                                    │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐                  │
│  │   浏览器     │    │   移动端     │    │   API调用   │                  │
│  │  (Chrome)   │    │  (未来扩展)  │    │  (第三方)   │                  │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘                  │
└─────────┼──────────────────┼──────────────────┼─────────────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              前端应用层                                  │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    Next.js 15 (App Router)                      │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │    │
│  │  │ 仪表板   │  │ 订单处理 │  │ 数据管理 │  │ 系统设置 │         │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │    │
│  │  ┌─────────────────────────────────────────────────────────┐   │    │
│  │  │  状态管理: TanStack Query + Zustand                      │   │    │
│  │  └─────────────────────────────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                              Vercel                                      │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
                                   │ HTTPS (REST API)
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              后端服务层                                  │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                      FastAPI Application                        │    │
│  │  ┌──────────────────────────────────────────────────────────┐  │    │
│  │  │                    API路由层 (v1, v2)                     │  │    │
│  │  │  /auth  /users  /products  /suppliers  /cruise-orders   │  │    │
│  │  │  /orders  /email-*  /data-import  /order-repository     │  │    │
│  │  └──────────────────────────────────────────────────────────┘  │    │
│  │  ┌──────────────────────────────────────────────────────────┐  │    │
│  │  │                    服务层 (Services)                      │  │    │
│  │  │  CruiseExcelParser  GeminiPDFParser  DataImportService  │  │    │
│  │  │  OrderRepositoryService  ValidationEngine  GmailSender  │  │    │
│  │  └──────────────────────────────────────────────────────────┘  │    │
│  │  ┌──────────────────────────────────────────────────────────┐  │    │
│  │  │                    数据访问层 (CRUD)                      │  │    │
│  │  │  SQLAlchemy ORM + PostgreSQL                             │  │    │
│  │  └──────────────────────────────────────────────────────────┘  │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                           Google Cloud Run                               │
└─────────────────────────────────────────────────────────────────────────┘
          │                        │                        │
          ▼                        ▼                        ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   PostgreSQL    │    │   Google AI     │    │     Gmail       │
│   (Supabase)    │    │   (Gemini +     │    │    (SMTP)       │
│                 │    │   Document AI)  │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 2.2 技术选型理由

| 层面 | 选择 | 理由 |
|------|------|------|
| 前端框架 | Next.js 15 | App Router、SSR支持、Vercel原生部署 |
| UI组件 | shadcn/ui | 可定制、Tailwind集成、Radix无障碍支持 |
| 状态管理 | TanStack Query | 强大的缓存机制、自动重新获取、乐观更新 |
| 后端框架 | FastAPI | 高性能、自动OpenAPI、类型安全、异步支持 |
| ORM | SQLAlchemy 2.0 | 成熟稳定、关系映射强大、迁移工具完善 |
| 数据库 | PostgreSQL | ACID合规、JSON支持、扩展性强 |
| 托管 | Supabase | 免运维、内置Auth、实时订阅、存储服务 |
| AI服务 | Gemini 2.5 Flash | 多模态、PDF理解、成本效益高 |
| 部署 | Vercel + Cloud Run | 自动扩缩、全球CDN、容器化 |

### 2.3 数据流向

```
┌─────────────────────────────────────────────────────────────────┐
│                        典型请求流程                              │
└─────────────────────────────────────────────────────────────────┘

用户操作 → 前端组件 → API客户端 → HTTP请求 → FastAPI路由
                                              ↓
                                         依赖注入
                                         (JWT验证)
                                              ↓
                                         服务层处理
                                              ↓
                                         CRUD操作
                                              ↓
                                         数据库查询
                                              ↓
用户界面 ← 状态更新 ← 响应处理 ← HTTP响应 ← JSON序列化
```

---

## 3. 技术栈详解

### 3.1 前端技术栈

```json
{
  "核心框架": {
    "next": "15.2.4",
    "react": "19.0.0",
    "typescript": "5.8.2"
  },
  "UI与样式": {
    "tailwindcss": "4.0.17",
    "@radix-ui/*": "多个组件",
    "lucide-react": "0.469.0",
    "antd": "5.24.5"
  },
  "状态管理": {
    "@tanstack/react-query": "5.70.0",
    "zustand": "5.0.3"
  },
  "表单处理": {
    "react-hook-form": "7.55.0",
    "zod": "3.24.2",
    "@hookform/resolvers": "3.10.0"
  },
  "数据处理": {
    "axios": "1.8.4",
    "xlsx": "0.18.5",
    "date-fns": "4.1.0"
  }
}
```

### 3.2 后端技术栈

```python
# 核心框架
fastapi==0.115.8
uvicorn==0.34.0
python-multipart==0.0.20

# 数据库
sqlalchemy==2.0.37
alembic==1.14.1
asyncpg==0.30.0
psycopg2-binary==2.9.10

# 认证安全
python-jose==3.3.0
passlib==1.7.4
bcrypt==4.2.1  # 锁定版本，兼容passlib

# AI与文档处理
google-generativeai==0.8.4
google-cloud-documentai==2.35.0
pdf2image==1.17.0
Pillow==11.1.0

# Excel处理
openpyxl==3.1.5
XlsxWriter==3.2.0
pandas==2.2.3

# 邮件
aiosmtplib==3.0.2

# 工具
pydantic==2.10.6
pydantic-settings==2.8.1
python-dotenv==1.0.1
PyYAML==6.0.1
```

### 3.3 基础设施

| 服务 | 提供商 | 用途 |
|------|--------|------|
| 前端托管 | Vercel | Next.js应用部署、CDN、自动HTTPS |
| 后端托管 | Google Cloud Run | 容器化部署、自动扩缩容 |
| 数据库 | Supabase | PostgreSQL托管、连接池 |
| 文件存储 | Supabase Storage | PDF/Excel文件存储 |
| AI服务 | Google Cloud | Gemini API、Document AI |
| 邮件服务 | Gmail SMTP | 询价邮件发送 |
| 版本控制 | GitHub | 代码仓库、CI/CD触发 |

---

## 4. 数据库设计

### 4.1 ER图概览

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           数据库实体关系图                               │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────┐       ┌──────────┐       ┌──────────┐
│  Country │──1:N──│   Port   │       │ Company  │
└──────────┘       └──────────┘       └────┬─────┘
     │                  │                   │
     │                  │                  1:N
     │                  │                   │
     │             ┌────┴────┐         ┌────┴────┐
     │             │         │         │   Ship  │
     │             │         │         └─────────┘
     │             │         │
     │         ┌───┴───┐ ┌───┴───┐
     └────────►│Product│ │Supplier│◄────────┐
               └───┬───┘ └───┬───┘          │
                   │         │              │
                   │    ┌────┴────┐    ┌────┴────┐
                   │    │Supplier │    │Category │
                   │    │Category │◄───┤         │
                   │    └─────────┘    └─────────┘
                   │         ▲
                   │         │
              ┌────┴────┐    │
              │  Order  │    │
              └────┬────┘    │
                   │         │
              ┌────┴────┐    │
              │OrderItem│────┘
              └─────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                          邮轮订单相关实体                                │
└─────────────────────────────────────────────────────────────────────────┘

┌────────────┐       ┌─────────────────┐       ┌──────────────────┐
│ FileUpload │──1:N──│  CruiseOrder    │──1:N──│ CruiseOrderItem  │
└────────────┘       └─────────────────┘       └──────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                          系统管理实体                                    │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────┐       ┌─────────────┐       ┌──────────────┐
│   User   │       │ EmailConfig │       │EmailTemplate │
└──────────┘       └─────────────┘       └──────────────┘

┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│GeminiApiUsage│   │  AuditLog    │   │ UserSession  │
└──────────────┘   └──────────────┘   └──────────────┘
```

### 4.2 核心表结构

#### 4.2.1 用户表 (users)

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'user',  -- superadmin, admin, user
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

#### 4.2.2 产品表 (products)

```sql
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,      -- 产品编码
    name VARCHAR(255) NOT NULL,             -- 英文名称
    name_jp VARCHAR(255),                   -- 日文名称
    description TEXT,
    pack_size VARCHAR(100),                 -- 包装规格 (如: 6-10ct/10kg)
    unit VARCHAR(20),                       -- 单位 (CT, KG, L, PCS等)
    unit_price DECIMAL(12, 2),              -- 单价
    currency VARCHAR(10) DEFAULT 'JPY',     -- 货币
    category_id INTEGER REFERENCES categories(id),
    supplier_id INTEGER REFERENCES suppliers(id),
    country_id INTEGER REFERENCES countries(id),
    port_id INTEGER REFERENCES ports(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX idx_products_code ON products(code);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_supplier ON products(supplier_id);
```

#### 4.2.3 供应商表 (suppliers)

```sql
CREATE TABLE suppliers (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE,
    name VARCHAR(255) NOT NULL,
    name_jp VARCHAR(255),                   -- 日文名称
    email VARCHAR(255),
    phone VARCHAR(50),
    contact VARCHAR(100),                   -- 联系人
    address TEXT,
    country_id INTEGER REFERENCES countries(id),
    payment_terms VARCHAR(100),
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 供应商-分类关联表 (多对多)
CREATE TABLE supplier_categories (
    supplier_id INTEGER REFERENCES suppliers(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (supplier_id, category_id)
);
```

#### 4.2.4 邮轮订单表 (cruise_orders)

```sql
CREATE TABLE cruise_orders (
    id SERIAL PRIMARY KEY,
    file_upload_id INTEGER REFERENCES file_uploads(id),
    order_number VARCHAR(100),              -- 原始订单号
    ship_name VARCHAR(255),
    company_name VARCHAR(255),
    destination_port VARCHAR(255),
    delivery_date DATE,
    status VARCHAR(50) DEFAULT 'pending',   -- pending, processing, completed
    raw_data JSONB,                         -- 原始解析数据
    matched_data JSONB,                     -- 匹配后的数据
    supplier_assignments JSONB,             -- 供应商分配数据
    total_amount DECIMAL(15, 2),
    currency VARCHAR(10) DEFAULT 'JPY',
    country_code VARCHAR(10),               -- ISO 3166-1 国家代码
    port_id INTEGER REFERENCES ports(id),
    processing_progress INTEGER DEFAULT 0,  -- 处理进度 (0-100)
    auto_process BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 邮轮订单项目表
CREATE TABLE cruise_order_items (
    id SERIAL PRIMARY KEY,
    cruise_order_id INTEGER REFERENCES cruise_orders(id) ON DELETE CASCADE,
    item_code VARCHAR(100),
    item_name VARCHAR(500),
    quantity DECIMAL(10, 2),
    unit VARCHAR(50),
    unit_price DECIMAL(12, 2),
    amount DECIMAL(15, 2),
    matched_product_id INTEGER REFERENCES products(id),
    match_confidence DECIMAL(3, 2),         -- 匹配置信度 (0.00 - 1.00)
    supplier_id INTEGER REFERENCES suppliers(id),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 4.2.5 邮件配置表 (email_configs)

```sql
CREATE TABLE email_configs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email_address VARCHAR(255) NOT NULL,
    smtp_server VARCHAR(255),
    smtp_port INTEGER DEFAULT 587,
    username VARCHAR(255),
    password_encrypted TEXT,                -- AES加密存储
    use_tls BOOLEAN DEFAULT true,
    is_gmail BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4.3 数据库迁移

使用 Alembic 管理数据库迁移：

```bash
# 目录结构
backend/
├── alembic/
│   ├── versions/           # 迁移版本文件
│   │   ├── 001_initial.py
│   │   ├── 002_add_gemini_api_usage_table.py
│   │   ├── 004_add_order_repository_fields.py
│   │   ├── 005_add_country_port_to_cruise_orders.py
│   │   ├── 006_add_processing_progress_fields.py
│   │   ├── 007_add_auto_process_fields.py
│   │   └── 008_expand_cruise_order_field_lengths.py
│   └── env.py
└── alembic.ini

# 常用命令
alembic upgrade head        # 升级到最新版本
alembic downgrade -1        # 回退一个版本
alembic revision -m "desc"  # 创建新迁移
alembic history             # 查看迁移历史
```

---

## 5. 核心业务流程

### 5.1 邮轮订单处理流程（主流程）

这是系统的核心业务流程，处理从邮轮公司收到的采购订单。

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      邮轮订单处理 6 步工作流                             │
└─────────────────────────────────────────────────────────────────────────┘

步骤1: 上传 (CruiseOrderUpload)
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: 邮轮采购订单Excel文件                                             │
│  处理:                                                                   │
│    1. 验证文件格式 (xlsx/xls)                                            │
│    2. 解析Excel结构，识别订单区域                                        │
│    3. 提取订单头信息 (船名、目的港、交付日期)                             │
│    4. 提取产品明细行 (编码、名称、数量、单价)                             │
│    5. 创建 CruiseOrder 和 CruiseOrderItem 记录                          │
│  输出: 订单ID，进入分析步骤                                              │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤2: 分析 (CruiseOrderAnalysis)
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: 步骤1创建的订单数据                                               │
│  处理:                                                                   │
│    1. 统计产品分类分布                                                   │
│    2. 计算各分类订单金额                                                 │
│    3. 生成订单汇总报告                                                   │
│    4. 识别潜在问题 (缺少编码、数量异常等)                                │
│  输出: 分析报告，可视化图表                                              │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤3: 产品匹配 (CruiseOrderMatch)
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: 订单中的产品列表                                                  │
│  处理:                                                                   │
│    1. 对每个产品进行数据库匹配                                           │
│    2. 使用多策略匹配:                                                    │
│       - 产品编码精确匹配                                                 │
│       - 产品名称模糊匹配                                                 │
│       - AI语义匹配 (可选)                                                │
│    3. 计算匹配置信度 (0-1)                                               │
│    4. 支持手动选择/修正匹配结果                                          │
│  输出: 产品匹配映射表                                                    │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤4: 供应商分配 (CruiseOrderSupplierAssignment)
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: 匹配后的产品列表                                                  │
│  处理:                                                                   │
│    1. 根据产品分类查找可用供应商                                         │
│    2. 自动分配供应商 (优先使用产品关联的供应商)                          │
│    3. 按供应商分组产品                                                   │
│    4. 计算每个供应商的订单金额                                           │
│    5. 支持手动调整供应商分配                                             │
│  输出: 供应商-产品分配表                                                 │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤5: 邮件准备 (CruiseOrderEmailPreparation)
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: 供应商分配数据                                                    │
│  处理:                                                                   │
│    1. 为每个供应商生成询价Excel:                                         │
│       - 标准模板格式                                                     │
│       - 包含PO号、产品明细、交付信息                                     │
│       - 根据国家代码调整语言 (JPN=日语, AUS=英语)                        │
│    2. 加载邮件模板                                                       │
│    3. 支持预览和编辑                                                     │
│    4. 批量或单独发送邮件                                                 │
│  输出: 发送的询价邮件记录                                                │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤6: 确认 (CruiseOrderConfirm)
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: 邮件发送结果                                                      │
│  处理:                                                                   │
│    1. 确认所有邮件发送成功                                               │
│    2. 更新订单状态为 completed                                           │
│    3. 记录处理完成时间                                                   │
│  输出: 订单处理完成                                                      │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.2 订单仓库流程（PDF处理）

处理供应商发来的PDF格式采购订单。

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     订单仓库 4 步验证流程                                │
└─────────────────────────────────────────────────────────────────────────┘

步骤1: PDF上传与Gemini解析
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: 供应商PDF采购订单                                                 │
│  处理:                                                                   │
│    1. 上传PDF到Supabase Storage                                         │
│    2. 调用 Gemini 2.5 Flash 解析PDF:                                    │
│       - 识别订单头 (PO号、供应商、日期)                                  │
│       - 提取产品明细表                                                   │
│       - 识别金额和货币                                                   │
│    3. 数据标准化:                                                        │
│       - 货币代码归一化 (S-US Dollar → USD)                              │
│       - 日期格式标准化                                                   │
│    4. 存储解析结果到 JSONB                                               │
│  输出: 结构化的订单数据                                                  │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤2: Document AI OCR验证 (异步)
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: 原始PDF文件                                                       │
│  处理:                                                                   │
│    1. 检查页数 (>15页需分块)                                             │
│    2. 调用 Google Document AI:                                          │
│       - OCR文字识别                                                      │
│       - 表格结构识别                                                     │
│    3. 提取纯文本和结构化数据                                             │
│    4. 异步处理，不阻塞主流程                                             │
│  输出: OCR结果                                                           │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤3: 交叉验证
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: Gemini解析结果 + OCR结果                                         │
│  处理:                                                                   │
│    1. 比对两种解析结果的一致性                                           │
│    2. 检查关键字段:                                                      │
│       - PO号是否匹配                                                     │
│       - 产品数量是否一致                                                 │
│       - 金额计算是否正确                                                 │
│    3. 标记差异项                                                         │
│    4. 生成验证报告                                                       │
│  输出: 验证状态 (通过/需人工审核)                                        │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤4: 用户审核与确认
┌─────────────────────────────────────────────────────────────────────────┐
│  输入: 验证后的订单数据                                                  │
│  处理:                                                                   │
│    1. 显示解析结果供用户审核                                             │
│    2. 支持逐行修改产品信息                                               │
│    3. 确认后可:                                                          │
│       - 转入邮轮订单处理流程                                             │
│       - 生成询价Excel                                                    │
│       - 直接发送邮件                                                     │
│  输出: 确认的订单记录                                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.3 数据导入流程

批量导入基础数据（产品、供应商等）。

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      数据导入 5 步验证流程                               │
└─────────────────────────────────────────────────────────────────────────┘

步骤1: 选择目标表
┌─────────────────────────────────────────────────────────────────────────┐
│  可导入的表:                                                             │
│    - products (产品)                                                     │
│    - suppliers (供应商)                                                  │
│    - categories (分类)                                                   │
│    - countries (国家)                                                    │
│    - ports (港口)                                                        │
│    - companies (公司)                                                    │
│    - ships (船舶)                                                        │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤2: 上传Excel文件
┌─────────────────────────────────────────────────────────────────────────┐
│  支持格式: xlsx, xls                                                     │
│  自动检测:                                                               │
│    - 表头行位置                                                          │
│    - 数据区域范围                                                        │
│    - 列数据类型                                                          │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤3: 字段映射
┌─────────────────────────────────────────────────────────────────────────┐
│  功能:                                                                   │
│    - 显示Excel列和数据库字段的对应关系                                   │
│    - 自动匹配同名字段                                                    │
│    - 手动调整映射                                                        │
│    - 标记必填字段                                                        │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤4: 数据验证 (流式进度)
┌─────────────────────────────────────────────────────────────────────────┐
│  验证内容:                                                               │
│    - 必填字段检查                                                        │
│    - 数据类型验证                                                        │
│    - 唯一性约束检查                                                      │
│    - 外键关联验证                                                        │
│  进度显示:                                                               │
│    - 实时行级进度                                                        │
│    - 错误即时反馈                                                        │
│    - 统计验证结果                                                        │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
步骤5: 导入确认
┌─────────────────────────────────────────────────────────────────────────┐
│  冲突处理选项:                                                           │
│    - 跳过冲突记录                                                        │
│    - 更新现有记录                                                        │
│    - 终止导入                                                            │
│  导入执行:                                                               │
│    - 逐行插入/更新                                                       │
│    - 事务保护                                                            │
│    - 结果报告                                                            │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 6. API接口文档

### 6.1 API版本与基础路径

```
生产环境:
  - API v1: https://cruise-backend-xxx.run.app/api/v1
  - API v2: https://cruise-backend-xxx.run.app/api/v2

开发环境:
  - API v1: http://localhost:8000/api/v1
  - API v2: http://localhost:8000/api/v2
```

### 6.2 认证机制

#### 6.2.1 登录获取Token

```http
POST /api/v1/auth/login
Content-Type: application/x-www-form-urlencoded

username=admin@example.com&password=adminpassword
```

响应:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 604800
}
```

#### 6.2.2 使用Token访问API

```http
GET /api/v1/products
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

#### 6.2.3 Token规格

| 属性 | 值 |
|------|-----|
| 算法 | HS256 |
| 有效期 | 7天 |
| 刷新机制 | 重新登录 |

### 6.3 核心API端点

#### 6.3.1 认证 (/auth)

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /auth/login | 用户登录 |
| POST | /auth/register | 用户注册 |
| GET | /auth/me | 获取当前用户信息 |
| POST | /auth/change-password | 修改密码 |

#### 6.3.2 用户管理 (/users)

| 方法 | 路径 | 描述 | 权限 |
|------|------|------|------|
| GET | /users | 获取用户列表 | admin+ |
| POST | /users | 创建用户 | superadmin |
| GET | /users/{id} | 获取用户详情 | admin+ |
| PUT | /users/{id} | 更新用户 | admin+ |
| DELETE | /users/{id} | 删除用户 | superadmin |
| PUT | /users/{id}/activate | 激活用户 | admin+ |
| PUT | /users/{id}/deactivate | 停用用户 | admin+ |

#### 6.3.3 产品管理 (/products)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /products | 获取产品列表 (分页) |
| POST | /products | 创建产品 |
| GET | /products/{id} | 获取产品详情 |
| PUT | /products/{id} | 更新产品 |
| DELETE | /products/{id} | 删除产品 |
| GET | /products/search | 搜索产品 |
| POST | /products/batch | 批量创建产品 |

查询参数:
```
GET /products?skip=0&limit=20&category_id=1&supplier_id=2&search=keyword
```

#### 6.3.4 供应商管理 (/suppliers)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /suppliers | 获取供应商列表 |
| POST | /suppliers | 创建供应商 |
| GET | /suppliers/{id} | 获取供应商详情 |
| PUT | /suppliers/{id} | 更新供应商 |
| DELETE | /suppliers/{id} | 删除供应商 |
| PUT | /suppliers/{id}/categories | 更新供应商分类 |
| POST | /suppliers/send-inquiry-email | 发送询价邮件 |

#### 6.3.5 邮轮订单 (/cruise-orders)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /cruise-orders | 获取订单列表 |
| POST | /cruise-orders | 创建订单 (上传Excel) |
| GET | /cruise-orders/{id} | 获取订单详情 |
| PUT | /cruise-orders/{id} | 更新订单 |
| DELETE | /cruise-orders/{id} | 删除订单 |
| POST | /cruise-orders/{id}/match | 产品匹配 |
| POST | /cruise-orders/{id}/assign-suppliers | 供应商分配 |
| POST | /cruise-orders/{id}/generate-emails | 生成邮件 |
| POST | /cruise-orders/{id}/send-emails | 发送邮件 |

#### 6.3.6 订单仓库 (/order-repository)

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /order-repository/upload | 上传PDF |
| POST | /order-repository/parse | 解析PDF (Gemini) |
| GET | /order-repository/{id}/ocr-status | 获取OCR状态 |
| POST | /order-repository/{id}/verify | 交叉验证 |
| POST | /order-repository/{id}/confirm | 确认订单 |
| POST | /order-repository/{id}/convert | 转为邮轮订单 |

#### 6.3.7 Excel生成 (/api/v2/excel)

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /excel/preview-purchase-order | 预览采购单数据 |
| POST | /excel/generate-purchase-order | 生成采购单Excel |
| POST | /excel/update-and-generate | 更新并生成Excel |

请求体示例:
```json
{
  "supplier_id": 1,
  "supplier_name": "供应商A",
  "products": [
    {
      "po_number": "20250124ML",
      "product_code": "PRD001",
      "product_name_en": "Product Name",
      "product_name_jp": "商品名",
      "pack_size": "6-10ct/10kg",
      "quantity": 100,
      "unit": "CT",
      "unit_price": 1500.00,
      "amount": 150000.00,
      "currency": "JPY"
    }
  ],
  "delivery_date": "2025-02-15",
  "delivery_address": "港口地址",
  "delivery_recipient": "接收方",
  "contact_person": "担当：Ms.トウ 080-6259-5888",
  "total_amount": 150000.00,
  "currency": "JPY",
  "ship_name": "Brisbane Port",
  "country_code": "JPN"
}
```

#### 6.3.8 邮件配置 (/email-settings, /email-templates)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /email-settings | 获取邮件配置列表 |
| POST | /email-settings | 创建邮件配置 |
| PUT | /email-settings/{id} | 更新配置 |
| DELETE | /email-settings/{id} | 删除配置 |
| POST | /email-settings/{id}/test | 测试发送 |
| GET | /email-templates | 获取模板列表 |
| POST | /email-templates | 创建模板 |
| PUT | /email-templates/{id} | 更新模板 |

#### 6.3.9 数据导入 (/data-import, /data-validation)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /data-import/tables | 获取可导入表列表 |
| POST | /data-import/upload | 上传Excel |
| POST | /data-import/mapping | 字段映射 |
| POST | /data-validation/validate | 验证数据 (SSE) |
| POST | /data-import/execute | 执行导入 |

### 6.4 通用响应格式

#### 成功响应
```json
{
  "data": { ... },
  "message": "操作成功",
  "code": 200
}
```

#### 分页响应
```json
{
  "items": [ ... ],
  "total": 100,
  "page": 1,
  "size": 20,
  "pages": 5
}
```

#### 错误响应
```json
{
  "detail": "错误描述",
  "code": 400
}
```

### 6.5 错误码

| HTTP状态码 | 含义 |
|-----------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未认证 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 422 | 数据验证失败 |
| 500 | 服务器内部错误 |

---

## 7. 前端架构

### 7.1 目录结构

```
admin-frontend/
├── public/                     # 静态资源
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # 根布局
│   │   ├── page.tsx            # 首页 (重定向到登录)
│   │   ├── login/              # 登录页
│   │   │   └── page.tsx
│   │   ├── change-password/    # 修改密码页
│   │   │   └── page.tsx
│   │   └── dashboard/          # 仪表板 (需认证)
│   │       ├── layout.tsx      # 仪表板布局 (含Sidebar)
│   │       ├── page.tsx        # 仪表板首页
│   │       ├── products/       # 产品管理
│   │       │   ├── page.tsx
│   │       │   └── upload/
│   │       ├── cruise-orders/  # 邮轮订单
│   │       │   ├── page.tsx
│   │       │   └── components/
│   │       │       ├── CruiseOrderUpload.tsx
│   │       │       ├── CruiseOrderAnalysis.tsx
│   │       │       ├── CruiseOrderMatch.tsx
│   │       │       ├── CruiseOrderSupplierAssignment.tsx
│   │       │       ├── CruiseOrderEmailPreparation.tsx
│   │       │       └── CruiseOrderConfirm.tsx
│   │       ├── order-repository/  # 订单仓库
│   │       ├── suppliers/      # 供应商管理
│   │       ├── categories/     # 分类管理
│   │       ├── countries/      # 国家管理
│   │       ├── ports/          # 港口管理
│   │       ├── companies/      # 公司管理
│   │       ├── ships/          # 船舶管理
│   │       ├── orders/         # 传统订单
│   │       ├── data-upload/    # 数据导入
│   │       ├── settings/       # 系统设置
│   │       ├── users/          # 用户管理
│   │       ├── audit-logs/     # 审计日志
│   │       ├── sessions/       # 会话管理
│   │       └── system-check/   # 系统检查
│   ├── components/             # 可复用组件
│   │   ├── layout/
│   │   │   ├── Header.tsx      # 顶部导航
│   │   │   └── Sidebar.tsx     # 侧边栏
│   │   ├── ui/                 # shadcn/ui组件
│   │   ├── email/              # 邮件相关组件
│   │   ├── excel/              # Excel预览组件
│   │   └── port/               # 港口选择组件
│   ├── lib/                    # 工具库
│   │   ├── api/                # API客户端
│   │   │   ├── axios.ts        # Axios实例配置
│   │   │   ├── endpoints.ts    # API端点常量
│   │   │   ├── auth.ts         # 认证API
│   │   │   ├── products.ts     # 产品API
│   │   │   ├── suppliers.ts    # 供应商API
│   │   │   ├── cruise-orders.ts # 邮轮订单API
│   │   │   ├── excel-generator.ts # Excel生成API
│   │   │   └── ...
│   │   ├── auth/
│   │   │   └── authStore.ts    # Zustand认证状态
│   │   ├── i18n/               # 国际化配置
│   │   ├── utils/              # 工具函数
│   │   └── providers.tsx       # 全局Providers
│   └── locales/                # 多语言文件
├── package.json
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

### 7.2 状态管理架构

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          状态管理分层                                    │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  服务端状态 (TanStack Query)                                            │
├─────────────────────────────────────────────────────────────────────────┤
│  - API数据缓存                                                          │
│  - 自动重新获取                                                          │
│  - 乐观更新                                                              │
│  - 请求去重                                                              │
│  使用场景: 所有API数据 (产品、供应商、订单等)                            │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  客户端状态 (Zustand)                                                    │
├─────────────────────────────────────────────────────────────────────────┤
│  - 认证状态 (token, user)                                               │
│  - UI状态 (侧边栏折叠)                                                   │
│  - 临时表单数据                                                          │
│  使用场景: 不需要持久化到服务器的状态                                     │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  组件状态 (useState/useReducer)                                         │
├─────────────────────────────────────────────────────────────────────────┤
│  - 表单输入值                                                            │
│  - 模态框开关                                                            │
│  - 选中项                                                                │
│  使用场景: 局部UI状态                                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

### 7.3 认证流程

```typescript
// lib/auth/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      login: (token, user) => set({ token, user, isAuthenticated: true }),
      logout: () => set({ token: null, user: null, isAuthenticated: false }),
    }),
    { name: 'auth-storage' }
  )
);
```

```typescript
// lib/api/axios.ts
import axios from 'axios';
import { useAuthStore } from '../auth/authStore';

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL + '/api/v1',
  timeout: 30000,
});

// 请求拦截器 - 添加Token
axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 - 处理401
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### 7.4 组件设计模式

#### 7.4.1 页面组件结构

```typescript
// 典型页面组件结构
export default function ProductsPage() {
  // 1. 状态和Hooks
  const [search, setSearch] = useState('');
  const { data, isLoading, error } = useQuery({
    queryKey: ['products', search],
    queryFn: () => fetchProducts({ search }),
  });

  // 2. 事件处理
  const handleDelete = async (id: number) => {
    // ...
  };

  // 3. 渲染
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <div className="p-6">
      <PageHeader title="产品管理" />
      <SearchBar value={search} onChange={setSearch} />
      <DataTable data={data} onDelete={handleDelete} />
    </div>
  );
}
```

#### 7.4.2 表单组件模式

```typescript
// 使用 React Hook Form + Zod
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const productSchema = z.object({
  code: z.string().min(1, '产品编码必填'),
  name: z.string().min(1, '产品名称必填'),
  price: z.number().positive('价格必须大于0'),
});

type ProductFormData = z.infer<typeof productSchema>;

export function ProductForm({ onSubmit }: Props) {
  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { code: '', name: '', price: 0 },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>产品编码</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* 更多字段... */}
        <Button type="submit">保存</Button>
      </form>
    </Form>
  );
}
```

### 7.5 样式规范

```css
/* Tailwind CSS 类名组织规范 */

/* 布局类优先 */
className="flex flex-col gap-4 p-6"

/* 尺寸类 */
className="w-full h-12 max-w-md"

/* 排版类 */
className="text-lg font-semibold text-gray-900"

/* 背景和边框 */
className="bg-white border rounded-lg shadow-sm"

/* 交互状态 */
className="hover:bg-gray-50 focus:ring-2 disabled:opacity-50"

/* 响应式 */
className="md:flex-row lg:grid-cols-3"
```

---

## 8. 后端架构

### 8.1 目录结构

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI应用入口
│   ├── api/
│   │   ├── __init__.py
│   │   ├── deps.py             # 依赖注入 (认证、数据库)
│   │   ├── api_v1/
│   │   │   ├── __init__.py
│   │   │   ├── api.py          # v1路由聚合
│   │   │   └── endpoints/      # v1端点
│   │   │       ├── auth.py
│   │   │       ├── users.py
│   │   │       ├── products.py
│   │   │       ├── suppliers.py
│   │   │       ├── cruise_orders.py
│   │   │       ├── order_repository.py
│   │   │       ├── data_import.py
│   │   │       ├── data_validation.py
│   │   │       └── ...
│   │   └── api_v2/
│   │       └── endpoints/
│   │           └── excel_generator.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py           # 配置管理
│   │   ├── security.py         # JWT和密码
│   │   ├── exceptions.py       # 自定义异常
│   │   ├── exception_handlers.py
│   │   ├── distributed_lock.py # 分布式锁
│   │   ├── quota_manager.py    # API配额管理
│   │   └── temp_file_manager.py
│   ├── crud/
│   │   ├── __init__.py
│   │   ├── base.py             # 基础CRUD类
│   │   ├── crud_user.py
│   │   ├── crud_product.py
│   │   ├── crud_supplier.py
│   │   └── ...
│   ├── db/
│   │   ├── __init__.py
│   │   ├── base.py             # 导出所有模型
│   │   └── session.py          # 数据库会话
│   ├── models/
│   │   ├── __init__.py
│   │   └── models.py           # SQLAlchemy模型
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── user.py             # Pydantic模式
│   │   ├── product.py
│   │   ├── supplier.py
│   │   ├── cruise_order.py
│   │   └── ...
│   ├── services/
│   │   ├── __init__.py
│   │   ├── cruise_excel_parser.py      # Excel解析
│   │   ├── gemini_pdf_parser.py        # Gemini PDF解析
│   │   ├── data_import_service.py      # 数据导入
│   │   ├── data_validation_service.py  # 数据验证
│   │   ├── order_repository_service.py # 订单仓库
│   │   ├── audit_service.py            # 审计服务
│   │   ├── supabase_storage.py         # 文件存储
│   │   └── validation_engine.py        # 验证引擎
│   └── utils/
│       ├── __init__.py
│       ├── email.py            # 邮件发送
│       ├── gmail_sender.py     # Gmail发送器
│       └── excel.py            # Excel工具
├── alembic/                    # 数据库迁移
│   ├── versions/
│   └── env.py
├── alembic.ini
├── requirements.txt
├── Dockerfile
├── env_vars.yaml               # Cloud Run环境变量 (不提交git)
└── purchase_order_template.xlsx # Excel模板
```

### 8.2 分层架构

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              API层                                       │
├─────────────────────────────────────────────────────────────────────────┤
│  职责:                                                                   │
│    - HTTP请求处理                                                        │
│    - 参数验证 (Pydantic)                                                 │
│    - 认证授权 (依赖注入)                                                 │
│    - 响应序列化                                                          │
│  文件: app/api/api_v1/endpoints/*.py                                    │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                            服务层 (Services)                             │
├─────────────────────────────────────────────────────────────────────────┤
│  职责:                                                                   │
│    - 业务逻辑处理                                                        │
│    - 外部服务调用 (Gemini, Gmail)                                        │
│    - 复杂计算和转换                                                      │
│    - 事务协调                                                            │
│  文件: app/services/*.py                                                │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                            CRUD层                                        │
├─────────────────────────────────────────────────────────────────────────┤
│  职责:                                                                   │
│    - 数据库CRUD操作                                                      │
│    - 查询构建                                                            │
│    - 分页处理                                                            │
│  文件: app/crud/*.py                                                    │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                            模型层 (Models)                               │
├─────────────────────────────────────────────────────────────────────────┤
│  职责:                                                                   │
│    - 数据库表映射                                                        │
│    - 关系定义                                                            │
│    - 字段约束                                                            │
│  文件: app/models/models.py                                             │
└─────────────────────────────────────────────────────────────────────────┘
```

### 8.3 依赖注入

```python
# app/api/deps.py
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import SessionLocal
from app.crud import crud_user
from app.models.models import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")

def get_db():
    """获取数据库会话"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(
    db: Session = Depends(get_db),
    token: str = Depends(oauth2_scheme)
) -> User:
    """获取当前认证用户"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = crud_user.get_by_email(db, email=email)
    if user is None or not user.is_active:
        raise credentials_exception
    return user

def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """确保用户已激活"""
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

def get_admin_user(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """确保用户是管理员"""
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

def get_superadmin_user(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """确保用户是超级管理员"""
    if current_user.role != "superadmin":
        raise HTTPException(status_code=403, detail="Superadmin access required")
    return current_user
```

### 8.4 CRUD基类

```python
# app/crud/base.py
from typing import Any, Generic, List, Optional, Type, TypeVar
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.base import Base

ModelType = TypeVar("ModelType", bound=Base)
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)

class CRUDBase(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    def __init__(self, model: Type[ModelType]):
        self.model = model

    def get(self, db: Session, id: Any) -> Optional[ModelType]:
        return db.query(self.model).filter(self.model.id == id).first()

    def get_multi(
        self, db: Session, *, skip: int = 0, limit: int = 100
    ) -> List[ModelType]:
        return db.query(self.model).offset(skip).limit(limit).all()

    def create(self, db: Session, *, obj_in: CreateSchemaType) -> ModelType:
        obj_in_data = obj_in.model_dump()
        db_obj = self.model(**obj_in_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self, db: Session, *, db_obj: ModelType, obj_in: UpdateSchemaType
    ) -> ModelType:
        obj_data = obj_in.model_dump(exclude_unset=True)
        for field, value in obj_data.items():
            setattr(db_obj, field, value)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def remove(self, db: Session, *, id: int) -> ModelType:
        obj = db.query(self.model).get(id)
        db.delete(obj)
        db.commit()
        return obj
```

### 8.5 配置管理

```python
# app/core/config.py
from pydantic_settings import BaseSettings
from typing import List, Optional

class Settings(BaseSettings):
    # 应用配置
    PROJECT_NAME: str = "Cruise Supply Chain System"
    ENV: str = "development"
    DEBUG: bool = True

    # 数据库配置
    POSTGRES_SERVER: Optional[str] = None
    POSTGRES_USER: Optional[str] = None
    POSTGRES_PASSWORD: Optional[str] = None
    POSTGRES_DB: Optional[str] = None
    SUPABASE_DB_URL: Optional[str] = None

    # 安全配置
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_DAYS: int = 7

    # CORS配置
    ALLOWED_ORIGINS: str = ""

    # AI服务配置
    GOOGLE_API_KEY: Optional[str] = None
    DOCUMENT_AI_PROJECT_ID: Optional[str] = None
    DOCUMENT_AI_PROCESSOR_ID: Optional[str] = None
    DOCUMENT_AI_LOCATION: str = "us"

    # Supabase配置
    SUPABASE_URL: Optional[str] = None
    SUPABASE_ANON_KEY: Optional[str] = None
    SUPABASE_SERVICE_KEY: Optional[str] = None

    @property
    def DATABASE_URL(self) -> str:
        if self.SUPABASE_DB_URL:
            return self.SUPABASE_DB_URL
        return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}/{self.POSTGRES_DB}"

    @property
    def CORS_ORIGINS(self) -> List[str]:
        if self.ALLOWED_ORIGINS:
            return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]
        return ["http://localhost:3000"]

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
```

---

## 9. AI与外部服务集成

### 9.1 Gemini PDF解析

#### 9.1.1 架构概览

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        Gemini PDF解析流程                                │
└─────────────────────────────────────────────────────────────────────────┘

PDF文件 → 图像转换 → Gemini API调用 → 结果解析 → 数据标准化 → 存储
              ↓              ↓               ↓              ↓
         pdf2image      Gemini 2.5 Flash   JSON提取    normalize_currency()
```

#### 9.1.2 核心代码

```python
# app/services/gemini_pdf_parser.py

import google.generativeai as genai
from pdf2image import convert_from_bytes
import json
import re

class GeminiPDFParser:
    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-2.5-flash')

    async def parse_pdf(self, pdf_content: bytes) -> dict:
        """解析PDF采购订单"""
        # 1. PDF转图像
        images = convert_from_bytes(pdf_content, dpi=150)

        # 2. 构建提示词
        prompt = """
        请分析这份采购订单PDF，提取以下信息：
        1. 订单基本信息：PO号、供应商名称、日期、交付地址
        2. 产品明细列表：产品编码、名称、数量、单位、单价、金额
        3. 订单总金额和货币

        请以JSON格式返回，结构如下：
        {
            "po_number": "...",
            "supplier_name": "...",
            "order_date": "YYYY-MM-DD",
            "delivery_date": "YYYY-MM-DD",
            "currency": "USD/JPY/...",
            "items": [
                {
                    "code": "...",
                    "name": "...",
                    "quantity": 0,
                    "unit": "...",
                    "unit_price": 0.00,
                    "amount": 0.00
                }
            ],
            "total_amount": 0.00
        }
        """

        # 3. 调用Gemini API
        response = self.model.generate_content([prompt] + images)

        # 4. 解析响应
        result = self._extract_json(response.text)

        # 5. 数据标准化
        result['currency'] = normalize_currency(result.get('currency', 'USD'))

        return result

    def _extract_json(self, text: str) -> dict:
        """从响应文本中提取JSON"""
        # 尝试找到JSON块
        json_match = re.search(r'\{[\s\S]*\}', text)
        if json_match:
            return json.loads(json_match.group())
        raise ValueError("无法从响应中提取JSON")


def normalize_currency(currency_str: str) -> str:
    """
    货币代码标准化

    将各种货币表示转换为ISO 4217标准代码

    示例:
        "S-US Dollar" -> "USD"
        "Japanese Yen" -> "JPY"
        "US$" -> "USD"
    """
    if not currency_str:
        return "USD"

    currency_str = currency_str.upper().strip()

    # 已经是标准代码
    standard_codes = ["USD", "JPY", "EUR", "AUD", "CNY", "SGD", "NZD", "GBP"]
    if currency_str in standard_codes:
        return currency_str

    # 映射表
    currency_map = {
        # 美元变体
        "US DOLLAR": "USD", "US-DOLLAR": "USD", "S-US DOLLAR": "USD",
        "DOLLAR": "USD", "US$": "USD", "$": "USD",
        # 日元变体
        "JAPANESE YEN": "JPY", "YEN": "JPY", "¥": "JPY", "JP¥": "JPY",
        # 欧元变体
        "EURO": "EUR", "€": "EUR",
        # 澳元变体
        "AUSTRALIAN DOLLAR": "AUD", "AU$": "AUD", "A$": "AUD",
        # 人民币变体
        "CHINESE YUAN": "CNY", "RMB": "CNY", "RENMINBI": "CNY",
    }

    # 清理并查找
    cleaned = re.sub(r'[^A-Z\s$€¥]', '', currency_str)
    for pattern, code in currency_map.items():
        if pattern in cleaned:
            return code

    # 默认返回USD
    return "USD"
```

### 9.2 Google Document AI OCR

```python
# app/services/gemini_pdf_parser.py (OCR部分)

from google.cloud import documentai_v1 as documentai
import asyncio

class DocumentAIOCR:
    def __init__(self, project_id: str, processor_id: str, location: str = "us"):
        self.client = documentai.DocumentProcessorServiceClient()
        self.processor_name = f"projects/{project_id}/locations/{location}/processors/{processor_id}"

    async def process_pdf(self, pdf_content: bytes) -> str:
        """异步处理PDF进行OCR"""
        # Document AI限制：单次处理≤15页
        page_count = self._get_page_count(pdf_content)

        if page_count > 15:
            # 分块处理
            chunks = self._split_pdf(pdf_content, chunk_size=15)
            results = await asyncio.gather(*[
                self._process_chunk(chunk) for chunk in chunks
            ])
            return "\n".join(results)
        else:
            return await self._process_chunk(pdf_content)

    async def _process_chunk(self, pdf_chunk: bytes) -> str:
        """处理单个PDF块"""
        document = documentai.RawDocument(
            content=pdf_chunk,
            mime_type="application/pdf"
        )

        request = documentai.ProcessRequest(
            name=self.processor_name,
            raw_document=document
        )

        # 异步调用
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(
            None,
            lambda: self.client.process_document(request=request)
        )

        return result.document.text
```

### 9.3 Gmail邮件发送

```python
# app/utils/gmail_sender.py

import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email import encoders
from typing import List, Tuple, Optional
import logging

logger = logging.getLogger(__name__)

class GmailSender:
    def __init__(self, email: str, app_password: str):
        """
        初始化Gmail发送器

        Args:
            email: Gmail邮箱地址
            app_password: Gmail应用专用密码 (不是账号密码)
        """
        self.email = email
        self.app_password = app_password
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587

    def send_email(
        self,
        to_emails: List[str],
        subject: str,
        body: str,
        attachments: List[dict] = None,
        cc_emails: List[str] = None,
        is_html: bool = False
    ) -> Tuple[bool, Optional[str]]:
        """
        发送邮件

        Args:
            to_emails: 收件人列表
            subject: 邮件主题
            body: 邮件正文
            attachments: 附件列表 [{"content": bytes, "filename": str, "content_type": str}]
            cc_emails: 抄送列表
            is_html: 正文是否为HTML

        Returns:
            (成功标志, 错误信息)
        """
        try:
            # 创建邮件
            msg = MIMEMultipart()
            msg['From'] = self.email
            msg['To'] = ', '.join(to_emails)
            msg['Subject'] = subject

            if cc_emails:
                msg['Cc'] = ', '.join(cc_emails)

            # 添加正文
            content_type = 'html' if is_html else 'plain'
            msg.attach(MIMEText(body, content_type, 'utf-8'))

            # 添加附件
            if attachments:
                for attachment in attachments:
                    part = MIMEBase('application', 'octet-stream')
                    part.set_payload(attachment['content'])
                    encoders.encode_base64(part)

                    # 处理文件名编码
                    filename = attachment['filename']
                    part.add_header(
                        'Content-Disposition',
                        'attachment',
                        filename=('utf-8', '', filename)
                    )
                    msg.attach(part)

            # 发送邮件
            all_recipients = to_emails + (cc_emails or [])

            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.email, self.app_password)
                server.sendmail(self.email, all_recipients, msg.as_string())

            logger.info(f"邮件发送成功: {to_emails}")
            return True, None

        except Exception as e:
            error_msg = str(e)
            logger.error(f"邮件发送失败: {error_msg}")
            return False, error_msg
```

### 9.4 Excel生成器

```python
# app/api/api_v2/endpoints/excel_generator.py

from openpyxl import load_workbook
from openpyxl.styles import Font, Alignment, Border, Side
from io import BytesIO
from pathlib import Path
from datetime import datetime

def create_purchase_order_excel(request: PurchaseOrderRequest, supplier, db) -> bytes:
    """
    生成采购订单Excel

    根据国家代码自动调整语言：
    - JPN: 日语模板
    - 其他: 英语模板
    """
    # 加载模板
    template_path = Path(__file__).parent.parent.parent.parent / "purchase_order_template.xlsx"
    workbook = load_workbook(template_path)
    worksheet = workbook.active

    # 确定国家/语言
    is_japan = request.country_code.upper() == "JPN" if request.country_code else True

    # 设置工作表名称
    current_date = datetime.now()
    if is_japan:
        worksheet.title = f"{current_date.strftime('%m%d')}発注書 (ML)"
    else:
        worksheet.title = f"{current_date.strftime('%m%d')} Purchase Order (ML)"

    # 填充供应商信息
    worksheet['A3'] = supplier.name
    worksheet['A4'] = supplier.email

    if is_japan:
        worksheet['A5'] = f"担当者：{supplier.contact}" if supplier.contact else ""
        worksheet['H11'] = "担当：Ms.トウ 080-6259-5888"
    else:
        worksheet['A5'] = f"Contact: {supplier.contact}" if supplier.contact else ""
        worksheet['H11'] = "Contact: Ms. Tou +81-80-6259-5888"

    # 填充船名
    if request.ship_name:
        if is_japan:
            worksheet['I12'] = f"船名【{request.ship_name}】"
        else:
            worksheet['I12'] = f"Ship: {request.ship_name}"

    # 填充产品明细 (从第22行开始)
    start_row = 22
    for i, product in enumerate(request.products):
        row = start_row + i
        worksheet[f'A{row}'] = i + 1                    # 序号
        worksheet[f'B{row}'] = product.po_number        # PO号
        worksheet[f'C{row}'] = product.product_code     # 产品编码
        worksheet[f'D{row}'] = product.product_name_jp if is_japan else product.product_name_en
        worksheet[f'F{row}'] = product.pack_size        # 包装规格
        worksheet[f'H{row}'] = product.quantity         # 数量
        worksheet[f'I{row}'] = product.unit             # 单位
        worksheet[f'J{row}'] = product.unit_price       # 单价
        worksheet[f'K{row}'] = product.amount           # 金额

    # 填充合计
    total_row = start_row + len(request.products) + 1
    worksheet[f'K{total_row}'] = request.total_amount

    # 保存到BytesIO
    output = BytesIO()
    workbook.save(output)
    output.seek(0)

    return output.getvalue()
```

---

## 10. 安全机制

### 10.1 认证与授权

#### 10.1.1 JWT Token结构

```json
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "user@example.com",
    "exp": 1737849600,
    "iat": 1737244800,
    "jti": "unique-token-id"
  },
  "signature": "..."
}
```

#### 10.1.2 密码加密

```python
# app/core/security.py
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)
```

### 10.2 CORS配置

```python
# app/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 10.3 敏感数据保护

#### 10.3.1 邮件配置加密

```python
# 邮件密码使用AES加密存储
from cryptography.fernet import Fernet

def encrypt_password(password: str, key: bytes) -> str:
    f = Fernet(key)
    return f.encrypt(password.encode()).decode()

def decrypt_password(encrypted: str, key: bytes) -> str:
    f = Fernet(key)
    return f.decrypt(encrypted.encode()).decode()
```

#### 10.3.2 环境变量管理

```yaml
# env_vars.yaml (不提交到git)
ENV: production
SECRET_KEY: your-secret-key
GOOGLE_API_KEY: your-api-key
SUPABASE_DB_URL: your-database-url
```

### 10.4 输入验证

```python
# 使用Pydantic进行严格的输入验证
from pydantic import BaseModel, EmailStr, validator

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str

    @validator('password')
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError('密码至少8个字符')
        return v
```

### 10.5 SQL注入防护

```python
# SQLAlchemy ORM自动防止SQL注入
# 正确做法
user = db.query(User).filter(User.email == email).first()

# 错误做法 (不要使用)
# db.execute(f"SELECT * FROM users WHERE email = '{email}'")
```

---

## 11. 部署指南

### 11.1 开发环境搭建

#### 11.1.1 前端

```bash
# 1. 克隆代码
git clone https://github.com/your-repo/cruise-system.git
cd cruise-system/admin-frontend

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env.local
# 编辑 .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:8000
# NEXT_PUBLIC_API_VERSION=/api/v1
# NEXT_PUBLIC_ENV=development

# 4. 启动开发服务器
npm run dev
# 访问 http://localhost:3000
```

#### 11.1.2 后端

```bash
# 1. 进入后端目录
cd cruise-system/backend

# 2. 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 3. 安装依赖
pip install -r requirements.txt

# 4. 配置环境变量
cp .env.example .env
# 编辑 .env:
# POSTGRES_SERVER=localhost
# POSTGRES_USER=postgres
# POSTGRES_PASSWORD=postgres
# POSTGRES_DB=cruise_dev
# SECRET_KEY=your-dev-secret-key

# 5. 初始化数据库
alembic upgrade head

# 6. 启动开发服务器
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
# 访问 http://localhost:8000/docs (API文档)
```

### 11.2 生产环境部署

#### 11.2.1 前端 (Vercel)

```bash
# 1. 安装Vercel CLI
npm i -g vercel

# 2. 登录Vercel
vercel login

# 3. 配置环境变量 (在Vercel Dashboard)
# NEXT_PUBLIC_API_URL=https://cruise-backend-xxx.run.app
# NEXT_PUBLIC_API_VERSION=/api/v1
# NEXT_PUBLIC_ENV=production

# 4. 部署
cd admin-frontend
vercel --prod
```

#### 11.2.2 后端 (Google Cloud Run)

```bash
# 1. 安装gcloud CLI并登录
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# 2. 准备环境变量文件
# 创建 env_vars.yaml (不要提交到git)
cat > env_vars.yaml << EOF
ENV: production
SUPABASE_DB_URL: postgresql://...
SECRET_KEY: your-production-secret
GOOGLE_API_KEY: your-api-key
ALLOWED_ORIGINS: https://your-frontend.vercel.app
EOF

# 3. 构建并部署
cd backend
gcloud run deploy cruise-backend \
  --source . \
  --region asia-northeast1 \
  --allow-unauthenticated \
  --env-vars-file env_vars.yaml
```

#### 11.2.3 Dockerfile

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app

# 安装系统依赖 (pdf2image需要)
RUN apt-get update && apt-get install -y \
    poppler-utils \
    && rm -rf /var/lib/apt/lists/*

# 安装Python依赖
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制应用代码
COPY . .

# 暴露端口
EXPOSE 8080

# 启动命令
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]
```

### 11.3 数据库迁移

```bash
# 生产环境数据库迁移
# 1. 设置数据库连接
export SUPABASE_DB_URL="postgresql://..."

# 2. 运行迁移
cd backend
alembic upgrade head

# 3. 验证迁移
alembic current
```

---

## 12. 开发指南

### 12.1 代码规范

#### 12.1.1 Python代码规范

```python
# 1. 类型注解
def get_user(db: Session, user_id: int) -> Optional[User]:
    ...

# 2. 文档字符串
def calculate_total(items: List[OrderItem]) -> Decimal:
    """
    计算订单总金额

    Args:
        items: 订单项目列表

    Returns:
        订单总金额

    Raises:
        ValueError: 当项目列表为空时
    """
    ...

# 3. 异常处理
try:
    result = external_api.call()
except ExternalAPIError as e:
    logger.error(f"API调用失败: {e}")
    raise HTTPException(status_code=502, detail="外部服务不可用")
```

#### 12.1.2 TypeScript代码规范

```typescript
// 1. 接口定义
interface Product {
  id: number;
  code: string;
  name: string;
  price: number;
}

// 2. 组件命名
// 文件名: ProductList.tsx
export function ProductList({ products }: ProductListProps) { ... }

// 3. 自定义Hook命名
// 文件名: useProducts.ts
export function useProducts() { ... }
```

### 12.2 Git工作流

```bash
# 1. 功能开发
git checkout -b feature/add-new-feature
# 编写代码...
git add .
git commit -m "feat: 添加新功能描述"
git push origin feature/add-new-feature
# 创建PR

# 2. Bug修复
git checkout -b fix/bug-description
# 修复代码...
git commit -m "fix: 修复问题描述"

# 3. 提交信息规范
# feat: 新功能
# fix: Bug修复
# docs: 文档更新
# style: 代码格式
# refactor: 重构
# test: 测试
# chore: 构建/工具
```

### 12.3 添加新功能指南

#### 12.3.1 添加新API端点

```python
# 1. 创建Schema (app/schemas/new_feature.py)
from pydantic import BaseModel

class NewFeatureCreate(BaseModel):
    name: str
    value: int

class NewFeature(NewFeatureCreate):
    id: int

    class Config:
        from_attributes = True

# 2. 创建CRUD (app/crud/crud_new_feature.py)
from app.crud.base import CRUDBase
from app.models.models import NewFeature
from app.schemas.new_feature import NewFeatureCreate, NewFeatureUpdate

class CRUDNewFeature(CRUDBase[NewFeature, NewFeatureCreate, NewFeatureUpdate]):
    pass

new_feature = CRUDNewFeature(NewFeature)

# 3. 创建端点 (app/api/api_v1/endpoints/new_feature.py)
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api import deps
from app import crud
from app.schemas.new_feature import NewFeature, NewFeatureCreate

router = APIRouter()

@router.get("/", response_model=list[NewFeature])
def list_features(db: Session = Depends(deps.get_db)):
    return crud.new_feature.get_multi(db)

# 4. 注册路由 (app/api/api_v1/api.py)
from app.api.api_v1.endpoints import new_feature
api_router.include_router(new_feature.router, prefix="/new-features", tags=["new-features"])
```

#### 12.3.2 添加新前端页面

```typescript
// 1. 创建页面 (src/app/dashboard/new-feature/page.tsx)
'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchNewFeatures } from '@/lib/api/new-feature';

export default function NewFeaturePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['new-features'],
    queryFn: fetchNewFeatures,
  });

  if (isLoading) return <div>加载中...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">新功能</h1>
      {/* 内容 */}
    </div>
  );
}

// 2. 创建API客户端 (src/lib/api/new-feature.ts)
import axiosInstance from './axios';

export async function fetchNewFeatures() {
  const response = await axiosInstance.get('/new-features');
  return response.data;
}

// 3. 更新侧边栏 (src/components/layout/Sidebar.tsx)
const menuItems = [
  // ...
  { name: '新功能', href: '/dashboard/new-feature', icon: IconName },
];
```

### 12.4 测试

```bash
# 后端测试
cd backend
pytest tests/ -v

# 前端测试 (如果配置了)
cd admin-frontend
npm test
```

---

## 13. 故障排查

### 13.1 常见问题

#### 13.1.1 CORS错误

**症状**: 浏览器控制台显示 CORS policy 错误

**解决方案**:
1. 检查后端 `ALLOWED_ORIGINS` 配置
2. 确保包含前端域名
3. 重启后端服务

```python
# backend/app/core/config.py
ALLOWED_ORIGINS: str = "https://your-frontend.vercel.app,http://localhost:3000"
```

#### 13.1.2 JWT认证失败

**症状**: 401 Unauthorized 错误

**排查步骤**:
1. 检查Token是否过期 (7天)
2. 检查 `SECRET_KEY` 是否一致
3. 检查请求头 `Authorization: Bearer <token>`

#### 13.1.3 数据库连接失败

**症状**: 500 Internal Server Error，日志显示数据库连接错误

**排查步骤**:
1. 验证 `SUPABASE_DB_URL` 格式正确
2. 检查数据库服务是否可用
3. 检查连接池配置

```python
# 测试数据库连接
from app.db.session import engine
with engine.connect() as conn:
    result = conn.execute("SELECT 1")
    print(result.fetchone())
```

#### 13.1.4 Gemini API错误

**症状**: PDF解析失败

**排查步骤**:
1. 检查 `GOOGLE_API_KEY` 是否有效
2. 检查API配额是否用尽
3. 检查PDF文件是否损坏

#### 13.1.5 邮件发送失败

**症状**: 邮件无法发送

**排查步骤**:
1. 验证Gmail应用专用密码 (不是账号密码)
2. 检查是否启用了"低安全性应用访问"
3. 检查收件人地址格式

### 13.2 日志查看

```bash
# Cloud Run日志
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=cruise-backend" --limit=100

# 本地开发日志
# 后端日志会输出到终端
# 设置日志级别
export LOG_LEVEL=DEBUG
```

### 13.3 性能问题

#### 13.3.1 数据库查询慢

```python
# 添加索引
CREATE INDEX idx_products_category ON products(category_id);

# 使用eager loading
from sqlalchemy.orm import joinedload
db.query(Product).options(joinedload(Product.category)).all()
```

#### 13.3.2 API响应慢

```python
# 添加缓存
from functools import lru_cache

@lru_cache(maxsize=100)
def get_cached_data(key: str):
    # ...
```

---

## 附录

### A. 环境变量完整列表

#### 后端环境变量

| 变量名 | 必填 | 描述 | 示例 |
|--------|------|------|------|
| ENV | 是 | 环境标识 | production |
| SECRET_KEY | 是 | JWT密钥 | random-string-64-chars |
| SUPABASE_DB_URL | 是 | 数据库连接URL | postgresql://... |
| ALLOWED_ORIGINS | 是 | CORS允许的域名 | https://frontend.com |
| GOOGLE_API_KEY | 否 | Gemini API密钥 | AIza... |
| DOCUMENT_AI_PROJECT_ID | 否 | Document AI项目ID | 123456789 |
| DOCUMENT_AI_PROCESSOR_ID | 否 | Document AI处理器ID | abc123 |
| SUPABASE_URL | 否 | Supabase项目URL | https://xxx.supabase.co |
| SUPABASE_SERVICE_KEY | 否 | Supabase服务密钥 | eyJ... |

#### 前端环境变量

| 变量名 | 必填 | 描述 | 示例 |
|--------|------|------|------|
| NEXT_PUBLIC_API_URL | 是 | 后端API地址 | https://api.example.com |
| NEXT_PUBLIC_API_VERSION | 是 | API版本路径 | /api/v1 |
| NEXT_PUBLIC_ENV | 是 | 环境标识 | production |

### B. 默认账号

```
邮箱: admin@example.com
密码: adminpassword
角色: superadmin
```

### C. API限制

| 服务 | 限制 | 说明 |
|------|------|------|
| Gemini API | 15 RPM (免费) | 每分钟请求数 |
| Document AI | 15页/次 | 单次处理页数限制 |
| Gmail SMTP | 500封/天 | 免费账号限制 |

### D. 参考链接

- [FastAPI官方文档](https://fastapi.tiangolo.com/)
- [Next.js官方文档](https://nextjs.org/docs)
- [Supabase文档](https://supabase.com/docs)
- [Google Gemini API](https://ai.google.dev/docs)
- [shadcn/ui组件](https://ui.shadcn.com/)

---

**文档结束**

> 如有问题，请联系开发团队或提交GitHub Issue。
