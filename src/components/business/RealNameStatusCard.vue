/**
 * 实名认证状态卡片组件
 * 职责：展示实名认证状态
 * 使用者：我的页面、设置页面
 */
<template>
  <view class="real-name-status-card" @click="handleClick">
    <view class="real-name-status-icon">
      <text class="real-name-status-icon-text">{{ statusIcon }}</text>
    </view>
    <view class="real-name-status-content">
      <text class="real-name-status-title">实名认证</text>
      <text class="real-name-status-desc">{{ statusText }}</text>
    </view>
    <text class="real-name-status-arrow">></text>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { navigateTo } from '@/utils/router'

const props = defineProps({
  status: {
    type: String,
    default: 'unverified', // 'unverified' | 'pending' | 'verified' | 'rejected'
    validator: (value) => ['unverified', 'pending', 'verified', 'rejected'].includes(value)
  }
})

const statusText = computed(() => {
  const map = {
    unverified: '未认证',
    pending: '审核中',
    verified: '已认证',
    rejected: '认证失败'
  }
  return map[props.status] || '未认证'
})

const statusIcon = computed(() => {
  const map = {
    unverified: '○',
    pending: '⏳',
    verified: '✓',
    rejected: '✗'
  }
  return map[props.status] || '○'
})

const handleClick = () => {
  if (props.status === 'verified') return
  navigateTo('/pages-sub/user/verify/index')
}
</script>

<style lang="scss" scoped>
.real-name-status-card {
  display: flex;
  align-items: center;
  padding: var(--sp-md, 16px);
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  margin-bottom: var(--sp-md, 16px);
  cursor: pointer;
  
  &-icon {
    width: 48px;
    height: 48px;
    border-radius: var(--radius-full, 9999px);
    background-color: var(--c-bg-secondary, #f7f8fa);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: var(--sp-md, 16px);
    
    &-text {
      font-size: var(--fs-xl, 20px);
    }
  }
  
  &-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--sp-xs, 4px);
  }
  
  &-title {
    font-size: var(--fs-base, 14px);
    font-weight: var(--fw-medium, 500);
    color: var(--c-text-primary, #323233);
  }
  
  &-desc {
    font-size: var(--fs-sm, 12px);
    color: var(--c-text-secondary, #969799);
  }
  
  &-arrow {
    font-size: var(--fs-lg, 18px);
    color: var(--c-text-tertiary, #c8c9cc);
  }
}
</style>
