import type { Component } from 'vue'
import MineHeaderBlock from '@/components/blocks/mine/MineHeaderBlock.vue'
import MineEntryBlock from '@/components/blocks/mine/MineEntryBlock.vue'
import MineOrderStatusBlock from '@/components/blocks/mine/MineOrderStatusBlock.vue'
import MineMenuBlock from '@/components/blocks/mine/MineMenuBlock.vue'
import MineLoginPromptBlock from '@/components/blocks/mine/MineLoginPromptBlock.vue'
import MineGuessLikeFeedBlock from '@/components/blocks/mine/MineGuessLikeFeedBlock.vue'
import MineAssetsBlock from '@/components/blocks/mine/MineAssetsBlock.vue'

const mineBlockRegistry: Record<string, Component> = {
  'mine-header': MineHeaderBlock,
  'mine-entry': MineEntryBlock,
  'mine-order-status': MineOrderStatusBlock,
  'mine-menu': MineMenuBlock,
  'mine-login-prompt': MineLoginPromptBlock,
  'mine-guess-like-feed': MineGuessLikeFeedBlock,
  'mine-assets': MineAssetsBlock,
}

export function resolveMineBlockComponent(type: string): Component | null {
  return mineBlockRegistry[type] || null
}

export function getRegisteredMineBlockTypes(): string[] {
  return Object.keys(mineBlockRegistry)
}
