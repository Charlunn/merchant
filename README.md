# rental-user-uniapp

uni-app/Vue3 租赁用户端项目

## 🚀 30 秒 TL;DR（新人必读）

1. **唯一真相源**：`src/pages.json` 是路由配置的唯一真相源
2. **根目录禁止**：根目录不允许出现任何 `pages.json*` 文件
3. **pages 数组限制**：只允许 4 个 TabBar 页面（home/category/message/mine）
4. **修改后必检**：修改 `src/pages.json` 后必须运行 `npm run check:pages`
5. **首次配置**：新成员克隆后运行 `npm run hooks:install` 启用 pre-commit 检查

## 📚 护栏文档入口

### 核心规则文档

- **[PAGES_RULE.md](./PAGES_RULE.md)** - 路由配置护栏（必读）
  - 唯一真相源规则
  - pages 与 subPackages 配置规则
  - 常见错误与修复
  - 修改流程与验证步骤

### 工程化护栏

- **[HOOKS_RULE.md](./HOOKS_RULE.md)** - Git Hooks 配置说明
  - Pre-commit hook 自动检查
  - 新成员首次配置步骤（`npm run hooks:install`）
  - 故障排查
  - 跳过 hook 的边界说明

- **[STYLE_RULE.md](./STYLE_RULE.md)** - 样式规范与迁移策略
  - r- 前缀类系统（opt-in，新代码使用）
  - Legacy 类迁移计划（按分包批次）
  - 样式边界规则
  - 迁移验证流程

### 自动检查工具

- **`npm run check:pages`** - 路由配置护栏检查
  - Rule A: 检查根目录是否存在 `pages.json*`
  - Rule B: 检查 `pages` 数组是否符合规则
  - Rule C: 检查 `subPackages` 配置是否正确
  - 脚本位置：`./scripts/check-pages.mjs`
  - **⚠️ 重要**：所有规则以 [`./scripts/check-pages.mjs`](./scripts/check-pages.mjs) 为准，文档仅作说明，脚本是最终裁判

- **Pre-commit Hook** - 提交前自动检查
  - 位置：`.githooks/pre-commit`
  - 安装：`npm run hooks:install`
  - 功能：每次提交前自动运行 `npm run check:pages`

## 🔧 常见操作 3 件套

### 1. 新增页面

**步骤**：
1. 确定页面所属分包（或主包 TabBar）
2. 在 `src/pages.json` 中：
   - TabBar 页面：添加到 `pages` 数组（但只能有 4 个）
   - 分包页面：添加到对应 `subPackages` 的 `pages` 数组（使用相对路径）
3. 运行检查：`npm run check:pages`
4. 构建验证：`npm run dev:mp-weixin`
5. 验证页面可访问

**示例**（添加分包页面）：
```json
{
  "root": "pages-sub/user",
  "pages": [
    {
      "path": "auth/index",  // ✅ 正确：相对 root 的路径
      "style": {
        "navigationBarTitleText": "登录"
      }
    }
  ]
}
```

### 2. 调整分包

**正确写法**：
- `subPackages.pages` 必须使用**相对 root 的路径**
- 禁止使用 `pages-sub/` 前缀
- 禁止使用 `${root}/` 前缀
- 禁止包含 `.vue` 后缀

**正确示例**：
```json
{
  "root": "pages-sub/user",
  "pages": [
    "auth/index",        // ✅ 正确
    "profile/index"      // ✅ 正确
  ]
}
```

**错误示例**：
```json
{
  "root": "pages-sub/user",
  "pages": [
    "pages-sub/user/auth/index",  // ❌ 错误：全路径
    "pages-sub/user/auth/index", // ✅ 正确：使用新路径
    "auth/index.vue"             // ❌ 错误：.vue 后缀
  ]
}
```

### 3. 排错指南

#### 错误 1：找不到 `src/pages.json`

**症状**：构建报错找不到 `src/pages.json`

**修复**：
1. 确认 `src/pages.json` 文件存在
2. **不要**在根目录创建 `pages.json` 来"临时顶住"
3. 如果文件丢失，从 Git 历史恢复或从备份恢复

#### 错误 2：`pages-sub` 混入 `pages` 数组

**症状**：`npm run check:pages` 报错 `Rule B 违反: pages 数组包含 "pages-sub/" 开头的路径`

**修复**：
1. 打开 `src/pages.json`
2. 从 `pages` 数组中删除所有 `pages-sub/` 开头的条目
3. 将这些页面添加到对应的 `subPackages` 中（使用相对路径）
4. 运行 `npm run check:pages` 验证

#### 错误 3：根目录出现 `pages.json*`

**症状**：`npm run check:pages` 报错 `Rule A 违反: 根目录存在 pages.json* 文件`

**修复**：
1. 确认 `src/pages.json` 是否为最新版本
2. 将根目录的 `pages.json*` 移动到 `_backup/pages-json/` 或删除
3. 运行 `npm run check:pages` 验证

## ⚠️ 紧急兜底说明

### 临时放宽 Rule A（仅警告模式）

**场景**：排查问题或迁移过程中，需要临时允许根目录存在 `pages.json`

**方法**：
```bash
# Linux/Mac
export ALLOW_PAGES_JSON_ROOT=1

# Windows PowerShell
$env:ALLOW_PAGES_JSON_ROOT="1"

# 运行检查（会警告但不退出）
npm run check:pages
```

**重要说明**：
- ⚠️ `ALLOW_PAGES_JSON_ROOT=1` **仅将 Rule A 从 error 降级到 warn**，不影响 Rule B/C 的严格检查
- ⚠️ 即使设置了该环境变量，Rule B（pages 数组规则）和 Rule C（subPackages 规则）仍然会严格执行
- ⚠️ 仅用于排查/迁移
- ⚠️ 排查结束后必须恢复严格模式（取消环境变量）
- ⚠️ 不要提交包含 `ALLOW_PAGES_JSON_ROOT=1` 的代码

### 跳过 Pre-commit Hook

**场景**：紧急修复，需要快速提交

**方法**：
```bash
git commit --no-verify -m "紧急修复：..."
```

**注意事项**：
- ⚠️ 仅在紧急情况下使用
- ⚠️ 必须在 PR/提交备注中说明跳过原因
- ⚠️ 提交后必须手动运行 `npm run check:pages` 验证
- ⚠️ 如果检查失败，必须立即修复

## 🛠️ 开发环境

### 安装依赖

```bash
npm install
```

### 开发命令

```bash
# H5 开发
npm run dev:h5

# 微信小程序开发
npm run dev:mp-weixin
```

### 构建命令

```bash
# H5 构建
npm run build:h5

# 微信小程序构建
npm run build:mp-weixin
```

## 🎨 UI 编排层（Registry）

### Registry 归属与职责

- **位置**：`src/app/registry/` 属于 UI 编排层（type → Component 映射/注册）
- **职责**：Registry 负责定义区块类型与组件的映射关系，不包含业务规则
- **跨层规则**：Registry 允许 import Vue 组件（`@/components/**`），因为它不是业务域，不算跨层违规
- **业务规则**：Registry 不应包含业务规则（仅注册与映射），业务规则仍在 `domains/**`

### Registry 文件清单

- `homeBlockRegistry.ts` - 首页区块注册
- `mineBlockRegistry.ts` - 我的页区块注册
- `messageBlockRegistry.ts` - 消息页区块注册
- `categoryBlockRegistry.ts` - 分类页区块注册

## 📖 更多文档

- [PAGES_RULE.md](./PAGES_RULE.md) - 路由配置护栏（详细规则）
- [HOOKS_RULE.md](./HOOKS_RULE.md) - Git Hooks 配置说明
- [STYLE_RULE.md](./STYLE_RULE.md) - 样式规范与迁移策略

## 📞 联系

如有疑问，请联系项目维护者。

---

**最后更新**: 2026-01-29  
**维护者**: 工程化团队
