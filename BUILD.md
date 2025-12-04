# ScoreRecord 打包说明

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

### 2. 打包应用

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

### 3. 打包输出

打包完成后，应用会在 `frontend/release/` 目录下：
- `.dmg` 文件：用于分发的安装包
- `.app` 文件：可直接运行的应用

## 打包流程说明

1. **前端构建**：`npm run build` - 构建 React 前端到 `dist/` 目录
2. **后端编译**：`npm run build:backend` - 编译 Go 后端为 macOS 二进制文件
3. **打包应用**：`electron-builder` - 将前端和后端打包成 `.app` 和 `.dmg`

## 注意事项

1. **图标**：当前配置需要 `build/icon.icns` 图标文件。如果没有，electron-builder 会使用默认图标。
   - 如果需要自定义图标，将 `.icns` 文件放到 `frontend/build/icon.icns`

2. **Go 环境**：确保已安装 Go 1.21+，并且 `go` 命令在 PATH 中

3. **架构**：
   - Apple Silicon Mac 默认打包 arm64 版本
   - Intel Mac 需要运行 `pack:intel` 打包 amd64 版本

## 验证数据保留

打包后首次运行应用时，检查：
1. 应用是否能正常启动
2. 数据是否还在（检查 `~/Library/Application Support/ScoreRecordMVP/data.db`）
3. 后端是否能正常启动（检查应用日志）

## 故障排除

### 后端无法启动
- 检查 `frontend/release/ScoreRecord.app/Contents/Resources/score-record-backend` 是否存在
- 检查二进制文件是否有执行权限

### 数据丢失
- 检查 `~/Library/Application Support/ScoreRecordMVP/data.db` 是否存在
- 如果不存在，可能是路径问题，检查后端日志中的数据库路径输出

