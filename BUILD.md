# ScoreRecord 打包说明 (v2.0)

## 架构变更

v2.0 版本已移除 Go 后端，改用 `better-sqlite3` 直接在 Electron 中操作 SQLite 数据库。

**新架构：**
```
React (frontend/src/)
    ↓ IPC
Electron 主进程 (frontend/main.cjs) + 数据库服务层 (backend/db.cjs)
    ↓ better-sqlite3
SQLite (data.db)
```

**项目结构：**
```
scoreRecord/
├── backend/
│   ├── db.cjs        # Node.js 数据库服务层（新）
│   ├── main.go       # 旧的 Go 后端（保留但不使用）
│   └── ...
├── frontend/
│   ├── main.cjs      # Electron 主进程
│   ├── preload.cjs   # 预加载脚本
│   ├── src/
│   │   ├── api.js    # 前端 API 层
│   │   └── ...
│   └── ...
└── ...
```

## 数据安全说明

✅ **重要**：数据库文件存储在用户目录 `~/Library/Application Support/ScoreRecordMVP/data.db`，**不会被打包进应用**。

这意味着：
- 你的现有数据会完全保留
- 打包后的应用会继续使用同一个数据库文件
- 卸载应用不会删除数据库（需要手动删除）

## 打包步骤

### 1. 安装依赖（如果还没安装）

```bash
cd frontend
npm install
```

### 2. 重建原生模块（如果需要）

```bash
cd frontend
npx electron-rebuild
```

### 3. 打包应用

#### Apple Silicon (M1/M2/M3) Mac：

```bash
cd frontend
npm run pack
```

#### Intel Mac：

```bash
cd frontend
npm run pack:intel
```

### 4. 打包输出

打包完成后，应用会在 `frontend/release/` 目录下：
- `.dmg` 文件：用于分发的安装包
- `.app` 文件：可直接运行的应用

## 开发模式

```bash
cd frontend
npm run dev
```

这会同时启动：
- Vite 开发服务器（端口 5173）
- Electron 应用

## 打包流程说明

1. **前端构建**：`npm run build` - 构建 React 前端到 `dist/` 目录
2. **打包应用**：`electron-builder` - 将前端和 better-sqlite3 打包成 `.app` 和 `.dmg`

## 注意事项

1. **图标**：当前配置需要 `build/icon.icns` 图标文件。如果没有，electron-builder 会使用默认图标。
   - 如果需要自定义图标，将 `.icns` 文件放到 `frontend/build/icon.icns`

2. **Node.js 版本**：better-sqlite3 需要 Node.js 20.x 或更高版本
   - 如果使用较低版本，可能需要重建原生模块

3. **架构**：
   - Apple Silicon Mac 默认打包 arm64 版本
   - Intel Mac 需要运行 `pack:intel` 打包 amd64 版本

## 验证数据保留

打包后首次运行应用时，检查：
1. 应用是否能正常启动
2. 数据是否还在（检查 `~/Library/Application Support/ScoreRecordMVP/data.db`）
3. 图片是否能正常显示

## 故障排除

### 应用无法启动
- 检查 Console.app 中的错误日志
- 确保 better-sqlite3 原生模块已正确编译

### 数据丢失
- 检查 `~/Library/Application Support/ScoreRecordMVP/data.db` 是否存在
- 如果不存在，可能是路径问题，检查应用日志

### 图片无法显示
- 检查 `~/Library/Application Support/ScoreRecordMVP/images/` 目录
- 确保图片文件存在

## 与 v1.0 的区别

| 项目 | v1.0 | v2.0 |
|-----|------|------|
| 后端 | Go + Gin | 无（直接使用 better-sqlite3） |
| 通信 | HTTP API | Electron IPC |
| 打包 | 需要编译 Go | 只需打包 Node.js 模块 |
| 代码量 | ~800 行 | ~400 行 |
| 进程数 | 3（Electron + 渲染 + Go） | 2（Electron + 渲染） |
