# 快速入门指南

> 本指南帮助开发者在10分钟内启动开发环境

## 前置要求

- Node.js 18+
- Python 3.9+
- PostgreSQL (或使用Supabase)
- Git

## 1. 获取代码

```bash
git clone https://github.com/your-repo/cruise-system.git
cd cruise-system
```

## 2. 启动后端

```bash
# 进入后端目录
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cat > .env << EOF
POSTGRES_SERVER=localhost
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=cruise_dev
SECRET_KEY=dev-secret-key-change-in-production
ALLOWED_ORIGINS=http://localhost:3000
EOF

# 初始化数据库
alembic upgrade head

# 启动服务
uvicorn app.main:app --reload --port 8000
```

**验证**: 访问 http://localhost:8000/docs 查看API文档

## 3. 启动前端

```bash
# 新开终端，进入前端目录
cd admin-frontend

# 安装依赖
npm install

# 配置环境变量
cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_API_VERSION=/api/v1
NEXT_PUBLIC_ENV=development
EOF

# 启动服务
npm run dev
```

**验证**: 访问 http://localhost:3000

## 4. 登录系统

使用默认账号：
- 邮箱: `admin@example.com`
- 密码: `adminpassword`

## 5. 目录结构速览

```
cruise-system/
├── admin-frontend/          # Next.js前端
│   ├── src/app/dashboard/   # 页面组件
│   └── src/lib/api/         # API客户端
├── backend/                 # FastAPI后端
│   ├── app/api/             # API端点
│   ├── app/services/        # 业务逻辑
│   └── app/models/          # 数据模型
└── docs/                    # 文档
```

## 6. 常用开发命令

### 后端

```bash
# 创建数据库迁移
alembic revision -m "描述"

# 运行迁移
alembic upgrade head

# 查看API文档
open http://localhost:8000/docs
```

### 前端

```bash
# 开发模式
npm run dev

# 构建
npm run build

# 检查代码
npm run lint
```

## 7. 核心功能入口

| 功能 | 路径 | 说明 |
|------|------|------|
| 邮轮订单处理 | `/dashboard/cruise-orders` | 核心业务流程 |
| 产品管理 | `/dashboard/products` | 产品CRUD |
| 供应商管理 | `/dashboard/suppliers` | 供应商CRUD |
| 数据导入 | `/dashboard/data-upload` | 批量导入 |
| 系统设置 | `/dashboard/settings` | 邮件配置 |

## 8. 下一步

- 阅读 [TECHNICAL_DOCUMENTATION.md](./TECHNICAL_DOCUMENTATION.md) 了解完整架构
- 查看 `/dashboard/cruise-orders` 理解核心业务流程
- 探索 `backend/app/services/` 了解业务逻辑实现

## 遇到问题？

1. **CORS错误**: 检查后端 `ALLOWED_ORIGINS` 是否包含 `http://localhost:3000`
2. **数据库连接失败**: 确认PostgreSQL服务已启动
3. **登录失败**: 确认已运行 `alembic upgrade head` 初始化数据库

---

> 更多问题请查阅技术文档或提交Issue
