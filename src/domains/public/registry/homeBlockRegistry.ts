/**
 * 首页 Block Registry
 * 职责：定义首页区块类型与组件的映射关系
 * 使用者：BlockRenderer 组件
 */
import type { Component } from 'vue'
// 暂时引用旧的 blocks，后续逐步迁移到 domains/public/blocks
import HomeHeroBlock from '@/components/blocks/home/HomeHeroBlock.vue'
import CategoryNavBlock from '@/components/blocks/home/CategoryNavBlock.vue'
import HotRankTabsBlock from '@/components/blocks/home/HotRankTabsBlock.vue'
import ProductFeedBlock from '@/components/blocks/home/ProductFeedBlock.vue'

const homeBlockRegistry: Record<string, Component> = {
  'home-hero': HomeHeroBlock,
  'category-nav': CategoryNavBlock, // 暂时保持原组件，后续可重命名为 IconNavBlock
  'hot-rank-tabs': HotRankTabsBlock,
  'product-feed': ProductFeedBlock,
}

/**
 * 根据 block type 解析首页区块组件
 * @param type 区块类型
 * @returns 组件或 null
 */
export function resolveHomeBlockComponent(type: string): Component | null {
  return homeBlockRegistry[type] || null
}

/**
 * 获取所有已注册的首页区块类型
 */
export function getRegisteredHomeBlockTypes(): string[] {
  return Object.keys(homeBlockRegistry)
}
