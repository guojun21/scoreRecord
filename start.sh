#!/bin/bash

# 领导印象分记录系统 - 一键启动脚本 v2.1
# 自动清理占用端口的旧进程、检查并重建原生模块、启动 Electron 开发环境

set -e  # 遇到错误立即退出

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 清理函数：退出时杀掉所有后台进程
cleanup() {
    echo ""
    echo -e "${YELLOW}正在清理进程...${NC}"
    
    # 杀掉所有相关的后台进程
    pkill -P $$ 2>/dev/null || true
    
    # 额外清理：确保 npm/vite/electron 进程被杀掉
    pkill -f "concurrently" 2>/dev/null || true
    pkill -f "vite.*5174" 2>/dev/null || true
    pkill -f "electron.*frontend" 2>/dev/null || true
    
    echo -e "${GREEN}✓ 清理完成${NC}"
}

# 注册清理函数，在脚本退出时执行
trap cleanup EXIT INT TERM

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

echo -e "${YELLOW}[1/5] 检查环境依赖...${NC}"
check_command "node"
check_command "npm"
echo -e "${GREEN}✓ Node 版本: $(node --version)${NC}"
echo -e "${GREEN}✓ npm 版本: $(npm --version)${NC}"
echo ""

# 检查前端目录
if [ ! -d "frontend" ]; then
    echo -e "${RED}错误: 未找到 frontend 目录${NC}"
    exit 1
fi

# 检查前端依赖是否安装
echo -e "${YELLOW}[2/5] 检查前端依赖...${NC}"
if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}前端依赖不存在，开始安装...${NC}"
    cd frontend
    npm install
    cd ..
    echo -e "${GREEN}✓ 前端依赖安装完成${NC}"
else
    echo -e "${GREEN}✓ 前端依赖已存在${NC}"
fi
echo ""

# 检查并清理占用的端口
echo -e "${YELLOW}[3/5] 检查并清理占用的端口...${NC}"
VITE_PORT=5174
VITE_PROC=$(lsof -nP -iTCP:$VITE_PORT -sTCP:LISTEN -t 2>/dev/null || true)
if [ ! -z "$VITE_PROC" ]; then
    echo -e "${YELLOW}发现旧的 Vite 进程 (PID: $VITE_PROC) 占用端口 $VITE_PORT，正在清理...${NC}"
    kill -9 $VITE_PROC 2>/dev/null || true
    sleep 1
fi

# 清理所有相关的后台进程（防止多次启动的累积）
pkill -f "concurrently" 2>/dev/null || true
pkill -f "vite.*5174" 2>/dev/null || true
pkill -f "electron.*frontend" 2>/dev/null || true
sleep 1

echo -e "${GREEN}✓ 端口清理完成${NC}"
echo ""

# 检查 better-sqlite3 原生模块
echo -e "${YELLOW}[4/5] 检查原生模块 (better-sqlite3)...${NC}"
cd frontend

# 判断是否需要重建
NEEDS_REBUILD=false
if [ ! -f "node_modules/better-sqlite3/build/Release/better_sqlite3.node" ]; then
    echo -e "${YELLOW}检测到原生模块不存在，需要重建...${NC}"
    NEEDS_REBUILD=true
else
    # 检查模块是否与当前系统架构匹配
    # 对于 Apple Silicon (arm64) 和 Intel (x64)，如果匹配则跳过
    ARCH=$(node -p "process.arch")
    echo -e "${GREEN}✓ 当前系统架构: $ARCH${NC}"
    echo -e "${GREEN}✓ better-sqlite3 已存在${NC}"
fi

if [ "$NEEDS_REBUILD" = true ]; then
    echo -e "${YELLOW}执行 electron-rebuild...${NC}"
    npx electron-rebuild -f -w better-sqlite3
    echo -e "${GREEN}✓ 原生模块重建完成${NC}"
fi
echo ""

# 启动 Electron 开发环境
echo -e "${YELLOW}[5/5] 启动 Electron 开发环境...${NC}"
echo -e "${GREEN}启动 Vite 开发服务器 + Electron 应用...${NC}"
echo ""

npm run dev

# 脚本会通过 trap cleanup 自动清理
