# 用户端首页 Blocks 合同（Home Blocks Contract）

版本：v1

## 1. 目的

定义“用户端首页由哪些区块组成、每个区块需要哪些配置”的统一合同，支持：

- 后台可配置首页模块（Banner、导航、榜单、商品流等）；
- 小程序端通过 BlockRenderer + registry 稳定渲染，不直接依赖后台字段。

## 2. Block 类型

当前支持的 Block 类型：

- `HeroBanner`（首页背景轮播 / 背景图）
- `IconNav`（图标导航）
- `RankTabs`（榜单 Tab 导航）
- `RankProductList`（某个榜单对应的商品列表）
- `FeedCarousel`（商品流区域的轮播位）
- `ProductFeed`（商品流列表）

## 3. 通用字段

```ts
type HomeBlockType =
  | "HeroBanner"
  | "IconNav"
  | "RankTabs"
  | "RankProductList"
  | "FeedCarousel"
  | "ProductFeed";

interface BlockSchedule {
  startAt?: string; // ISO 字符串
  endAt?: string;
}

interface BlockAudience {
  roles?: ("guest" | "user")[];
}

interface HomeBlockBase {
  id: string;
  type: HomeBlockType;
  schedule?: BlockSchedule;
  audience?: BlockAudience;
}
```

## 4. 各类型 Block Schema（v1）

### 4.1 HeroBanner

```ts
interface HeroBannerBlock extends HomeBlockBase {
  type: "HeroBanner";
  props: {
    backgroundImage: string;
  };
}
```

示例 JSON：

```json
{
  "id": "hero-1",
  "type": "HeroBanner",
  "props": {
    "backgroundImage": "/static/home/hero-bg.png"
  }
}
```

### 4.2 IconNav

```ts
interface IconNavItemVM {
  id: string;
  icon: string;
  title: string;
  link: LinkSchema;
}

interface IconNavBlock extends HomeBlockBase {
  type: "IconNav";
  props: {
    items: IconNavItemVM[];
  };
}
```

示例 JSON（精简版）：

```json
{
  "id": "icon-nav-1",
  "type": "IconNav",
  "props": {
    "items": [
      {
        "id": "cat-mobile",
        "icon": "/static/home/phone.png",
        "title": "手机数码",
        "link": { "type": "category", "value": "mobile" }
      }
    ]
  }
}
```

### 4.3 RankTabs & RankProductList

```ts
interface RankTabsBlock extends HomeBlockBase {
  type: "RankTabs";
  props: {
    tabs: {
      id: string;
      label: string;
      rankId: string;
    }[];
  };
}

interface RankProductListBlock extends HomeBlockBase {
  type: "RankProductList";
  props: {
    rank: string; // rankId
    products: ProductCardVM[];
  };
}
```

### 4.4 FeedCarousel

```ts
interface FeedCarouselItemVM {
  id: string;
  image: string;
  link: LinkSchema;
}

interface FeedCarouselBlock extends HomeBlockBase {
  type: "FeedCarousel";
  props: {
    items: FeedCarouselItemVM[];
  };
}
```

### 4.5 ProductFeed

```ts
interface ProductFeedBlockVM extends HomeBlockBase {
  type: "ProductFeed";
  props: {
    initialProducts?: ProductCardVM[];
  };
}
```

## 5. 首页整体结构

```ts
interface HomePageBlocksVM {
  blocks: HomeBlockVM[];
}
```

BlockRenderer 只负责：

- 遍历 `blocks`；
- 按 `block.type` 从 registry 找组件；
- 按 `block.id` 作为稳定 key 渲染。

## 6. 演进与兼容

- 后续增加 Block 类型时，优先通过扩展 `HomeBlockType` 与 `HomeBlockVM` 实现；
- 如果后台需要强版本控制，可以在每个 Block 增加 `version` 字段，并在适配层处理不同版本；
- 废弃字段应在文档中标注 deprecated，并保持一段时间的向后兼容。
