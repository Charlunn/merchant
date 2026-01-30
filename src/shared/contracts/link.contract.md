# 跳转合同（Link Schema Contract）

版本：v1

## 1. 目的

为 Banner、IconNav、商品卡片、榜单入口等所有“可点击跳转”的元素定义统一的 Link Schema，避免：

- UI 组件里硬编码路由路径；
- 不同业务各自定义跳转字段，导致适配困难。

## 2. 字段定义

```ts
type LinkType = "product" | "rank" | "category" | "page" | "webview";

interface LinkSchema {
  type: LinkType;
  value: string;
  meta?: Record<string, any>;
}
```

## 3. 取值约定

- `type: "product"`：商品详情
  - `value`：商品 ID
- `type: "rank"`：榜单页
  - `value`：rankId
- `type: "category"`：分类页
  - `value`：分类 ID 或 key
- `type: "page"`：内部页面 path
  - `value`：小程序内部 path，例如 `/pages-sub/trade/order/list`
- `type: "webview"`：H5 页面
  - `value`：完整 URL

## 4. 导航解析（resolveLink）

前端通过 `resolveLink(link: LinkSchema)` 将 LinkSchema 转换为实际导航信息：

```ts
interface ResolvedLink {
  kind: "tab" | "page" | "webview";
  url: string;
  params?: Record<string, any>;
}
```

所有实际跳转行为由导航封装（如 `navigateWithAuth`）统一处理。

## 5. 演进策略

- 新增 linkType：仅在确实需要新的跳转语义时增加（例如 `topic`、`campaign`），保持 `value` 语义清晰；
- 如需大改，可增加 `version` 字段，例如：

```ts
interface LinkSchemaV2 extends LinkSchema {
  version: 2;
}
```

在兼容期内同时支持 v1/v2，前端适配层负责兼容解析。
