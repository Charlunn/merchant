import type {
  HomeBlockVM,
  HeroBannerBlock,
  IconNavBlock,
  IconNavItemVM,
  RankTabsBlock,
  RankProductListBlock,
  ProductFeedBlockVM,
} from "@/shared/models/homeBlocks";
import { toProductCardVM } from "@/shared/adapters/productAdapter";
import { toLinkSchema } from "@/shared/adapters/linkAdapter";

/**
 * 将后端首页区块配置适配为 HomeBlockVM 列表。
 *
 * 预期后端返回示意：
 * [
 *   { id, type: 'hero', imageUrl, ... },
 *   { id, type: 'icon_nav', items: [...] },
 *   { id, type: 'rank_tabs', tabs: [...] },
 *   { id, type: 'product_feed', items: [...] },
 * ]
 *
 * 实际字段命名可在对接时调整，这里作为基础骨架。
 */
export function toHomePageBlocks(rawBlocks: any[]): HomeBlockVM[] {
  if (!Array.isArray(rawBlocks)) return [];

  return rawBlocks
    .map<HomeBlockVM | null>((raw) => {
      const base = {
        id: String(raw.id ?? raw.blockId ?? `${raw.type}-${Math.random()}`),
        // 映射后端 type 到前端定义的 HomeBlockType
        type: mapBlockType(raw.type),
        schedule: raw.schedule,
        audience: raw.audience,
      } as any;

      switch (base.type) {
        case "HeroBanner": {
          const block: HeroBannerBlock = {
            ...base,
            type: "HeroBanner",
            props: {
              backgroundImage: raw.backgroundImage ?? raw.imageUrl ?? "",
            },
          };
          return block;
        }
        case "IconNav": {
          const items: IconNavItemVM[] = Array.isArray(raw.items)
            ? raw.items.map((it: any, idx: number) => ({
              id: String(it.id ?? `${base.id}-item-${idx}`),
              title: it.title ?? "",
              icon: it.icon ?? it.image ?? "",
              link: toLinkSchema(it.link ?? { categoryId: it.categoryId }),
            }))
            : [];
          const block: IconNavBlock = {
            ...base,
            type: "IconNav",
            props: { items },
          };
          return block;
        }
        case "RankTabs": {
          const block: RankTabsBlock = {
            ...base,
            type: "RankTabs",
            props: {
              items: (raw.tabs || []).map((t: any, idx: number) => ({
                id: String(t.id ?? `${base.id}-tab-${idx}`),
                name: t.name ?? t.title ?? "",
                products: (t.products || []).map(toProductCardVM),
              })),
            },
          } as any;
          return block;
        }
        case "RankProductList": {
          const block: RankProductListBlock = {
            ...base,
            type: "RankProductList",
            props: {
              items: (raw.items || []).map(toProductCardVM),
              rankId: String(raw.rankId ?? ""),
            } as any,
          } as any;
          return block;
        }
        case "FeedCarousel": {
          return {
            ...base,
            type: "FeedCarousel",
            props: {
              items: (raw.items || []).map((it: any, idx: number) => ({
                id: String(it.id ?? `${base.id}-banner-${idx}`),
                image: it.image ?? it.cover ?? "",
                link: toLinkSchema(it.link),
              })),
            },
          } as any;
        }
        case "ProductFeed": {
          const block: ProductFeedBlockVM = {
            ...base,
            type: "ProductFeed",
            props: {
              initialProducts: (raw.items || []).map(toProductCardVM),
            },
          };
          return block;
        }
        default:
          if (process.env.NODE_ENV === 'development') {
            console.warn(`[homeBlocksAdapter] 未知的区块类型: ${raw.type}，已跳过`);
          }
          return null;
      }
    })
    .filter((b): b is HomeBlockVM => !!b);
}

function mapBlockType(rawType: string | undefined): HomeBlockVM["type"] {
  const t = (rawType || "").toLowerCase();
  switch (t) {
    case "hero":
    case "home-hero":
    case "banner":
      return "HeroBanner";
    case "icon-nav":
    case "category":
    case "nav":
      return "IconNav";
    case "rank":
    case "rank-nav":
    case "rank-tabs":
    case "hot-rank-tabs":
      return "RankTabs";
    case "rank-list":
    case "rank-product-list":
      return "RankProductList";
    case "feed-carousel":
    case "banner-list":
      return "FeedCarousel";
    case "product-feed":
    case "feed":
      return "ProductFeed";
    default:
      return "ProductFeed";
  }
}

