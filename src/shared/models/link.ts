/**
 * 跳转合同（Link Schema）
 * 说明：任何 banner / iconNav / 商品卡片 等，只能拿到 LinkSchema，
 * 具体跳转路径由 resolveLink + 导航封装统一处理。
 */

export type LinkType =
  | "product"
  | "rank"
  | "category"
  | "page"
  | "webview";

export interface LinkSchema {
  /** 链接类型 */
  type: LinkType;
  /**
   * 链接值：
   * - product: 商品 ID
   * - rank: 榜单 ID
   * - category: 分类 ID / key
   * - page: 约定好的页面 path
   * - webview: 外链 URL
   */
  value: string;
  /** 额外扩展信息（可选） */
  meta?: Record<string, any>;
}

