/**
 * resolveLink 工具
 * 说明：所有 banner / iconNav / 商品卡片等，只得到 LinkSchema，
 * 最终跳转路径由本工具解析，再由导航封装执行。
 */

import type { LinkSchema } from "@/shared/models/link";

export interface ResolvedLink {
  /** 跳转类型：tab / page / webview */
  kind: "tab" | "page" | "webview";
  /** 实际使用的 url（页面 path 或 webview 地址） */
  url: string;
  /** 附加参数（会拼到 query 上） */
  params?: Record<string, any>;
}

export function resolveLink(link: LinkSchema): ResolvedLink {
  switch (link.type) {
    case "product":
      return {
        kind: "page",
        url: "/src/pages-sub/product/detail",
        params: { id: link.value },
      };
    case "category":
      return {
        kind: "page",
        url: "/src/pages/category/index",
        params: { type: link.value },
      };
    case "page":
      // 约定好的内部页面 path
      return {
        kind: "page",
        url: link.value,
      };
    case "webview":
      return {
        kind: "page",
        url: "/src/pages-sub/webview/index",
        params: { url: link.value },
      };
    case "rank":
      return {
        kind: "page",
        url: "/src/pages-sub/product/list",
        params: { rankId: link.value },
      };
    default:
      return {
        kind: "tab",
        url: "/src/pages/home/index",
      };
  }
}

