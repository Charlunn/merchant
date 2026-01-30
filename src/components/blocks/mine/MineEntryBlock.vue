/**
 * 我的页面入口区块组件
 * 职责：展示我的页面的功能入口（订单、发布、购买等）
 * 使用者：我的页面
 */
<template>
  <view class="mine-entry-block">
    <view class="mine-entry-grid">
      <view
        v-for="entry in entries"
        :key="entry.key"
        class="mine-entry-item"
        @click="handleEntryClick(entry)"
      >
        <view class="mine-entry-icon">
          <text class="mine-entry-icon-text">{{ entry.icon }}</text>
        </view>
        <text class="mine-entry-label">{{ entry.label }}</text>
        <Badge v-if="entry.badge" :count="entry.badge" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import Badge from '@/components/ui/Badge.vue'
import { navigateTo } from '@/utils/router'

const entries = ref([
  { key: 'listings', label: '我的发布', icon: '📝', path: '/pages-sub/user/mine/listings' },
  { key: 'sold', label: '已售出', icon: '✅', path: '/pages-sub/user/mine/sold' },
  { key: 'bought', label: '已购买', icon: '🛒', path: '/pages-sub/user/mine/bought' },
  { key: 'orders', label: '订单', icon: '📦', path: '/pages-sub/trade/order/list' }
])

const handleEntryClick = (entry) => {
  navigateTo(entry.path)
}
</script>

<style lang="scss" scoped>
.mine-entry-block {
  background-color: var(--c-bg-primary, #ffffff);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
}

.mine-entry-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--sp-md, 16px);
}

.mine-entry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-xs, 4px);
  cursor: pointer;
  position: relative;
}

.mine-entry-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-full, 9999px);
  background-color: var(--c-bg-secondary, #f7f8fa);
  display: flex;
  align-items: center;
  justify-content: center;
  
  &-text {
    font-size: var(--fs-xl, 20px);
  }
}

.mine-entry-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
}
</style>
