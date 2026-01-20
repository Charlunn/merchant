/**
 * 消息气泡组件
 * 职责：展示聊天消息气泡
 * 使用者：聊天页面
 */
<template>
  <view class="message-bubble" :class="`message-bubble-${type}`">
    <text class="message-bubble-text">{{ message.text }}</text>
    <text class="message-bubble-time">{{ message.time }}</text>
  </view>
</template>

<script setup>
defineProps({
  message: {
    type: Object,
    required: true
  },
  type: {
    type: String,
    default: 'received', // 'sent' | 'received'
    validator: (value) => ['sent', 'received'].includes(value)
  }
})
</script>

<style lang="scss" scoped>
.message-bubble {
  max-width: 70%;
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  border-radius: var(--radius-md, 8px);
  margin-bottom: var(--sp-sm, 8px);
  
  &-sent {
    align-self: flex-end;
    background-color: var(--c-primary, #3cc51f);
    color: #ffffff;
  }
  
  &-received {
    align-self: flex-start;
    background-color: var(--c-bg-primary, #ffffff);
    color: var(--c-text-primary, #323233);
  }
  
  &-text {
    font-size: var(--fs-base, 14px);
    word-break: break-word;
  }
  
  &-time {
    font-size: var(--fs-xs, 10px);
    opacity: 0.7;
    margin-top: var(--sp-xs, 4px);
    display: block;
  }
}
</style>
