# Git Hooks 配置说明

本项目使用 Git hooks 在提交前自动执行代码检查，确保代码质量。

## 首次配置

克隆仓库后，需要配置 Git 使用项目中的 hooks：

```bash
npm run hooks:install
```

或者手动执行：

```bash
git config core.hooksPath .githooks
```

## 验证配置

检查当前 hooks 路径配置：

```bash
git config core.hooksPath
```

应该输出：`.githooks`

## Pre-commit Hook

`.githooks/pre-commit` 会在每次 `git commit` 前自动执行：

1. 运行 `npm run check:pages` 检查分包配置
2. 如果检查失败，提交将被阻止
3. 如果检查通过，提交正常进行

## 跳过 Hook（不推荐）

如果确实需要跳过检查（不推荐），可以使用：

```bash
git commit --no-verify
```

## 故障排查

### Hook 未执行

1. 确认已运行 `npm run hooks:install`
2. 检查 `.githooks/pre-commit` 文件是否存在
3. 在 Windows 上，确保使用 Git Bash 或已安装 Git for Windows

### 权限问题

如果遇到权限问题，在 Linux/Mac 上可以尝试：

```bash
chmod +x .githooks/pre-commit
```

在 Windows 上通常不需要设置执行权限。
