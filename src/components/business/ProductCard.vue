/**
 * 商品卡片组件
 * 职责：展示商品信息卡片
 * 使用者：商品列表、商品流
 */
<template>
  <view class="product-card" @click="handleClick">
    <image :src="product.image" class="product-card-image" mode="aspectFill" />
    <view class="product-card-content">
      <text class="product-card-title">{{ product.title }}</text>
      <view class="product-card-footer">
        <text class="product-card-price">¥{{ product.price }}</text>
        <text class="product-card-location">{{ product.location }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { navigateTo } from '@/utils/router'

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const handleClick = () => {
  navigateTo('/pages-sub/trade/product/detail', { id: props.product.id })
}
</script>

<style lang="scss" scoped>
.product-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  overflow: hidden;
  cursor: pointer;
  
  &-image {
    width: 100%;
    height: 200px;
    background-color: var(--c-bg-secondary, #f7f8fa);
  }
  
  &-content {
    padding: var(--sp-sm, 8px) var(--sp-md, 16px) var(--sp-md, 16px);
  }
  
  &-title {
    font-size: var(--fs-base, 14px);
    color: var(--c-text-primary, #323233);
    margin-bottom: var(--sp-sm, 8px);
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }
  
  &-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  &-price {
    font-size: var(--fs-lg, 18px);
    font-weight: var(--fw-bold, 700);
    color: var(--c-error, #ee0a24);
  }
  
  &-location {
    font-size: var(--fs-sm, 12px);
    color: var(--c-text-secondary, #969799);
  }
}
</style>
