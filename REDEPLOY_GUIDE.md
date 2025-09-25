# 🚀 邮轮系统重新部署指南

> **最新更新 (2025-09-11)**: 添加了依赖缺失、容器启动失败等常见问题的解决方案，修正了前端URL，更新了日志查看命令

## 📋 部署信息
- **后端URL**: https://cruise-backend-1083982545507.asia-northeast1.run.app
- **前端URL**: https://curisedbfronted.vercel.app/
- **Google Cloud项目**: gxutokyo
- **服务名**: cruise-backend
- **区域**: asia-northeast1

## 🔧 前置条件检查

### 1. 环境检查
```bash
# 检查Google Cloud CLI
gcloud --version

# 检查登录状态
gcloud auth list

# 检查项目设置
gcloud config get-value project

# 检查Vercel CLI
vercel --version
```

### 2. 确保正确的项目设置
```bash
# 如果项目不正确，设置为正确的项目
gcloud config set project gxutokyo
```

## 🎯 后端部署流程

### 1. 进入后端目录
```bash
cd backend
```

### 2. 检查环境变量配置
```bash
cat env_vars.yaml
```

确保配置正确：
- `FRONTEND_URL: https://curisedbfronted.vercel.app`
- `ALLOWED_ORIGINS` 包含所有前端URL

### 3. 部署到Google Cloud Run
```bash
gcloud run deploy cruise-backend \
    --source . \
    --region=asia-northeast1 \
    --platform=managed \
    --allow-unauthenticated \
    --env-vars-file=env_vars.yaml \
    --memory=1Gi \
    --cpu=1 \
    --timeout=300 \
    --max-instances=10 \
    --port=8000
```

### 4. 验证后端部署
```bash
# 健康检查
curl https://cruise-backend-1083982545507.asia-northeast1.run.app/api/v1/health/

# 检查服务状态
gcloud run services list --region=asia-northeast1
```

## 🌐 前端部署流程

### 1. 进入前端目录
```bash
cd admin-frontend
```

### 2. 更新Vercel环境变量
```bash
# 删除旧的环境变量
vercel env rm NEXT_PUBLIC_API_URL production --yes

# 添加新的环境变量
echo "https://cruise-backend-1083982545507.asia-northeast1.run.app" | vercel env add NEXT_PUBLIC_API_URL production
```

### 3. 部署到Vercel
```bash
vercel --prod
```

### 4. 验证前端部署
```bash
# 检查前端访问
curl -I https://curisedbfronted.vercel.app/
```

## 🔄 完整部署脚本

创建一个快速部署脚本 `quick_redeploy.sh`：

```bash
#!/bin/bash
set -e

echo "🚀 开始重新部署邮轮系统..."

# 1. 部署后端
echo "📦 部署后端..."
cd backend
gcloud run deploy cruise-backend \
    --source . \
    --region=asia-northeast1 \
    --platform=managed \
    --allow-unauthenticated \
    --env-vars-file=env_vars.yaml \
    --memory=1Gi \
    --cpu=1 \
    --timeout=300 \
    --max-instances=10 \
    --port=8000

echo "✅ 后端部署完成"

# 2. 部署前端
echo "🌐 部署前端..."
cd ../admin-frontend

# 更新环境变量
vercel env rm NEXT_PUBLIC_API_URL production --yes 2>/dev/null || true
echo "https://cruise-backend-1083982545507.asia-northeast1.run.app" | vercel env add NEXT_PUBLIC_API_URL production

# 部署
vercel --prod

echo "✅ 前端部署完成"

# 3. 验证部署
echo "🔍 验证部署..."
curl -f https://cruise-backend-1083982545507.asia-northeast1.run.app/api/v1/health/ > /dev/null && echo "✅ 后端健康检查通过" || echo "❌ 后端健康检查失败"

echo "🎉 部署完成！"
echo "前端: https://curisedbfronted.vercel.app/"
echo "后端: https://cruise-backend-1083982545507.asia-northeast1.run.app"
```

## 📝 使用说明

### 快速部署
```bash
# 给脚本执行权限
chmod +x quick_redeploy.sh

# 执行部署
./quick_redeploy.sh
```

### 单独部署后端
```bash
cd backend && gcloud run deploy cruise-backend --source . --region=asia-northeast1 --platform=managed --allow-unauthenticated --env-vars-file=env_vars.yaml --memory=1Gi --cpu=1 --timeout=300 --max-instances=10 --port=8000
```

### 单独部署前端
```bash
cd admin-frontend && vercel --prod
```

## 🔧 故障排除

### 常见问题
1. **Google Cloud认证失败**
   ```bash
   gcloud auth login
   ```

2. **Vercel认证失败**
   ```bash
   vercel login
   ```

3. **环境变量未更新**
   - 检查 `backend/env_vars.yaml`
   - 重新设置Vercel环境变量

4. **CORS错误**
   - 确保 `ALLOWED_ORIGINS` 包含前端URL
   - 重新部署后端

5. **容器启动失败 (2025-09-11新增)**
   ```
   ERROR: The user-provided container failed to start and listen on the port
   ```
   **解决方案**：
   - 检查是否缺少Python依赖包（如PyYAML）
   - 查看详细错误日志：`gcloud run services logs read cruise-backend --region=asia-northeast1 --limit=50`
   - 如果是import错误，更新 `requirements.txt` 并重新部署

6. **PyYAML模块缺失错误**
   ```
   ModuleNotFoundError: No module named 'yaml'
   ```
   **解决方案**：
   ```bash
   echo "PyYAML==6.0.1" >> requirements.txt
   # 然后重新部署
   ```

### 验证命令
```bash
# 检查后端健康
curl https://cruise-backend-1083982545507.asia-northeast1.run.app/api/v1/health/

# 检查CORS
curl -H "Origin: https://curisedbfronted.vercel.app" -X OPTIONS https://cruise-backend-1083982545507.asia-northeast1.run.app/api/v1/health/

# 查看后端日志 (正确命令)
gcloud run services logs read cruise-backend --region=asia-northeast1 --limit=50
```

## 📋 部署检查清单
- [ ] Google Cloud CLI已登录
- [ ] Vercel CLI已登录
- [ ] 项目设置为 `gxutokyo`
- [ ] 环境变量配置正确
- [ ] **依赖检查**: requirements.txt包含所有必要依赖 (包括PyYAML==6.0.1)
- [ ] 后端部署成功
- [ ] 前端部署成功
- [ ] 健康检查通过
- [ ] 前端可以访问后端API
- [ ] Excel下载功能正常工作
- [ ] 侧边栏导航可正常滚动

---
**管理员账号**: admin@example.com  
**管理员密码**: adminpassword
