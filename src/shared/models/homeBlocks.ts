/**
 * 用户端首页 Block 合同（ViewModel）
 * 说明：用于描述“首页由哪些区块组成、每个区块的 schema 是什么”。
 * 后台/接口返回的数据需要先适配到这些 VM 再给到页面/BlockRenderer。
 */

import type { UserRole } from "./identity";
import type { LinkSchema } from "./link";
import type { ProductCardVM } from "./product";

export type HomeBlockType =
  | "HeroBanner"
  | "IconNav"
  | "RankTabs"
  | "RankProductList"
  | "FeedCarousel"
  | "ProductFeed";

export interface BlockSchedule {
  startAt?: string; // ISO 字符串
  endAt?: string;
}

export interface BlockAudience {
  roles?: UserRole[];
}

export interface HomeBlockBase {
  id: string;
  type: HomeBlockType;
  schedule?: BlockSchedule;
  audience?: BlockAudience;
}

export interface HeroBannerBlock extends HomeBlockBase {
  type: "HeroBanner";
  props: {
    backgroundImage: string;
  };
}

export interface IconNavItemVM {
  id: string;
  icon: string;
  title: string;
  link: LinkSchema;
}

export interface IconNavBlock extends HomeBlockBase {
  type: "IconNav";
  props: {
    items: IconNavItemVM[];
  };
}

export interface RankTabsBlock extends HomeBlockBase {
  type: "RankTabs";
  props: {
    tabs: {
      id: string;
      label: string;
      rankId: string;
    }[];
  };
}

export interface RankProductListBlock extends HomeBlockBase {
  type: "RankProductList";
  props: {
    rank: string; // rankId
    products: ProductCardVM[];
  };
}

export interface FeedCarouselItemVM {
  id: string;
  image: string;
  link: LinkSchema;
}

export interface FeedCarouselBlock extends HomeBlockBase {
  type: "FeedCarousel";
  props: {
    items: FeedCarouselItemVM[];
  };
}

export interface ProductFeedBlockVM extends HomeBlockBase {
  type: "ProductFeed";
  props: {
    /** 首屏商品（可选，通常由接口返回分页数据） */
    initialProducts?: ProductCardVM[];
  };
}

export type HomeBlockVM =
  | HeroBannerBlock
  | IconNavBlock
  | RankTabsBlock
  | RankProductListBlock
  | FeedCarouselBlock
  | ProductFeedBlockVM;

/** 整个首页配置的 VM */
export interface HomePageBlocksVM {
  blocks: HomeBlockVM[];
}

