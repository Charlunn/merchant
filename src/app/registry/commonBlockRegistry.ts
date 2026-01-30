import type { Component } from 'vue'

const commonBlockRegistry: Record<string, Component> = {}

export function resolveCommonBlockComponent(type: string): Component | null {
  return commonBlockRegistry[type] || null
}

export function getRegisteredCommonBlockTypes(): string[] {
  return Object.keys(commonBlockRegistry)
}
