/**
 * 会话列表项组件
 * 职责：展示会话列表中的一项
 * 使用者：消息列表页面
 */
<template>
  <view class="conversation-item" @click="handleClick">
    <image :src="conversation.avatar" class="conversation-item-avatar" mode="aspectFill" />
    <view class="conversation-item-content">
      <view class="conversation-item-header">
        <text class="conversation-item-name">{{ conversation.name }}</text>
        <text class="conversation-item-time">{{ conversation.lastMessageTime }}</text>
      </view>
      <text class="conversation-item-message">{{ conversation.lastMessage }}</text>
    </view>
    <Badge v-if="conversation.unreadCount > 0" :count="conversation.unreadCount" />
  </view>
</template>

<script setup>
import { navigateTo } from '@/utils/router'
import Badge from '@/components/ui/Badge.vue'

const props = defineProps({
  conversation: {
    type: Object,
    required: true
  }
})

const handleClick = () => {
  navigateTo('/pages-sub/user/chat/index', { conversationId: props.conversation.id })
}
</script>

<style lang="scss" scoped>
.conversation-item {
  display: flex;
  align-items: center;
  padding: var(--sp-md, 16px);
  background-color: var(--c-bg-primary, #ffffff);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
  cursor: pointer;
  
  &-avatar {
    width: 48px;
    height: 48px;
    border-radius: var(--radius-full, 9999px);
    margin-right: var(--sp-md, 16px);
    background-color: var(--c-bg-secondary, #f7f8fa);
  }
  
  &-content {
    flex: 1;
    min-width: 0;
  }
  
  &-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--sp-xs, 4px);
  }
  
  &-name {
    font-size: var(--fs-base, 14px);
    font-weight: var(--fw-medium, 500);
    color: var(--c-text-primary, #323233);
  }
  
  &-time {
    font-size: var(--fs-sm, 12px);
    color: var(--c-text-secondary, #969799);
  }
  
  &-message {
    font-size: var(--fs-sm, 12px);
    color: var(--c-text-secondary, #969799);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
