# 邮轮供应链管理系统

一个全栈的邮轮供应链管理系统，用于管理产品、供应商、订单和数据导入等核心业务功能。

## 📋 目录

- [项目结构](#🏗️-项目结构)
  - [前端目录结构](#前端目录结构-admin-frontend)
  - [后端目录结构](#后端目录结构-backend)
  - [关键配置文件](#关键配置文件)
- [技术架构](#🛠️-技术架构)
  - [技术栈](#技术栈)
  - [设计模式](#设计模式)
- [功能概览](#🎯-功能概览)
  - [核心功能模块](#核心功能模块)
  - [用户角色](#用户角色)
  - [关键工作流程](#关键工作流程)
- [API文档](#📡-api文档)
  - [认证](#认证)
  - [核心API端点](#核心api端点)
  - [数据库架构概览](#数据库架构概览)
- [环境配置](#⚙️-环境配置)
  - [环境变量](#环境变量)
  - [数据库连接](#数据库连接)
- [本地开发](#🚀-本地开发)
  - [前置要求](#前置要求)
  - [前端设置](#前端设置)
  - [后端设置](#后端设置)
  - [数据库初始化](#数据库初始化)
  - [测试运行](#测试运行)
  - [常见问题解决](#常见问题解决)
- [部署指南](#📦-部署指南)
  - [前端部署](#前端部署-vercel)
  - [后端部署](#后端部署-google-cloud-run)
  - [安全配置](#安全配置注意事项)
  - [数据备份和恢复](#数据备份和恢复)
- [最新更新](#🆕-最新更新)
  - [简化产品上传功能](#简化产品上传功能-2025-07-14)
- [支持与贡献](#📞-支持与贡献)

## 🏗️ 项目结构

### 前端目录结构 (admin-frontend/)

```
admin-frontend/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── dashboard/                # 主要业务页面
│   │   │   ├── products/             # 产品管理
│   │   │   │   ├── upload/           # 🆕 简化产品上传
│   │   │   │   └── components/       # 产品相关组件
│   │   │   ├── data-upload/          # 通用数据上传中心
│   │   │   ├── cruise-orders/        # 邮轮订单管理
│   │   │   ├── suppliers/            # 供应商管理
│   │   │   ├── countries/            # 国家管理
│   │   │   ├── categories/           # 类别管理
│   │   │   ├── ports/                # 港口管理
│   │   │   └── system-check/         # 系统状态检查
│   │   └── login/                    # 登录页面
│   ├── components/                   # 共享组件
│   │   ├── ui/                       # 基础UI组件
│   │   ├── layout/                   # 布局组件
│   │   └── products/                 # 🆕 产品专用组件
│   ├── lib/                          # 工具库
│   │   ├── api/                      # API客户端
│   │   ├── auth/                     # 认证逻辑
│   │   └── utils/                    # 工具函数
│   └── styles/                       # 样式文件
├── public/                           # 静态资源
├── .env.local                        # 本地环境变量
├── .env.production                   # 生产环境变量
└── package.json                      # 依赖配置
```

### 后端目录结构 (backend/)

```
backend/
├── app/
│   ├── api/
│   │   └── api_v1/
│   │       ├── endpoints/            # API端点
│   │       │   ├── products_upload.py # 🆕 产品专用上传API
│   │       │   ├── file_upload.py    # 通用文件上传API
│   │       │   ├── products.py       # 产品管理API
│   │       │   ├── auth.py           # 认证API
│   │       │   ├── cruise_orders.py  # 邮轮订单API
│   │       │   └── ...               # 其他业务API
│   │       └── api.py                # 路由配置
│   ├── core/                         # 核心配置
│   │   ├── config.py                 # 应用配置
│   │   ├── security.py               # 安全配置
│   │   └── database.py               # 数据库配置
│   ├── models/                       # 数据模型
│   │   └── models.py                 # SQLAlchemy模型
│   ├── services/                     # 业务逻辑服务
│   └── utils/                        # 工具函数
├── env_vars.yaml                     # 环境变量配置
├── Dockerfile                        # Docker配置
└── requirements.txt                  # Python依赖
```

### 关键配置文件

| 文件 | 用途 |
|------|------|
| `admin-frontend/.env.production` | 前端生产环境配置 |
| `backend/env_vars.yaml` | 后端环境变量配置 |
| `backend/app/core/config.py` | 应用核心配置 |
| `admin-frontend/next.config.js` | Next.js配置 |

## 🛠️ 技术架构

### 技术栈

**前端:**
- **框架**: Next.js 15.2.4 (App Router)
- **运行时**: React 19.1.0
- **语言**: TypeScript 5.8.2
- **UI库**: Tailwind CSS 4.0.17 + shadcn/ui (Radix UI)
- **状态管理**: TanStack Query 5.70.0 + Zustand 5.0.3
- **图标**: Lucide React 0.511.0
- **表单**: React Hook Form 7.55.0 + Zod 3.24.2
- **通知**: Sonner 2.0.2
- **HTTP客户端**: Axios 1.8.4

**后端:**
- **框架**: FastAPI 0.115.8
- **语言**: Python 3.9+
- **ASGI服务器**: Uvicorn 0.34.0
- **ORM**: SQLAlchemy 2.0.37
- **数据验证**: Pydantic 2.10.6
- **认证**: JWT (python-jose 3.3.0)
- **密码加密**: Passlib 1.7.4 (bcrypt)
- **文件处理**: pandas 2.2.3, openpyxl 3.1.5
- **数据库驱动**: psycopg2-binary 2.9.10
- **部署**: Docker + Google Cloud Run

**数据库:**
- **主数据库**: Supabase (PostgreSQL)
- **连接方式**: Direct connection + Transaction pooler

**部署平台:**
- **前端**: Vercel
- **后端**: Google Cloud Run
- **数据库**: Supabase

### 设计模式

- **前端**: 组件化设计，页面级路由，API层抽象
- **后端**: RESTful API，依赖注入，分层架构
- **数据库**: 关系型设计，外键约束，事务管理

## 🎯 功能概览

### 核心功能模块

#### 1. 产品管理
- **产品CRUD**: 创建、查看、编辑、删除产品
- **批量导入**: 🆕 简化的产品上传流程
- **分类筛选**: 按国家、类别筛选产品
- **搜索功能**: 按名称或代码搜索

#### 2. 数据上传中心
- **多类型支持**: 国家、类别、供应商、港口、产品
- **文件验证**: CSV/Excel格式验证
- **预检查**: 数据重复检测和验证
- **批量处理**: 支持大文件上传

#### 3. 邮轮订单管理
- **订单处理**: Excel文件解析和订单创建
- **产品匹配**: 自动匹配数据库中的产品
- **供应商分配**: 按类别匹配供应商
- **询价管理**: 批量发送询价邮件

#### 4. 供应商管理
- **供应商信息**: 基本信息和联系方式
- **产品关联**: 多对多关系管理
- **类别管理**: 供应商专业领域

#### 5. 系统管理
- **用户认证**: JWT基础的登录系统
- **系统检查**: 数据库状态和完整性检查
- **权限控制**: 基于角色的访问控制

### 用户角色

- **超级管理员 (superadmin)**: 最高权限，可管理所有功能包括用户删除
- **管理员 (admin)**: 完全访问权限，可管理所有业务功能和创建用户
- **操作员 (user)**: 日常操作权限，产品和订单管理，无用户管理权限

### 关键工作流程

#### 🆕 简化产品上传流程 (新设计)

```
1. 文件选择
   ├── 拖拽上传 或 点击选择
   ├── 文件类型验证 (CSV/Excel)
   └── 文件大小检查 (最大10MB)

2. 自动处理
   ├── 文件解析和数据验证
   ├── 重复产品检测 (自动跳过)
   ├── 外键关系验证
   ├── 逐行提交 (避免批量INSERT问题)
   └── 实时进度反馈

3. 结果显示
   ├── 成功数量统计
   ├── 跳过重复数据统计
   ├── 错误详情 (用户友好的错误信息)
   └── 继续上传或查看产品列表
```

#### 传统数据上传流程

```
1. 选择数据类型 → 2. 文件上传 → 3. 预检查确认 → 4. 执行导入
```

### 集成点说明

#### 前后端集成
- **API通信**: 基于RESTful API，使用Axios进行HTTP请求
- **认证集成**: JWT token自动附加到请求头
- **错误处理**: 统一的错误响应格式和前端错误处理
- **状态管理**: TanStack Query管理服务器状态和缓存

#### 数据库集成
- **ORM映射**: SQLAlchemy模型与数据库表的映射
- **迁移管理**: Alembic管理数据库结构变更
- **连接池**: 自动管理数据库连接和事务
- **数据验证**: Pydantic模型验证请求和响应数据

## 📡 API文档

### 认证

所有API端点（除登录外）都需要JWT认证：

```http
Authorization: Bearer <jwt_token>
```

### 核心API端点

#### 认证相关
```http
POST /api/v1/auth/login          # 用户登录
POST /api/v1/auth/refresh        # 刷新token
```

#### 🆕 产品上传API (新增)
```http
POST /api/v1/file-upload/products/upload-simple
```

**特点:**
- 简化的单步上传流程
- 自动处理重复数据
- 逐行提交避免批量INSERT问题
- 详细的字段级错误信息

**请求格式:**
```javascript
FormData {
  file: File,           // CSV或Excel文件
  upload_id: string     // 唯一上传标识
}
```

**响应格式:**
```json
{
  "success_count": 120,
  "error_count": 2,
  "skipped_count": 5,
  "errors": ["第5行: 价格格式错误..."],
  "skipped_items": ["第10行: 产品已存在"],
  "new_products": [...],
  "duplicate_products": [...],
  "error_products": [...]
}
```

#### 通用数据上传API (现有)
```http
POST /api/v1/file-upload/upload-data
POST /api/v1/file-upload/precheck-data
POST /api/v1/file-upload/validate-file
```

#### 产品管理
```http
GET    /api/v1/products              # 获取产品列表
POST   /api/v1/products              # 创建产品
GET    /api/v1/products/{id}         # 获取产品详情
PUT    /api/v1/products/{id}         # 更新产品
DELETE /api/v1/products/{id}         # 删除产品
```

#### 邮轮订单
```http
GET    /api/v1/cruise-orders         # 获取订单列表
POST   /api/v1/cruise-orders         # 创建订单
GET    /api/v1/cruise-orders/{id}    # 获取订单详情
```

#### 基础数据管理
```http
GET    /api/v1/countries             # 国家列表
GET    /api/v1/categories            # 类别列表
GET    /api/v1/suppliers             # 供应商列表
GET    /api/v1/ports                 # 港口列表
GET    /api/v1/companies             # 公司列表
GET    /api/v1/ships                 # 船舶列表
```

#### 用户管理
```http
GET    /api/v1/users                 # 获取用户列表 (管理员权限)
POST   /api/v1/users                 # 创建用户 (管理员权限)
GET    /api/v1/users/{id}            # 获取用户详情
PUT    /api/v1/users/{id}            # 更新用户 (管理员权限)
DELETE /api/v1/users/{id}            # 删除用户 (超级管理员权限)
```

#### 产品供应商关系
```http
GET    /api/v1/product-suppliers     # 获取产品供应商关系
POST   /api/v1/product-suppliers     # 创建关系
DELETE /api/v1/product-suppliers/{id} # 删除关系
```

#### 邮件模板
```http
GET    /api/v1/email-templates       # 获取邮件模板列表
POST   /api/v1/email-templates       # 创建邮件模板
PUT    /api/v1/email-templates/{id}  # 更新邮件模板
```

#### 订单工具
```http
POST   /api/v1/order-utils/parse     # 解析订单文件
POST   /api/v1/order-utils/match     # 产品匹配
```

#### 仪表板
```http
GET    /api/v1/dashboard/stats       # 获取仪表板统计数据
```

#### 系统状态
```http
GET    /api/v1/system/status         # 系统状态检查
GET    /api/v1/system/data-quality-analysis # 数据质量分析
GET    /api/v1/health                # 健康检查
```

### 数据库架构概览

#### 核心表结构

```sql
-- 产品表 (products)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    product_name_en VARCHAR(255) NOT NULL,
    product_name_jp VARCHAR(255),
    code VARCHAR(50),
    country_id INTEGER REFERENCES countries(id),
    category_id INTEGER REFERENCES categories(id),
    supplier_id INTEGER REFERENCES suppliers(id),
    port_id INTEGER REFERENCES ports(id),
    unit VARCHAR(50),
    price DECIMAL(10,2),
    unit_size VARCHAR(50),
    pack_size VARCHAR(100),
    country_of_origin VARCHAR(100),
    brand VARCHAR(100),
    currency VARCHAR(10) DEFAULT 'JPY',
    effective_from TIMESTAMP WITH TIME ZONE,
    effective_to TIMESTAMP WITH TIME ZONE,
    status BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 其他核心表
countries (id, name, code)
categories (id, name, description)
suppliers (id, name, contact_info)
ports (id, name, country_id)
cruise_orders (id, order_data, status)
```

## ⚙️ 环境配置

### 环境变量

#### 前端 (.env.production)
```bash
NEXT_PUBLIC_API_URL=https://cruise-backend-1083982545507.asia-northeast1.run.app
```

#### 后端 (env_vars.yaml)
```yaml
DATABASE_URL: postgresql://postgres:[password]@[host]:5432/postgres
SUPABASE_URL: https://[project].supabase.co
SUPABASE_KEY: [anon_key]
SECRET_KEY: [jwt_secret]
ALLOWED_ORIGINS: https://curisedbfronted.vercel.app,http://localhost:3000
FRONTEND_URL: https://curisedbfronted.vercel.app
```

### 数据库连接

**Supabase配置:**
- 项目ID: `xadqiqxwzkeygndcvexz`
- 连接方式: Direct connection + Transaction pooler
- 端口: 5432 (Direct) / 6543 (Pooler)

## 🚀 本地开发

### 前置要求

- Node.js 18+
- Python 3.9+
- Git

### 前端设置

```bash
# 克隆项目
git clone https://github.com/Terryzhang-jp/curise_fullstack_project.git
cd curise_fullstack_project/admin-frontend

# 安装依赖
npm install

# 配置环境变量
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
echo "NEXT_PUBLIC_API_VERSION=/api/v1" >> .env.local
echo "NEXT_PUBLIC_ENV=development" >> .env.local

# 启动开发服务器
npm run dev
```

访问: http://localhost:3000

**环境变量说明:**
- `NEXT_PUBLIC_API_URL`: 后端API地址
- `NEXT_PUBLIC_API_VERSION`: API版本路径
- `NEXT_PUBLIC_ENV`: 运行环境

### 后端设置

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量（创建 .env 文件）
cat > .env << EOF
# PostgreSQL配置
POSTGRES_SERVER=localhost
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=cruise_system_dev
POSTGRES_PORT=5432

# 应用配置
PROJECT_NAME=Cruise System API
BACKEND_CORS_ORIGINS=["http://localhost:3000","http://localhost:8000"]
SECRET_KEY=your-secret-key-here-change-in-production

# API配置
API_V1_STR=/api/v1
FIRST_SUPERUSER=admin@example.com
FIRST_SUPERUSER_PASSWORD=adminpassword
EOF

# 初始化数据库（如果使用本地PostgreSQL）
python scripts/init_db.py

# 启动开发服务器
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

访问: http://localhost:8000

**API文档:**
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 默认登录账号

```
邮箱: admin@example.com
密码: adminpassword
```

### 数据库初始化

#### 使用Supabase（推荐）
```bash
# 设置Supabase环境变量
export SUPABASE_DB_URL="postgresql://postgres:[password]@[host]:5432/postgres"

# 运行数据库迁移
python -m alembic upgrade head

# 初始化基础数据
python scripts/init_db.py
```

#### 使用本地PostgreSQL
```bash
# 安装PostgreSQL并创建数据库
createdb cruise_system_dev

# 运行迁移和初始化
python -m alembic upgrade head
python scripts/init_db.py
```

### 测试运行

```bash
# 测试数据库连接
python scripts/test_db.py

# 运行系统测试
python scripts/test_system.py

# 运行单元测试（可选）
pytest tests/
```

### 常见问题解决

#### 1. 数据库连接失败
```bash
# 检查数据库状态
python scripts/test_db.py

# 重新初始化数据库
python scripts/init_db.py
```

#### 2. 前端API连接失败
- 检查 `.env.local` 中的 `NEXT_PUBLIC_API_URL` 是否正确
- 确认后端服务器正在运行在 http://localhost:8000
- 检查浏览器控制台的CORS错误

#### 3. 依赖安装失败
```bash
# 清理并重新安装
rm -rf node_modules package-lock.json
npm install

# 或者使用yarn
yarn install
```

## 📦 部署指南

### 前端部署 (Vercel)

```bash
cd admin-frontend

# 安装Vercel CLI
npm i -g vercel

# 配置生产环境变量
echo "NEXT_PUBLIC_API_URL=https://cruise-backend-1083982545507.asia-northeast1.run.app" > .env.production

# 部署到生产环境
vercel --prod
```

**生产URL:** https://curisedbfronted.vercel.app

### 后端部署 (Google Cloud Run)

```bash
cd backend

# 确保已安装并配置 gcloud CLI
gcloud auth login
gcloud config set project [PROJECT_ID]

# 部署到Cloud Run
gcloud run deploy cruise-backend \
  --source . \
  --platform managed \
  --region asia-northeast1 \
  --allow-unauthenticated \
  --memory 1Gi \
  --cpu 1 \
  --timeout 300 \
  --max-instances 10 \
  --env-vars-file env_vars.yaml
```

**生产URL:** https://cruise-backend-1083982545507.asia-northeast1.run.app

### CORS配置同步

部署后需要更新后端CORS配置以包含新的前端URL：

```bash
# 更新 env_vars.yaml 中的 ALLOWED_ORIGINS
# 重新部署后端
gcloud run deploy cruise-backend --env-vars-file env_vars.yaml
```

### 安全配置注意事项

#### 生产环境安全检查清单

**🔐 必须修改的默认配置:**
```bash
# 1. 生成强密钥（必须）
export SECRET_KEY=$(python -c "import secrets; print(secrets.token_urlsafe(32))")

# 2. 修改默认管理员密码
export FIRST_SUPERADMIN_PASSWORD="your-strong-password-here"

# 3. 配置安全的数据库连接
export SUPABASE_DB_URL="postgresql://postgres:[strong-password]@[host]:5432/postgres"
```

**🛡️ CORS安全配置:**
- 开发环境：允许所有域名 (`["*"]`)
- 生产环境：仅允许特定域名
- 自动根据环境变量调整配置

**🔑 JWT安全设置:**
- 算法：HS256
- 过期时间：7天（可配置）
- 密钥：32字节随机生成
- 生产环境强制要求设置SECRET_KEY

**🔒 密码安全:**
- 使用bcrypt加密
- 支持密码复杂度验证
- 防止暴力破解攻击

#### 权限控制说明

**用户角色层级:**
1. **superadmin**: 系统最高权限
   - 可删除用户
   - 可管理所有系统功能

2. **admin**: 管理员权限
   - 可创建和编辑用户（除superadmin外）
   - 可管理所有业务功能

3. **user**: 普通用户权限
   - 只能访问业务功能
   - 无用户管理权限

**API权限验证:**
- 所有API端点都需要JWT认证
- 基于角色的访问控制(RBAC)
- 自动验证token有效性和用户状态

## 🆕 最新更新

### 简化产品上传功能 (2025-07-14)

#### 新增功能
- **独立产品上传页面**: `/dashboard/products/upload`
- **简化流程**: 从5步减少到3步 (选择文件 → 自动处理 → 显示结果)
- **拖拽上传**: 支持拖拽文件上传
- **实时进度**: 准确的进度显示 (网络传输 + 服务器处理)
- **智能错误处理**: 用户友好的字段级错误信息

#### 技术改进
- **隔离设计**: 完全独立于现有上传功能，零风险
- **逐行提交**: 解决SQLAlchemy批量INSERT的参数错位问题
- **唯一标识**: 基于时间戳的上传ID，避免竞态条件
- **增强验证**: 价格格式处理、字段长度验证
- **内存优化**: 改进的文件处理和清理机制

#### 设计原则
- **Less is More**: 简化用户操作，减少认知负担
- **用户友好**: 技术错误转换为易懂的提示信息
- **设计一致性**: 与现有UI系统无缝集成
- **向后兼容**: 保持所有现有API不变

#### 对比分析

| 特性 | 新产品上传 | 传统数据上传 |
|------|------------|--------------|
| 操作步骤 | 3步 | 5步 |
| 用户确认 | 自动处理 | 手动确认 |
| 进度显示 | 实时准确 | 基础进度 |
| 错误信息 | 字段级详细 | 技术性错误 |
| 重复处理 | 智能跳过 | 需要确认 |
| 技术实现 | 逐行提交 | 批量INSERT |

### 文件结构变更

```
新增文件:
├── admin-frontend/src/app/dashboard/products/upload/page.tsx
├── backend/app/api/api_v1/endpoints/products_upload.py
└── README.md (本文件)

修改文件:
├── admin-frontend/src/app/dashboard/products/page.tsx (添加上传图标)
├── backend/app/api/api_v1/api.py (添加新路由)
└── backend/env_vars.yaml (更新CORS配置)
```

---

## 📞 支持与贡献

如有问题或建议，请通过以下方式联系：

- **项目仓库**: https://github.com/Terryzhang-jp/curise_fullstack_project
- **问题反馈**: GitHub Issues
- **开发文档**: 本README文件

### 开发贡献指南

1. Fork项目仓库
2. 创建功能分支 (`git checkout -b feature/新功能`)
3. 提交更改 (`git commit -am '添加新功能'`)
4. 推送到分支 (`git push origin feature/新功能`)
5. 创建Pull Request

---

### 数据备份和恢复

#### 数据库备份策略

**Supabase自动备份:**
- 每日自动备份
- 7天保留期（免费版）
- 可通过Supabase Dashboard恢复

**手动备份:**
```bash
# 导出数据库结构和数据
pg_dump $SUPABASE_DB_URL > backup_$(date +%Y%m%d).sql

# 仅导出数据
pg_dump --data-only $SUPABASE_DB_URL > data_backup_$(date +%Y%m%d).sql
```

**恢复数据:**
```bash
# 从备份文件恢复
psql $SUPABASE_DB_URL < backup_20250714.sql
```

#### 配置文件备份

**重要配置文件:**
- `backend/env_vars.yaml` - 生产环境变量
- `admin-frontend/.env.production` - 前端生产配置
- `backend/alembic.ini` - 数据库迁移配置

**版本控制策略:**
- 配置模板文件纳入版本控制
- 敏感信息使用环境变量
- 定期备份生产配置

### 开发工具配置

#### IDE配置推荐

**VSCode配置 (.vscode/settings.json):**
```json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "eslint.workingDirectories": ["admin-frontend"],
  "python.defaultInterpreterPath": "./backend/venv/bin/python"
}
```

**推荐扩展:**
- ES7+ React/Redux/React-Native snippets
- TypeScript Importer
- Tailwind CSS IntelliSense
- Python
- SQLTools

#### 代码格式化

**前端 (Prettier配置):**
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": false,
  "printWidth": 100,
  "tabWidth": 2
}
```

**后端 (Black配置):**
```bash
# 安装代码格式化工具
pip install black isort flake8

# 格式化代码
black backend/
isort backend/
```

### 性能优化建议

#### 前端性能优化

**React Query配置:**
- 缓存时间：5分钟
- 重试次数：1次
- 禁用窗口焦点重新获取

**代码分割:**
```typescript
// 动态导入大型组件
const ProductUpload = lazy(() => import('./ProductUpload'));
```

**图片优化:**
- 使用Next.js Image组件
- 启用图片压缩和WebP格式

#### 后端性能优化

**数据库优化:**
- 外键数据预加载缓存
- 批量操作减少查询次数
- 连接池配置优化

**API响应优化:**
- 分页查询大数据集
- 响应数据压缩
- 适当的缓存策略

### 测试指南

#### 前端测试

```bash
# 安装测试依赖
npm install --save-dev @testing-library/react @testing-library/jest-dom

# 运行测试
npm test

# 生成测试覆盖率报告
npm run test:coverage
```

#### 后端测试

```bash
# 安装测试依赖
pip install pytest pytest-asyncio httpx

# 运行测试
pytest tests/

# 运行特定测试
pytest tests/test_products.py -v
```

#### API测试示例

```python
# tests/test_products_api.py
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_create_product(client: AsyncClient, auth_headers):
    product_data = {
        "product_name_en": "Test Product",
        "country_id": 1,
        "category_id": 1,
        "effective_from": "2025-01-01"
    }
    response = await client.post(
        "/api/v1/products",
        json=product_data,
        headers=auth_headers
    )
    assert response.status_code == 201
```

### 监控和日志

#### 应用监控

**后端监控:**
- Google Cloud Run自动监控
- 请求日志和错误日志
- 性能指标监控

**前端监控:**
- Vercel Analytics
- 错误追踪和性能监控
- 用户行为分析

#### 日志管理

**日志级别:**
- 开发环境：DEBUG
- 生产环境：INFO
- 错误追踪：ERROR

**日志查看:**
```bash
# 查看Cloud Run日志
gcloud logs read --service=cruise-backend --limit=100

# 查看Vercel日志
vercel logs [deployment-url]
```

### 开发最佳实践

#### Git工作流

```bash
# 功能开发流程
git checkout -b feature/new-feature
git add .
git commit -m "feat: 添加新功能"
git push origin feature/new-feature
# 创建Pull Request
```

#### 提交信息规范

- `feat:` 新功能
- `fix:` 修复bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建过程或辅助工具的变动

#### 代码审查检查清单

- [ ] 代码符合项目规范
- [ ] 添加了必要的测试
- [ ] 更新了相关文档
- [ ] 没有硬编码的敏感信息
- [ ] 性能影响评估
- [ ] 安全性检查

---

**最后更新**: 2025-07-14
**版本**: v2.0.0 (简化产品上传版本)