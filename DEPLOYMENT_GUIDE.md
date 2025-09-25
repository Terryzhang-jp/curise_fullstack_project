# 🚀 邮轮供应链管理系统 - 部署指南

## 📋 概述

本系统已经配置为**只需要修改URL就可以进行正确连接**的架构。所有的硬编码问题已经解决，通过环境变量进行配置管理。

## 🔧 部署配置

### 1. 后端部署配置

#### 开发环境 (backend/.env)
```bash
# 环境
ENV=development

# 数据库设置
SUPABASE_DB_URL=postgresql://postgres.xadqiqxwzkeygndcvexz:Qaz246567@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require

# CORS配置 - 开发环境自动允许所有源
FRONTEND_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001
```

#### 生产环境 (backend/.env.production)
```bash
# 环境
ENV=production

# 数据库设置
SUPABASE_DB_URL=postgresql://postgres.xadqiqxwzkeygndcvexz:Qaz246567@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require

# CORS配置 - 生产环境 (⚠️ 部署时修改这些URL)
FRONTEND_URL=https://your-frontend-domain.vercel.app
ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app,https://your-custom-domain.com
```

### 2. 前端部署配置

#### 开发环境 (admin-frontend/.env.local)
```bash
# 开发环境配置
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ENV=development
```

#### 生产环境 (admin-frontend/.env.production)
```bash
# 生产环境配置 (⚠️ 部署时修改这个URL)
NEXT_PUBLIC_API_URL=https://your-backend-domain.com
NEXT_PUBLIC_ENV=production
```

## 🎯 部署步骤

### 步骤1: 部署后端

1. **选择部署平台** (Google Cloud Run / Render / Railway 等)

2. **设置环境变量**:
   ```bash
   ENV=production
   SUPABASE_DB_URL=postgresql://postgres.xadqiqxwzkeygndcvexz:Qaz246567@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require
   SECRET_KEY=pdT0M5o4lzSXK6ZxUQsaA2WDI9YjN3cF1hkLrVgwOPeJ
   FIRST_SUPERADMIN=admin@example.com
   FIRST_SUPERADMIN_PASSWORD=adminpassword
   FRONTEND_URL=https://your-frontend-domain.vercel.app
   ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app
   ```

3. **获取后端URL**: 例如 `https://your-backend-domain.com`

### 步骤2: 部署前端

1. **设置Vercel环境变量**:
   ```bash
   NEXT_PUBLIC_API_URL=https://your-backend-domain.com
   NEXT_PUBLIC_ENV=production
   ```

2. **获取前端URL**: 例如 `https://your-frontend-domain.vercel.app`

### 步骤3: 更新CORS配置

1. **更新后端CORS设置**:
   ```bash
   FRONTEND_URL=https://your-frontend-domain.vercel.app
   ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app
   ```

2. **重新部署后端**以应用新的CORS配置

## ✅ 验证部署

1. **后端健康检查**: `https://your-backend-domain.com/api/v1/health/`
2. **前端访问**: `https://your-frontend-domain.vercel.app`
3. **登录测试**: 使用 `admin@example.com` / `adminpassword`

## 🔄 URL更改流程

当需要更改URL时，只需要：

1. **更改后端URL**: 修改前端的 `NEXT_PUBLIC_API_URL`
2. **更改前端URL**: 修改后端的 `FRONTEND_URL` 和 `ALLOWED_ORIGINS`
3. **重新部署**相应的服务

## 🛡️ 安全注意事项

- ✅ 无硬编码URL
- ✅ 环境变量配置
- ✅ 动态CORS配置
- ✅ 生产环境强制HTTPS
- ✅ JWT密钥环境变量化

## 📞 支持

如果遇到连接问题，检查：
1. 环境变量是否正确设置
2. CORS配置是否包含正确的域名
3. 网络连接是否正常
4. SSL证书是否有效
