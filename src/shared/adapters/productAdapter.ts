import type { ProductCardVM } from "@/shared/models/product";
import { toLinkSchema } from "@/shared/adapters/linkAdapter";

/**
 * 将后端商品数据适配为 ProductCardVM。
 *
 * 预期后端结构（示意）：
 * - { id, title, cover, pricePerDay, originalPricePerDay, tags, city, link, ... }
 * 实际字段可在对接时调整。
 */
export function toProductCardVM(raw: any): ProductCardVM {
  const link =
    raw?.link && typeof raw.link === "object"
      ? toLinkSchema(raw.link)
      : toLinkSchema({ productId: raw?.id });

  const price = raw?.pricePerDay ?? raw?.price;
  const originPrice = raw?.originalPricePerDay ?? raw?.originPrice;

  return {
    id: String(raw?.id ?? ""),
    title: raw?.title ?? "",
    cover: raw?.cover ?? raw?.image ?? "",
    priceText:
      typeof price === "number"
        ? `¥ ${price.toFixed(2)}/天`
        : (price || ""),
    originPriceText:
      typeof originPrice === "number"
        ? `¥ ${originPrice.toFixed(2)}/天`
        : originPrice || undefined,
    tagTexts: raw?.tags ?? [],
    locationText: raw?.city ?? raw?.location ?? undefined,
    link,
  };
}

