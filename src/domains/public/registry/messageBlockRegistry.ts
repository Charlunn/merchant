import type { Component } from 'vue'
import ConversationListBlock from '@/components/blocks/message/ConversationListBlock.vue'

const messageBlockRegistry: Record<string, Component> = {
  'conversation-list': ConversationListBlock,
}

export function resolveMessageBlockComponent(type: string): Component | null {
  return messageBlockRegistry[type] || null
}

export function getRegisteredMessageBlockTypes(): string[] {
  return Object.keys(messageBlockRegistry)
}
