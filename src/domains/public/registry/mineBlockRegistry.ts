import type { Component } from 'vue'
import MineHeaderBlock from '@/components/blocks/mine/MineHeaderBlock.vue'
import MineEntryBlock from '@/components/blocks/mine/MineEntryBlock.vue'
import MineLoginPromptBlock from '@/components/blocks/mine/MineLoginPromptBlock.vue'
import MineGuessLikeFeedBlock from '@/components/blocks/mine/MineGuessLikeFeedBlock.vue'

const mineBlockRegistry: Record<string, Component> = {
  'mine-header': MineHeaderBlock,
  'mine-entry': MineEntryBlock,
  'mine-login-prompt': MineLoginPromptBlock,
  'mine-guess-like-feed': MineGuessLikeFeedBlock,
}

export function resolveMineBlockComponent(type: string): Component | null {
  return mineBlockRegistry[type] || null
}

export function getRegisteredMineBlockTypes(): string[] {
  return Object.keys(mineBlockRegistry)
}
