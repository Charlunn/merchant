/**
 * 空状态组件
 * 职责：显示空状态提示
 * 使用者：列表为空时
 */
<template>
  <view class="empty">
    <image v-if="image" :src="image" class="empty-image" mode="aspectFit" />
    <text class="empty-text">{{ text }}</text>
    <slot name="action" />
  </view>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    default: '暂无数据'
  },
  image: {
    type: String,
    default: ''
  }
})
</script>

<style lang="scss" scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--sp-xxl, 48px) var(--sp-md, 16px);
  color: var(--c-text-secondary, #969799);
  
  &-image {
    width: 120px;
    height: 120px;
    margin-bottom: var(--sp-md, 16px);
    opacity: 0.6;
  }
  
  &-text {
    font-size: var(--fs-base, 14px);
    margin-bottom: var(--sp-md, 16px);
  }
}
</style>
