# 商品与卡片 ViewModel 合同（Product Contract）

版本：v1

## 1. 目的

约定前端在展示商品相关信息时使用的统一 ViewModel 结构，避免 UI 层直接依赖后端字段命名。

## 2. ProductCardVM

```ts
interface ProductCardVM {
  id: string;
  title: string;
  cover: string;
  priceText: string;
  originPriceText?: string;
  tagTexts?: string[];
  locationText?: string;
  link: LinkSchema;
}
```

说明：

- `priceText` / `originPriceText`：已格式化文案，例如 `¥ 5.21/天`；
- `link`：统一使用 `LinkSchema`，由 `resolveLink()` 解析到具体页面。

## 3. RankVM（用于榜单）

```ts
interface RankVM {
  id: string;
  name: string;
  products: ProductCardVM[];
}
```

## 4. 演进策略

- 新增展示字段（如“秒杀价”“分期文案”）时，以可选字段方式扩展；
- 如需大改价格展示策略，可在 VM 中增加版本号或 `priceMeta` 字段，并在适配层处理。
