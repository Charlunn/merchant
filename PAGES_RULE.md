---
<!-- Auto-added on 2026-01-29: Quick Nav -->
# 快速导航（10 秒上手）

- **TL;DR**：`src/pages.json` 是唯一真相源；根目录禁止 `pages.json*`；`pages` 只保留 4 个 TabBar
- **规则与检查**：`npm run check:pages`（规则 A/B/C）
- **规则来源**：Rule A/B/C 与 [`./scripts/check-pages.mjs`](./scripts/check-pages.mjs) 完全一致，脚本是最终裁判
- **新人首次配置**：`npm run hooks:install`（启用 pre-commit）
- **常见排错**：见下方"常见错误与修复"章节
- **详细规则**：见下方各章节详细说明

---

# 路由配置规则（pages.json）

## ⚠️ 重要：唯一真相源

**路由配置的唯一真相源是：`src/pages.json`**

## 🚫 禁止操作

1. **根目录禁止新建/编辑 `pages.json`**
   - 根目录不允许存在任何 `pages.json` 文件
   - 根目录不允许存在任何 `pages.json.*` 备份文件（如 `pages.json.bak`）

2. **禁止在根目录创建任何 `pages.json*` 相关文件**
   - 包括但不限于：`pages.json`、`pages.json.bak`、`pages.json.backup` 等

## ✅ 正确流程

### 修改路由配置

1. **只修改 `src/pages.json`**
   - 所有页面路由、分包配置都在此文件中

2. **编译验证**
   ```bash
   npm run dev:mp-weixin
   ```

3. **检查构建产物**
   - 检查 `dist/dev/mp-weixin/app.json`
   - 确认 `pages` 数组和 `subPackages` 是否正确

### 验证清单

修改后必须验证：
- [ ] `dist/dev/mp-weixin/app.json` 存在
- [ ] `pages` 数组包含所有预期页面
- [ ] `subPackages` 包含所有预期分包
- [ ] 关键页面路径可访问（如 `pages-sub/trade/recharge/records`）

## 🔍 异常处理

### 如果发现根目录出现 `pages.json`

1. **立即删除**
   ```bash
   # 删除根目录的 pages.json
   rm pages.json
   ```

2. **追溯原因**
   - 检查 Git 提交历史
   - 询问团队成员是否有误操作
   - 检查是否有脚本自动生成

3. **确认真相源**
   - 确认 `src/pages.json` 是否为最新版本
   - 如有必要，从 `src/pages.json` 恢复配置

## 📝 技术说明

### 为什么只使用 `src/pages.json`？

- uni-app 构建工具（@dcloudio/vite-plugin-uni）默认读取 `src/pages.json`
- 根目录的 `pages.json` 不会被构建工具读取
- 如果根目录存在 `pages.json`，容易造成：
  - 团队成员误以为根目录是真相源
  - 修改根目录文件后不生效
  - 配置不一致导致路由丢失

### 备份文件位置

- 备份文件统一存放在 `./_backup/` 目录
- 根目录不允许保留任何 `pages.json*` 文件

## 📞 联系

如有疑问，请联系项目维护者。

---

**最后更新**: 2025-01-27  
**维护者**: 项目架构团队

---

<!-- Auto-added on 2026-01-29: Addendum to align with check:pages -->

# PAGES 路由配置护栏（补充）

## 1. 唯一真相源

- **`src/pages.json` 是唯一真相源**
- **根目录禁止出现任何 `pages.json*`**（包括 `pages.json.bak` / `pages.json.old` / `pages.json._DISABLED`）
- 构建工具（@dcloudio/vite-plugin-uni）只读取 `src/pages.json`
- 根目录的 `pages.json` 不会被构建工具读取，存在会造成误操作风险

## 2. pages 与 subPackages 规则（强制）

### pages 数组规则

**只允许 4 个 TabBar 页面**：
- `pages/home/index`
- `pages/category/index`
- `pages/message/index`
- `pages/mine/index`

**禁止操作**：
- ❌ 禁止在 `pages` 数组写任何 `pages-sub/` 开头路径
- ❌ 禁止添加额外的页面到 `pages` 数组
- ❌ 禁止删除这 4 个 TabBar 页面

### subPackages 规则

**必须结构**：
- 每个分包必须有 `root`（字符串）与 `pages`（数组）
- `subPackages.pages` 必须写**相对 root 的路径**

**禁止操作**：
- ❌ 禁止以 `pages-sub/` 开头的路径
- ❌ 禁止以 `${root}/` 开头的路径（例如：`root="pages-sub/user"` 时，不能写 `pages-sub/user/auth/index`）
- ❌ 禁止包含 `.vue` 后缀

**正确/错误对照**：

✅ **正确示例**：
```json
{
  "root": "pages-sub/user",
  "pages": [
    {
      "path": "auth/index",
      "style": {
        "navigationBarTitleText": "登录"
      }
    }
  ]
}
```

❌ **错误示例**：
```json
// 错误 1: 使用 pages-sub/ 前缀
{
  "root": "pages-sub/user",
  "pages": ["pages-sub/user/auth/index"]  // ❌ 错误
}

// 错误 2: 使用 root 前缀
{
  "root": "pages-sub/user",
  "pages": ["pages-sub/user/auth/index"]  // ❌ 错误
}

// 错误 3: 包含 .vue 后缀
{
  "root": "pages-sub/user",
  "pages": ["auth/index.vue"]  // ❌ 错误
}
```

## 3. 修改流程（必须照做）

### 标准操作流程

1. **只修改 `src/pages.json`**
   - 所有页面路由、分包配置都在此文件中
   - 不要修改根目录的任何 `pages.json*` 文件

2. **运行护栏检查（必须）**
   ```bash
   npm run -s check:pages
   ```
   - 如果检查失败，必须修复后再继续

3. **编译验证（必须）**
   ```bash
   npm run dev:mp-weixin
   ```

4. **验证构建产物**
   - 检查 `dist/dev/mp-weixin/app.json` 存在
   - 确认 `pages` 数组和 `subPackages` 是否正确

### 新增页面流程

1. 确定页面所属分包（或主包 TabBar）
2. 在 `src/pages.json` 中：
   - 如果是 TabBar 页面：添加到 `pages` 数组（但只能有 4 个）
   - 如果是分包页面：添加到对应 `subPackages` 的 `pages` 数组（使用相对路径）
3. 运行 `npm run -s check:pages`
4. 运行 `npm run dev:mp-weixin`
5. 验证页面可访问

### 修改分包流程

1. 在 `src/pages.json` 中找到对应 `subPackages` 条目
2. 修改 `root` 或 `pages`（确保 `pages` 使用相对路径）
3. 运行 `npm run -s check:pages`
4. 运行 `npm run dev:mp-weixin`
5. 验证分包页面可访问

## 4. 常见错误与修复

### 错误 A：根目录出现 `pages.json*`

**症状**：
- `npm run check:pages` 报错：`❌ Rule A 违反: 根目录存在 pages.json* 文件`

**修复步骤**：
1. 确认 `src/pages.json` 是否为最新版本
2. 将根目录的 `pages.json*` 移动到 `_backup/pages-json/` 或删除
3. 运行 `npm run -s check:pages` 验证

**预防**：
- 不要手动在根目录创建 `pages.json`
- 不要将备份文件放在根目录

### 错误 B：pages 数组混入 `pages-sub/` 路径

**症状**：
- `npm run check:pages` 报错：`❌ Rule B 违反: pages 数组包含 "pages-sub/" 开头的路径`

**修复步骤**：
1. 打开 `src/pages.json`
2. 从 `pages` 数组中删除所有 `pages-sub/` 开头的条目
3. 将这些页面添加到对应的 `subPackages` 中（使用相对路径）
4. 运行 `npm run -s check:pages` 验证

**示例修复**：
```json
// 修复前（错误）
{
  "pages": [
    "pages/home/index",
    "pages-sub/user/auth/index"  // ❌ 错误
  ]
}

// 修复后（正确）
{
  "pages": [
    "pages/home/index"
  ],
  "subPackages": [
    {
      "root": "pages-sub/user",
      "pages": [
        {
          "path": "auth/index",  // ✅ 正确（相对路径）
          "style": { ... }
        }
      ]
    }
  ]
}
```

### 错误 C：subPackages.pages 写成全路径

**症状**：
- `npm run check:pages` 报错：`❌ Rule C 违反: subPackages 配置错误`

**修复步骤**：
1. 打开 `src/pages.json`
2. 找到报错的分包条目
3. 将 `pages` 数组中的全路径改为相对 `root` 的路径
4. 运行 `npm run -s check:pages` 验证

**示例修复**：
```json
// 修复前（错误）
{
  "root": "pages-sub/user",
  "pages": [
    "pages-sub/user/auth/index"  // ❌ 错误（全路径）
  ]
}

// 修复后（正确）
{
  "root": "pages-sub/user",
  "pages": [
    "auth/index"  // ✅ 正确（相对 root 的路径）
  ]
}
```

### 错误 D：构建报错找不到 `src/pages.json`

**症状**：
- `npm run dev:mp-weixin` 报错：找不到 `src/pages.json`

**修复步骤**：
1. 确认 `src/pages.json` 文件存在
2. **不要**在根目录创建 `pages.json` 来“临时顶住”
3. 如果文件丢失，从 Git 历史恢复或从备份恢复
4. 运行 `npm run -s check:pages` 验证

**预防**：
- 定期提交 `src/pages.json` 到 Git
- 重要修改前先备份到 `_backup/` 目录

## 5. 护栏如何工作

### 自动检查脚本

**`scripts/check-pages.mjs`** 执行以下检查：

- **Rule A**：检查根目录是否存在 `pages.json*` 文件
- **Rule B**：检查 `src/pages.json` 的 `pages` 数组：
  - 必须恰好包含 4 个 TabBar 页面
  - 禁止包含 `pages-sub/` 开头的路径
- **Rule C**：检查 `subPackages` 配置：
  - 每个分包必须有 `root` 和 `pages`
  - `pages` 必须使用相对 `root` 的路径
  - 禁止 `pages-sub/` 前缀、`${root}/` 前缀、`.vue` 后缀

### Pre-commit Hook

**`.githooks/pre-commit`** 在每次 `git commit` 前自动执行：
1. 运行 `npm run check:pages`
2. 如果检查失败，提交将被阻止
3. 如果检查通过，提交正常进行

**如何安装 hooks（新成员必做）**：
```bash
npm run hooks:install
```

验证安装：
```bash
git config core.hooksPath
# 应该输出: .githooks
```

**跳过 hook（不推荐）**：
```bash
git commit --no-verify -m "紧急修复"
```
⚠️ 仅在紧急情况下使用，需要在 PR/备注中说明原因。

## 6. 紧急兜底（边界说明）

### 临时放宽 Rule A

**场景**：排查问题或迁移过程中，需要临时允许根目录存在 `pages.json`

**方法**：
```bash
# 设置环境变量
export ALLOW_PAGES_JSON_ROOT=1  # Linux/Mac
$env:ALLOW_PAGES_JSON_ROOT="1"  # Windows PowerShell

# 运行检查（会警告但不退出）
npm run check:pages
```

**注意事项**：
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

## 7. CI/CD 集成建议

### 持续集成检查

建议在 CI/CD 流程中添加：

```yaml
# 示例：GitHub Actions
- name: Check pages.json
  run: npm run check:pages
```

### 代码审查检查清单

在 PR 审查时，检查：
- [ ] `src/pages.json` 是唯一修改的文件
- [ ] 根目录没有新增 `pages.json*` 文件
- [ ] `pages` 数组只包含 4 个 TabBar 页面
- [ ] `subPackages.pages` 使用相对路径
- [ ] `npm run check:pages` 通过
- [ ] 构建成功（`dist/dev/mp-weixin/app.json` 存在）

---

**补充章节最后更新**: 2026-01-29  
**补充章节维护者**: 工程化团队
