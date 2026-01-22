<template>
  <view class="message-item" @click="handleClick">
    <image
      :src="item.avatar"
      class="message-item-avatar"
      mode="aspectFill"
    />
    <view class="message-item-content">
      <view class="message-item-header">
        <text class="message-item-title">{{ item.title }}</text>
        <text class="message-item-time">{{ item.timeText }}</text>
      </view>
      <view class="message-item-summary-row">
        <text class="message-item-summary">{{ item.lastMsg }}</text>
        <view
          v-if="item.unreadCount > 0"
          class="message-item-badge"
          :class="{ 'badge-capsule': item.unreadCount >= 10 }"
        >
          <text class="badge-text">{{ item.unreadCount > 99 ? '99+' : item.unreadCount }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['click'])

const handleClick = () => {
  emit('click', props.item)
}
</script>

<style lang="scss" scoped>
.message-item {
  display: flex;
  align-items: center;
  padding: var(--sp-md, 16px);
  background-color: var(--c-bg-primary, #ffffff);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
  
  &:active {
    background-color: var(--c-bg-secondary, #f7f8fa);
  }
  
  &-avatar {
    width: 72rpx;
    height: 72rpx;
    border-radius: var(--radius-md, 8px);
    margin-right: var(--sp-md, 16px);
    background-color: var(--c-bg-secondary, #f7f8fa);
    flex-shrink: 0;
  }
  
  &-content {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--sp-xs, 4px);
  }
  
  &-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--sp-sm, 8px);
  }
  
  &-title {
    flex: 1;
    font-size: var(--fs-base, 14px);
    font-weight: var(--fw-semibold, 600);
    color: var(--c-text-primary, #323233);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  &-time {
    font-size: var(--fs-sm, 12px);
    color: var(--c-text-secondary, #969799);
    line-height: 1;
    flex-shrink: 0;
  }
  
  &-summary-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-sm, 8px);
  }
  
  &-summary {
    flex: 1;
    font-size: var(--fs-sm, 12px);
    color: var(--c-text-secondary, #969799);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }
  
  &-badge {
    min-width: 32rpx;
    height: 32rpx;
    padding: 0 6rpx;
    background-color: #ee0a24;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &.badge-capsule {
      min-width: 40rpx;
      padding: 0 10rpx;
      border-radius: 16rpx;
    }
    
    .badge-text {
      font-size: var(--fs-xs, 10px);
      color: #ffffff;
      line-height: 1;
      font-weight: var(--fw-medium, 500);
    }
  }
}
</style>