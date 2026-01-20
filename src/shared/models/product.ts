/**
 * 商品相关 ViewModel 合同
 * 说明：UI 组件（如 ProductCard）只能依赖这些 VM 字段，不直接依赖接口字段。
 */

import type { LinkSchema } from "./link";

/** 商品卡片展示模型 */
export interface ProductCardVM {
  id: string;
  /** 标题（已裁剪/格式化） */
  title: string;
  /** 主图 URL */
  cover: string;
  /** 展示用价格文案，如：¥ 5.21/天 */
  priceText: string;
  /** 原价文案，可选 */
  originPriceText?: string;
  /** 展示用标签文案（如“热租”“新品”） */
  tagTexts?: string[];
  /** 展示用位置文案（如“宜宾”“深圳”） */
  locationText?: string;
  /** 跳转链接（统一由 resolveLink 处理） */
  link: LinkSchema;
}

/** 榜单 VM：用于 RankTabs / RankProductList 等模块 */
export interface RankVM {
  id: string;
  name: string;
  /** 榜单商品列表（已转换为卡片 VM） */
  products: ProductCardVM[];
}

