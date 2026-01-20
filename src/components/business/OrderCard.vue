/**
 * 订单卡片组件
 * 职责：展示订单信息卡片
 * 使用者：订单列表
 */
<template>
  <view class="order-card">
    <view class="order-card-header">
      <text class="order-card-status">{{ order.statusText }}</text>
      <text class="order-card-time">{{ order.createTime }}</text>
    </view>
    <view class="order-card-content">
      <image :src="order.productImage" class="order-card-image" mode="aspectFill" />
      <view class="order-card-info">
        <text class="order-card-title">{{ order.productTitle }}</text>
        <text class="order-card-price">¥{{ order.price }}</text>
      </view>
    </view>
    <view class="order-card-footer">
      <slot name="actions" />
    </view>
  </view>
</template>

<script setup>
defineProps({
  order: {
    type: Object,
    required: true
  }
})
</script>

<style lang="scss" scoped>
.order-card {
  background-color: var(--c-bg-primary, #ffffff);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  border-radius: var(--radius-md, 8px);
  
  &-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--sp-md, 16px);
  }
  
  &-status {
    font-size: var(--fs-base, 14px);
    font-weight: var(--fw-medium, 500);
    color: var(--c-primary, #3cc51f);
  }
  
  &-time {
    font-size: var(--fs-sm, 12px);
    color: var(--c-text-secondary, #969799);
  }
  
  &-content {
    display: flex;
    gap: var(--sp-md, 16px);
    margin-bottom: var(--sp-md, 16px);
  }
  
  &-image {
    width: 80px;
    height: 80px;
    border-radius: var(--radius-sm, 4px);
    background-color: var(--c-bg-secondary, #f7f8fa);
  }
  
  &-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  
  &-title {
    font-size: var(--fs-base, 14px);
    color: var(--c-text-primary, #323233);
    margin-bottom: var(--sp-sm, 8px);
  }
  
  &-price {
    font-size: var(--fs-lg, 18px);
    font-weight: var(--fw-bold, 700);
    color: var(--c-error, #ee0a24);
  }
  
  &-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--sp-sm, 8px);
  }
}
</style>
