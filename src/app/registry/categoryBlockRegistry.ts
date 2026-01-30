/**
 * 分类页 Block Registry（预留）
 * 当前项目中 CategoryBlocksRenderer 尚未接入 blocks 渲染体系，因此此 registry 可能为空映射。
 * 若未来分类页接入 blocks：
 * - 新增 src/domains/public/blocks/CategoryBlocksRenderer.vue（或对应 scene 的 renderer）
 * - 在此 registry 补齐 type -> component 映射
 * 注意：此文件仅用于预留入口，当前为空属于正常状态。
 */
import type { Component } from 'vue'

const categoryBlockRegistry: Record<string, Component> = {}

export function resolveCategoryBlockComponent(type: string): Component | null {
  return categoryBlockRegistry[type] || null
}

export function getRegisteredCategoryBlockTypes(): string[] {
  return Object.keys(categoryBlockRegistry)
}
