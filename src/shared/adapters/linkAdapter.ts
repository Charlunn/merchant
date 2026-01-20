import type { LinkSchema, LinkType } from "@/shared/models/link";

/**
 * 将后端通用跳转配置字段适配为 LinkSchema。
 *
 * 约定后端可能返回结构：
 * - { linkType, linkValue, url, pagePath, productId, categoryId, rankId, ... }
 * 实际对接时可根据真实字段调整映射规则。
 */
export function toLinkSchema(raw: any): LinkSchema {
  let type: LinkType = "page";
  let value = "";

  if (raw?.linkType) {
    type = raw.linkType;
    value = raw.linkValue || raw.value || "";
  } else if (raw?.productId) {
    type = "product";
    value = String(raw.productId);
  } else if (raw?.categoryId) {
    type = "category";
    value = String(raw.categoryId);
  } else if (raw?.rankId) {
    type = "rank";
    value = String(raw.rankId);
  } else if (raw?.url) {
    type = "webview";
    value = raw.url;
  } else if (raw?.pagePath) {
    type = "page";
    value = raw.pagePath;
  }

  return {
    type,
    value,
    meta: raw?.meta || undefined,
  };
}

