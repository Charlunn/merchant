/**
 * 标签选择组件
 * 职责：提供标签多选/单选功能
 * 使用者：评价标签选择、筛选等场景
 */
<template>
  <view class="tag-select">
    <view
      v-for="(tag, index) in tags"
      :key="index"
      class="tag-select-item"
      :class="{ 'tag-select-item-active': isSelected(tag) }"
      @click="handleTagClick(tag)"
    >
      <text class="tag-select-item-text">{{ tag.label || tag }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tags: {
    type: Array,
    required: true
  },
  modelValue: {
    type: [Array, String, Number],
    default: () => []
  },
  multiple: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const isSelected = (tag) => {
  const value = tag.value !== undefined ? tag.value : tag
  if (props.multiple) {
    return Array.isArray(props.modelValue) && props.modelValue.includes(value)
  } else {
    return props.modelValue === value
  }
}

const handleTagClick = (tag) => {
  const value = tag.value !== undefined ? tag.value : tag
  
  if (props.multiple) {
    const current = Array.isArray(props.modelValue) ? [...props.modelValue] : []
    const index = current.indexOf(value)
    if (index > -1) {
      current.splice(index, 1)
    } else {
      current.push(value)
    }
    emit('update:modelValue', current)
    emit('change', current)
  } else {
    emit('update:modelValue', value)
    emit('change', value)
  }
}
</script>

<style lang="scss" scoped>
.tag-select {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-sm, 8px);
  
  &-item {
    padding: var(--sp-xs, 4px) var(--sp-md, 16px);
    background-color: var(--c-bg-secondary, #f7f8fa);
    border: 1px solid var(--c-border, #ebedf0);
    border-radius: var(--radius-full, 9999px);
    cursor: pointer;
    transition: all 0.2s;
    
    &-active {
      background-color: var(--c-primary, #1F82EC);
      border-color: var(--c-primary, #1F82EC);
      color: #ffffff;
    }
    
    &-text {
      font-size: var(--fs-sm, 12px);
    }
  }
}
</style>
