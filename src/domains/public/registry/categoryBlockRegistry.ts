import type { Component } from 'vue'

const categoryBlockRegistry: Record<string, Component> = {}

export function resolveCategoryBlockComponent(type: string): Component | null {
  return categoryBlockRegistry[type] || null
}

export function getRegisteredCategoryBlockTypes(): string[] {
  return Object.keys(categoryBlockRegistry)
}
