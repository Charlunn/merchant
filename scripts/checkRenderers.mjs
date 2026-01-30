#!/usr/bin/env node
/**
 * BlocksRenderer 雷点检查脚本
 * 检查所有 BlocksRenderer 是否符合统一规范：
 * 1. 禁止 direct import blocks
 * 2. 禁止非响应式常量 blockType
 * 3. 禁止 v-if="BlockComponent"（兜底永不触发）
 * 4. 必须包含 hasBlockComponent
 * 5. 必须包含 <component（动态组件）
 */

import { readFileSync } from 'fs'
import { join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const projectRoot = join(__dirname, '..')

// 固定检查清单（4 个 renderer）
const rendererFiles = [
  'src/domains/public/blocks/HomeBlocksRenderer.vue',
  'src/domains/public/blocks/MineBlocksRenderer.vue',
  'src/domains/public/blocks/MessageBlocksRenderer.vue',
  'src/domains/common/blocks/CommonBlocksRenderer.vue',
]

// 检查规则
const rules = [
  {
    id: 1,
    name: '禁止 direct import blocks',
    pattern: /from ['"]@\/components\/blocks\//,
    shouldMatch: false,
  },
  {
    id: 2,
    name: '禁止非响应式常量 blockType',
    pattern: /const blockType = props\.block\.type[^)]/,
    shouldMatch: false,
  },
  {
    id: 3,
    name: '禁止 v-if="BlockComponent"（兜底永不触发）',
    pattern: /v-if=["']BlockComponent["']/,
    shouldMatch: false,
  },
  {
    id: 4,
    name: '必须包含 hasBlockComponent',
    pattern: /hasBlockComponent/,
    shouldMatch: true,
  },
  {
    id: 5,
    name: '必须包含 <component（动态组件）',
    pattern: /<component/,
    shouldMatch: true,
  },
]

let hasError = false
const errors = []

// 检查每个 renderer 文件
for (const filePath of rendererFiles) {
  const fullPath = join(projectRoot, filePath)
  
  // 检查文件是否存在
  let content
  try {
    content = readFileSync(fullPath, 'utf-8')
  } catch (err) {
    console.error(`❌ 文件不存在: ${filePath}`)
    errors.push({ file: filePath, rule: 0, message: '文件不存在' })
    hasError = true
    continue
  }

  // 检查每条规则
  for (const rule of rules) {
    const matches = content.match(rule.pattern)
    const matched = matches !== null

    if (rule.shouldMatch && !matched) {
      // 应该匹配但没有匹配
      console.error(`❌ ${filePath}: 规则 ${rule.id} 失败 - ${rule.name}`)
      errors.push({ file: filePath, rule: rule.id, name: rule.name })
      hasError = true
    } else if (!rule.shouldMatch && matched) {
      // 不应该匹配但匹配了
      const lineNumber = content.substring(0, matches.index).split('\n').length
      const lineContent = content.split('\n')[lineNumber - 1].trim()
      console.error(`❌ ${filePath}:${lineNumber} 规则 ${rule.id} 失败 - ${rule.name}`)
      console.error(`   命中行: ${lineContent}`)
      errors.push({ file: filePath, rule: rule.id, name: rule.name, line: lineNumber, content: lineContent })
      hasError = true
    }
  }
}

// 输出结果
if (hasError) {
  console.error('\n检查失败，发现以下问题：')
  errors.forEach(err => {
    if (err.rule === 0) {
      console.error(`  - ${err.file}: ${err.message}`)
    } else {
      console.error(`  - ${err.file}: 规则 ${err.rule} (${err.name})`)
      if (err.line) {
        console.error(`    行 ${err.line}: ${err.content}`)
      }
    }
  })
  process.exit(1)
} else {
  console.log('✅ check:renderers OK')
  process.exit(0)
}
