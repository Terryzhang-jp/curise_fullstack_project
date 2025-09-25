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
    cat > .env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_API_VERSION=/api/v1
NEXT_PUBLIC_ENV=development
EOF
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