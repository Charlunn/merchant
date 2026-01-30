# 样式规范与迁移策略

## 样式边界规则

### 全局样式（保持不变）

以下样式文件保持全局生效，无需修改：

- `src/styles/tokens.scss` - 设计令牌（CSS 变量）
- `src/styles/tokens/navbar.scss` - 导航栏令牌
- `src/styles/reset.scss` - 基础元素重置
- `src/styles/themes/light.scss` - 亮色主题
- `src/styles/themes/dark.scss` - 暗色主题
- `src/styles/abstracts/` - Mixins 和 Functions

### Legacy 类（禁止新增使用）

以下全局类为 Legacy 类，**不允许在新代码中使用**：

#### 布局类
- `.page` - 页面容器
- `.container` - 内容容器
- `.page-content` - 页面内容区域
- `.with-tabbar` - 带 TabBar 的页面容器
- `.safe-top`, `.safe-bottom`, `.safe-left`, `.safe-right`, `.safe-area` - 安全区域适配

#### 组件类
- `.card` - 卡片样式
- `.btn`, `.btn-primary`, `.btn-secondary` - 按钮样式
- `.input` - 输入框样式
- `.divider` - 分割线

#### 工具类
- `.text-center`, `.text-left`, `.text-right` - 文本对齐
- `.flex`, `.flex-column`, `.flex-center`, `.flex-between`, `.flex-1` - Flex 布局
- `.m-0`, `.mt-*`, `.mb-*`, `.ml-*`, `.mr-*` - 外边距
- `.p-0`, `.pt-*`, `.pb-*`, `.pl-*`, `.pr-*` - 内边距
- `.text-primary`, `.text-secondary`, `.text-tertiary`, `.text-link` - 文本颜色
- `.fs-xs`, `.fs-sm`, `.fs-base`, `.fs-md`, `.fs-lg`, `.fs-xl` - 字体大小
- `.fw-normal`, `.fw-medium`, `.fw-bold` - 字体粗细
- `.bg-primary`, `.bg-secondary` - 背景色
- `.rounded-sm`, `.rounded-md`, `.rounded-lg`, `.rounded-full` - 圆角
- `.hidden`, `.visible` - 显示/隐藏

### 新前缀类（必须使用）

所有**新页面**和**新组件**必须使用 `r-` 前缀类：

#### 布局类（r- prefixed）
- `.r-page` - 页面容器
- `.r-container` - 内容容器
- `.r-page-content` - 页面内容区域
- `.r-with-tabbar` - 带 TabBar 的页面容器

#### 组件类（r- prefixed）
- `.r-card` - 卡片样式
- `.r-btn`, `.r-btn-primary`, `.r-btn-secondary` - 按钮样式
- `.r-input` - 输入框样式
- `.r-divider` - 分割线

#### 工具类（r- prefixed）
- `.r-text-center` - 文本居中
- `.r-flex` - Flex 布局
- `.r-flex-center` - Flex 居中
- `.r-flex-between` - Flex 两端对齐
- `.r-mt-md` - 上外边距
- `.r-p-md` - 内边距
- `.r-fs-md` - 字体大小

**注意**：工具类仅提供最常用的一小组，后续按需扩展。

## 迁移策略

### 迁移原则

1. **不破坏现有页面**：Legacy 类保留，新代码使用 r- 前缀类
2. **按分包批次迁移**：逐步迁移，每个分包独立验证
3. **页面优先**：先迁移页面，再迁移组件

### 迁移批次计划

#### 批次 1：wallet 分包（验证）
- `pages-sub/recharge/index.vue` - 充值页 ✅（已完成验证）

#### 批次 2：user 分包
- `pages-sub/user/auth/index.vue` - 登录页
- `pages-sub/user/profile/index.vue` - 个人资料
- `pages-sub/user/settings/index.vue` - 设置
- 其他 user 分包页面

#### 批次 3：common 分包
- `pages-sub/common/customer-service/index.vue` - 客服
- `pages-sub/common/search/index.vue` - 搜索
- `pages-sub/common/city/index.vue` - 城市选择
- 其他 common 分包页面

#### 批次 4：ops 分包
- `pages-sub/ops/report/create.vue` - 举报
- `pages-sub/ops/review/create.vue` - 评价
- 其他 ops 分包页面

#### 批次 5：mine-pack 分包
- `pages-sub/mine-pack/mine/listings.vue` - 我的发布
- `pages-sub/mine-pack/favorite/index.vue` - 收藏夹
- 其他 mine-pack 分包页面

### 迁移步骤

1. **备份文件**：迁移前备份目标文件
2. **替换 class**：在 template 中将 Legacy 类替换为 r- 前缀类
3. **保留 scoped 样式**：页面内的 scoped 样式保持不变
4. **构建验证**：运行 `npm run dev:mp-weixin` 确保构建成功
5. **功能验证**：测试页面功能是否正常

### 迁移检查清单

- [ ] 备份文件已创建
- [ ] template 中的 Legacy 类已替换为 r- 前缀类
- [ ] scoped 样式未修改
- [ ] 构建成功（`npm run dev:mp-weixin`）
- [ ] 页面功能正常
- [ ] 样式显示正确

## 命名空间策略

### 应用根节点

在 `App.vue` 中，根节点使用 `id="app"`，未来可考虑添加 `.rental-app` class 作为命名空间包裹。

### 组件样式

- 所有业务组件样式使用 `scoped`
- UI 组件库使用命名空间前缀（如 `.rental-btn`, `.rental-input`）

### 页面样式

- 所有页面样式使用 `scoped`
- 页面容器类名使用页面特定命名（如 `.recharge-page`, `.mine-page`）

## 注意事项

1. **不要删除 Legacy 类**：现有页面仍在使用，删除会导致破坏
2. **不要修改 Legacy 类**：保持向后兼容
3. **新代码必须使用 r- 前缀类**：通过代码审查和 lint 规则强制执行
4. **工具类按需扩展**：不要一次性全量复制，按实际使用需求逐步添加
