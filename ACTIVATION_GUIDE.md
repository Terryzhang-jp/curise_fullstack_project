# 🚀 系统激活指南

完整的前端后端激活步骤和代码

---

## 📋 激活前检查清单

### 系统要求
- [ ] Node.js 18+ 已安装
- [ ] Python 3.9+ 已安装
- [ ] 数据库（Supabase）连接正常
- [ ] 网络连接稳定

### 环境配置
- [ ] 后端环境变量配置完成
- [ ] 前端环境变量配置完成
- [ ] 依赖包已安装

---

## 🔧 后端激活

### 1. 环境准备
```bash
# 进入后端目录
cd /Users/yichuanzhang/Desktop/curise_system_2/backend

# 激活虚拟环境（如果使用）
python -m venv venv
source venv/bin/activate  # macOS/Linux
# 或 Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt
```

### 2. 数据库连接检查
```bash
# 测试数据库连接
python scripts/test_db.py
```

### 3. 启动后端服务
```bash
# 开发模式启动（推荐）
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 或者生产模式
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 4. 验证后端状态
```bash
# 在新终端窗口中测试
curl http://localhost:8000/
curl http://localhost:8000/api/v3/health
```

预期响应：
```json
{
  "message": "Welcome to Cruise System API"
}
```

---

## 🎨 前端激活

### 1. 环境准备
```bash
# 进入前端目录
cd /Users/yichuanzhang/Desktop/curise_system_2/admin-frontend

# 安装依赖
npm install
# 或 yarn install
```

### 2. 环境配置检查
创建或检查 `.env.local` 文件：
```bash
# 检查环境文件
cat .env.local

# 如果不存在，创建它：
cat > .env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_API_VERSION=/api/v1
NEXT_PUBLIC_ENV=development
EOF
```

### 3. 启动前端服务
```bash
# 开发模式启动
npm run dev
# 或 yarn dev

# 指定端口（如果需要）
npm run dev -- -p 3000
```

### 4. 验证前端状态
浏览器访问：`http://localhost:3000`

---

## 🧪 完整激活脚本

### 自动化激活脚本（推荐）

创建激活脚本：
```bash
# 在项目根目录创建激活脚本
cat > /Users/yichuanzhang/Desktop/curise_system_2/start_system.sh << 'EOF'
#!/bin/bash

# 邮轮系统激活脚本
echo "🚀 启动邮轮供应链管理系统..."

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_ROOT="/Users/yichuanzhang/Desktop/curise_system_2"

# 检查并创建日志目录
LOG_DIR="$PROJECT_ROOT/logs"
mkdir -p "$LOG_DIR"

echo -e "${YELLOW}📍 项目目录: $PROJECT_ROOT${NC}"

# 函数：检查端口是否被占用
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo -e "${RED}❌ 端口 $port 已被占用${NC}"
        return 1
    else
        echo -e "${GREEN}✅ 端口 $port 可用${NC}"
        return 0
    fi
}

# 函数：等待服务启动
wait_for_service() {
    local url=$1
    local name=$2
    local max_attempts=30
    local attempt=1
    
    echo -e "${YELLOW}⏳ 等待 $name 启动...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            echo -e "${GREEN}✅ $name 启动成功！${NC}"
            return 0
        fi
        
        echo -e "${YELLOW}   尝试 $attempt/$max_attempts...${NC}"
        sleep 2
        attempt=$((attempt + 1))
    done
    
    echo -e "${RED}❌ $name 启动失败或超时${NC}"
    return 1
}

# 检查必要工具
echo -e "${YELLOW}🔍 检查系统环境...${NC}"

# 检查 Python
if command -v python3 &> /dev/null; then
    echo -e "${GREEN}✅ Python3 已安装: $(python3 --version)${NC}"
else
    echo -e "${RED}❌ Python3 未安装${NC}"
    exit 1
fi

# 检查 Node.js
if command -v node &> /dev/null; then
    echo -e "${GREEN}✅ Node.js 已安装: $(node --version)${NC}"
else
    echo -e "${RED}❌ Node.js 未安装${NC}"
    exit 1
fi

# 检查 npm
if command -v npm &> /dev/null; then
    echo -e "${GREEN}✅ npm 已安装: $(npm --version)${NC}"
else
    echo -e "${RED}❌ npm 未安装${NC}"
    exit 1
fi

# 检查端口可用性
echo -e "${YELLOW}🔍 检查端口可用性...${NC}"
check_port 8000 || exit 1  # 后端端口
check_port 3000 || exit 1  # 前端端口

# 启动后端服务
echo -e "${YELLOW}🔧 启动后端服务...${NC}"
cd "$PROJECT_ROOT/backend" || exit 1

# 检查虚拟环境
if [ -d "venv" ]; then
    echo -e "${GREEN}✅ 发现虚拟环境，激活中...${NC}"
    source venv/bin/activate
else
    echo -e "${YELLOW}⚠️ 未发现虚拟环境，使用系统Python${NC}"
fi

# 检查并安装后端依赖
if [ -f "requirements.txt" ]; then
    echo -e "${YELLOW}📦 检查后端依赖...${NC}"
    pip install -r requirements.txt > "$LOG_DIR/backend_install.log" 2>&1
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ 后端依赖安装完成${NC}"
    else
        echo -e "${RED}❌ 后端依赖安装失败，查看日志: $LOG_DIR/backend_install.log${NC}"
        exit 1
    fi
fi

# 启动后端
echo -e "${YELLOW}🚀 启动后端服务器...${NC}"
nohup uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 > "$LOG_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > "$LOG_DIR/backend.pid"
echo -e "${GREEN}✅ 后端服务已启动 (PID: $BACKEND_PID)${NC}"

# 等待后端启动完成
if wait_for_service "http://localhost:8000/" "后端服务"; then
    echo -e "${GREEN}🎉 后端服务运行正常${NC}"
else
    echo -e "${RED}❌ 后端服务启动失败${NC}"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# 测试 API v3
echo -e "${YELLOW}🧪 测试 API v3...${NC}"
if curl -s "http://localhost:8000/api/v3/health" > /dev/null; then
    echo -e "${GREEN}✅ API v3 工作正常${NC}"
else
    echo -e "${RED}❌ API v3 不可用${NC}"
fi

# 启动前端服务
echo -e "${YELLOW}🎨 准备启动前端服务...${NC}"
cd "$PROJECT_ROOT/admin-frontend" || exit 1

# 检查并安装前端依赖
if [ -f "package.json" ]; then
    echo -e "${YELLOW}📦 检查前端依赖...${NC}"
    npm install > "$LOG_DIR/frontend_install.log" 2>&1
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ 前端依赖安装完成${NC}"
    else
        echo -e "${RED}❌ 前端依赖安装失败，查看日志: $LOG_DIR/frontend_install.log${NC}"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
fi

# 检查环境配置
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚠️ 创建前端环境配置...${NC}"
    cat > .env.local << 'ENVEOF'
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_API_VERSION=/api/v1
NEXT_PUBLIC_ENV=development
ENVEOF
    echo -e "${GREEN}✅ 环境配置已创建${NC}"
fi

# 启动前端
echo -e "${YELLOW}🚀 启动前端服务器...${NC}"
nohup npm run dev > "$LOG_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > "$LOG_DIR/frontend.pid"
echo -e "${GREEN}✅ 前端服务已启动 (PID: $FRONTEND_PID)${NC}"

# 等待前端启动完成
if wait_for_service "http://localhost:3000/" "前端服务"; then
    echo -e "${GREEN}🎉 前端服务运行正常${NC}"
else
    echo -e "${RED}❌ 前端服务启动失败${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 1
fi

# 系统启动完成
echo ""
echo -e "${GREEN}🎉 系统启动完成！${NC}"
echo ""
echo -e "${YELLOW}📊 服务状态:${NC}"
echo -e "${GREEN}  后端服务: http://localhost:8000${NC}"
echo -e "${GREEN}  前端服务: http://localhost:3000${NC}"
echo -e "${GREEN}  API v3:   http://localhost:8000/api/v3${NC}"
echo -e "${GREEN}  API文档:  http://localhost:8000/docs${NC}"
echo ""
echo -e "${YELLOW}📝 重要信息:${NC}"
echo -e "  日志目录: $LOG_DIR"
echo -e "  后端PID:  $BACKEND_PID"
echo -e "  前端PID:  $FRONTEND_PID"
echo ""
echo -e "${YELLOW}🔗 快速链接:${NC}"
echo -e "  登录页面: ${GREEN}http://localhost:3000/login${NC}"
echo -e "  产品管理: ${GREEN}http://localhost:3000/dashboard/products${NC}"
echo -e "  上传v3:   ${GREEN}http://localhost:3000/dashboard/products/upload-v3${NC}"
echo ""
echo -e "${YELLOW}⚠️ 停止系统请运行: ./stop_system.sh${NC}"

EOF

# 使脚本可执行
chmod +x /Users/yichuanzhang/Desktop/curise_system_2/start_system.sh
```

### 停止系统脚本
```bash
# 创建停止脚本
cat > /Users/yichuanzhang/Desktop/curise_system_2/stop_system.sh << 'EOF'
#!/bin/bash

# 邮轮系统停止脚本
echo "🛑 停止邮轮供应链管理系统..."

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

PROJECT_ROOT="/Users/yichuanzhang/Desktop/curise_system_2"
LOG_DIR="$PROJECT_ROOT/logs"

# 停止后端服务
if [ -f "$LOG_DIR/backend.pid" ]; then
    BACKEND_PID=$(cat "$LOG_DIR/backend.pid")
    if kill -0 $BACKEND_PID 2>/dev/null; then
        echo -e "${YELLOW}🔧 停止后端服务 (PID: $BACKEND_PID)...${NC}"
        kill $BACKEND_PID
        echo -e "${GREEN}✅ 后端服务已停止${NC}"
    else
        echo -e "${YELLOW}⚠️ 后端服务未运行${NC}"
    fi
    rm -f "$LOG_DIR/backend.pid"
fi

# 停止前端服务
if [ -f "$LOG_DIR/frontend.pid" ]; then
    FRONTEND_PID=$(cat "$LOG_DIR/frontend.pid")
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        echo -e "${YELLOW}🎨 停止前端服务 (PID: $FRONTEND_PID)...${NC}"
        kill $FRONTEND_PID
        echo -e "${GREEN}✅ 前端服务已停止${NC}"
    else
        echo -e "${YELLOW}⚠️ 前端服务未运行${NC}"
    fi
    rm -f "$LOG_DIR/frontend.pid"
fi

# 强制停止相关进程
echo -e "${YELLOW}🧹 清理残留进程...${NC}"
pkill -f "uvicorn app.main:app" 2>/dev/null
pkill -f "next-server" 2>/dev/null

echo -e "${GREEN}🎉 系统已完全停止${NC}"

EOF

# 使脚本可执行
chmod +x /Users/yichuanzhang/Desktop/curise_system_2/stop_system.sh
```

---

## ⚡ 快速激活（一键启动）

```bash
# 进入项目目录
cd /Users/yichuanzhang/Desktop/curise_system_2

# 一键启动系统
./start_system.sh
```

---

## 🔧 手动激活（分步执行）

### 终端1 - 启动后端
```bash
cd /Users/yichuanzhang/Desktop/curise_system_2/backend
source venv/bin/activate  # 如果有虚拟环境
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 终端2 - 启动前端
```bash
cd /Users/yichuanzhang/Desktop/curise_system_2/admin-frontend
npm install
npm run dev
```

---

## 🧪 激活验证

### 1. 后端验证
```bash
# 基础健康检查
curl http://localhost:8000/

# API v3 健康检查
curl http://localhost:8000/api/v3/health

# 查看所有路由
curl http://localhost:8000/debug/routes
```

### 2. 前端验证
- 浏览器访问：`http://localhost:3000`
- 登录页面：`http://localhost:3000/login`
- 产品上传v3：`http://localhost:3000/dashboard/products/upload-v3`

### 3. 集成验证
- 登录系统
- 访问侧边栏"数据上传" → "产品上传 v3"
- 测试文件上传功能

---

## 🚨 常见问题解决

### 端口占用
```bash
# 查看端口占用
lsof -i :8000
lsof -i :3000

# 强制结束占用进程
kill -9 <PID>
```

### 依赖安装失败
```bash
# 清理并重新安装
rm -rf node_modules package-lock.json
npm install

# 后端依赖
pip install --upgrade pip
pip install -r requirements.txt
```

### 数据库连接问题
```bash
# 测试数据库连接
cd backend
python scripts/test_db.py
```

---

## 📊 系统状态监控

启动后可通过以下方式监控：

```bash
# 查看后端日志
tail -f logs/backend.log

# 查看前端日志
tail -f logs/frontend.log

# 检查进程状态
ps aux | grep uvicorn
ps aux | grep next
```

---

**🚀 现在就可以运行 `./start_system.sh` 来一键启动整个系统！**