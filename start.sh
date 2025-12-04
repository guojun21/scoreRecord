#!/bin/bash

# 领导印象分记录系统 - 启动脚本
# 启动 Electron 前端 + Go 后端 + SQLite 数据库

set -e  # 遇到错误立即退出

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  领导印象分记录系统 - 启动中...${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# 检查必要的命令
check_command() {
    if ! command -v "$1" &> /dev/null; then
        echo -e "${RED}错误: 未找到 $1，请先安装${NC}"
        exit 1
    fi
}

echo -e "${YELLOW}[1/4] 检查环境依赖...${NC}"
check_command "go"
check_command "node"
check_command "npm"
echo -e "${GREEN}✓ 环境检查通过${NC}"
echo ""

# 检查并设置 Go 环境变量
# 对于 Homebrew 安装的 Go，GOROOT 应该指向 libexec 目录
if [ -d "/usr/local/opt/go@1.21/libexec" ]; then
    export GOROOT="/usr/local/opt/go@1.21/libexec"
    echo -e "${YELLOW}设置 GOROOT=$GOROOT${NC}"
fi

# 检查后端目录
if [ ! -d "backend" ]; then
    echo -e "${RED}错误: 未找到 backend 目录${NC}"
    exit 1
fi

# 检查前端目录
if [ ! -d "frontend" ]; then
    echo -e "${RED}错误: 未找到 frontend 目录${NC}"
    exit 1
fi

# 检查前端依赖是否安装
if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}[2/4] 安装前端依赖...${NC}"
    cd frontend
    npm install
    cd ..
    echo -e "${GREEN}✓ 前端依赖安装完成${NC}"
    echo ""
else
    echo -e "${GREEN}✓ 前端依赖已存在${NC}"
    echo ""
fi

# 清理函数：退出时杀掉所有后台进程
# 标记，防止 cleanup 被调用两次
CLEANUP_CALLED=false
cleanup() {
    if [ "$CLEANUP_CALLED" = true ]; then
        return
    fi
    CLEANUP_CALLED=true
    
    echo ""
    echo -e "${YELLOW}正在清理进程...${NC}"
    
    # 杀掉 Go 后端进程
    if [ ! -z "$BACKEND_PID" ]; then
        echo -e "${YELLOW}停止 Go 后端 (PID: $BACKEND_PID)${NC}"
        kill $BACKEND_PID 2>/dev/null || true
        # 等待进程结束
        wait $BACKEND_PID 2>/dev/null || true
    fi
    
    # 杀掉所有相关的 go run 进程（防止遗漏）
    pkill -f "go run.*main.go.*-port=58231" 2>/dev/null || true
    
    # 杀掉 Electron 相关进程
    pkill -f "electron.*frontend" 2>/dev/null || true
    
    # 杀掉 Vite 进程（只杀掉当前目录的）
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null || true
    fi
    pkill -f "vite.*5173" 2>/dev/null || true
    
    # 杀掉 concurrently 进程
    pkill -f "concurrently.*dev:vite" 2>/dev/null || true
    
    echo -e "${GREEN}✓ 清理完成${NC}"
}

# 注册清理函数，在脚本退出时执行
# 注意：EXIT trap 会在脚本正常退出时执行，INT/TERM 会在收到信号时执行
trap cleanup EXIT INT TERM

# 检查端口是否被占用
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        echo -e "${YELLOW}警告: 端口 $port 已被占用${NC}"
        read -p "是否继续？(y/n) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
}

echo -e "${YELLOW}[3/4] 检查端口占用...${NC}"
check_port 58231  # Go 后端端口
check_port 5173  # Vite 前端端口
echo -e "${GREEN}✓ 端口检查完成${NC}"
echo ""

# 启动 Go 后端（后台运行）
echo -e "${YELLOW}[4/4] 启动服务...${NC}"
echo -e "${GREEN}启动 Go 后端 (端口 58231)...${NC}"
cd backend
go run main.go -port=58231 > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# 等待后端启动
echo -e "${YELLOW}等待后端启动...${NC}"
sleep 2

# 检查后端进程是否还在运行
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${RED}错误: 后端启动失败，请查看 backend.log${NC}"
    if [ -f backend.log ]; then
        cat backend.log
    fi
    exit 1
fi

# 检查后端是否响应（最多等待 15 秒）
echo -e "${YELLOW}检查后端服务状态...${NC}"
BACKEND_READY=false
for i in {1..15}; do
    # 尝试访问健康检查或 API 端点
    if curl -s http://localhost:58231/api/leaders > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 后端已就绪 (${i}秒)${NC}"
        BACKEND_READY=true
        break
    fi
    if [ $i -lt 15 ]; then
        sleep 1
        echo -n "."
    fi
done
echo ""

if [ "$BACKEND_READY" = false ]; then
    echo -e "${YELLOW}警告: 后端可能未完全启动，但继续启动前端...${NC}"
    echo -e "${YELLOW}提示: 可以查看 backend.log 了解详情${NC}"
fi

echo ""

# 启动 Electron 前端（设置环境变量，让 Electron 不重复启动后端）
echo -e "${GREEN}启动 Electron 前端...${NC}"
cd frontend
SKIP_BACKEND_START=true npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  ✓ 所有服务已启动！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "前端地址: ${YELLOW}http://localhost:5173${NC}"
echo -e "后端地址: ${YELLOW}http://localhost:58231${NC}"
echo -e "数据库: ${YELLOW}~/Library/Application Support/ScoreRecordMVP/data.db${NC}"
echo ""
echo -e "${YELLOW}按 Ctrl+C 停止所有服务${NC}"
echo ""

# 等待用户中断（忽略 wait 的错误，因为进程可能已经退出）
# cleanup 函数会通过 trap 自动调用
wait 2>/dev/null || true

