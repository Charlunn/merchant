/**
 * 店铺商品卡片组件
 * 职责：展示店铺信息和商品信息
 * 使用者：订单详情页（待付款、待收货等）
 */
<template>
  <view class="shop-product-card">
    <!-- 店铺行 -->
    <view v-if="shopName" class="spc-shop" @click="handleShopClick">
      <view class="spc-shop-name-wrapper">
        <text class="spc-shop-name">{{ shopName }}</text>
        <text v-if="showArrow" class="spc-arrow">›</text>
      </view>
    </view>

    <!-- 商品行 -->
    <view class="spc-body" @click="handleItemClick">
      <!-- 商品图 -->
      <image class="spc-img" :src="item.image || '/static/icons/iPhoneIcon.png'" mode="aspectFill" />
      
      <!-- 商品信息 -->
      <view class="spc-main">
        <view class="spc-title-row">
          <text class="spc-title">{{ item.title || '' }}</text>
        </view>
        
        <text v-if="item.subTitle" class="spc-sub">{{ item.subTitle }}</text>
        
        <!-- 商品标签 -->
        <view v-if="item.tags && item.tags.length > 0" class="spc-tags">
          <view v-for="(tag, index) in item.tags" :key="index" class="spc-tag spc-tag-soft">
            <text class="spc-tag-text">{{ tag }}</text>
          </view>
        </view>
        
        <!-- 信用免押与押金行 -->
        <view v-if="item.isCreditFree || item.deposit" class="spc-deposit-row">
          <view v-if="item.isCreditFree" class="spc-tag spc-tag-solid">
            <text class="spc-tag-text">信用免押</text>
          </view>
          <text v-if="item.deposit" class="spc-deposit-text">商品押金 ¥{{ item.deposit }}</text>
        </view>
      </view>
      
      <!-- 价格和数量 -->
      <view class="spc-right">
        <text class="spc-price">¥{{ item.price || '0.00' }}</text>
        <text class="spc-qty">x{{ item.qty || item.count || 1 }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  shopName: {
    type: String,
    default: ''
  },
  item: {
    type: Object,
    default: () => ({
      image: '',
      title: '',
      subTitle: '',
      price: '',
      qty: 1,
      tags: [],
      isCreditFree: false,
      deposit: ''
    })
  },
  showArrow: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['shop-click', 'item-click'])

const handleShopClick = () => {
  emit('shop-click')
}

const handleItemClick = () => {
  emit('item-click')
}
</script>

<style lang="scss" scoped>
.shop-product-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-lg, 20rpx);
  padding: var(--sp-md, 22rpx);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.06);
}

.spc-shop {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-md, 16rpx);
}

.spc-shop-name-wrapper {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.spc-shop-name {
  font-size: var(--fs-base, 30rpx);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #222222);
}

.spc-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.spc-body {
  display: flex;
  gap: var(--sp-md, 18rpx);
  align-items: flex-start;
}

.spc-img {
  width: 120rpx;
  height: 120rpx;
  border-radius: var(--radius-md, 16rpx);
  flex-shrink: 0;
  background-color: var(--c-bg-secondary, #f7f8fa);
}

.spc-main {
  flex: 1;
  min-width: 0;
}

.spc-title-row {
  display: flex;
  justify-content: space-between;
  gap: var(--sp-sm, 12rpx);
  align-items: flex-start;
}

.spc-title {
  flex: 1;
  min-width: 0;
  font-size: var(--fs-base, 28rpx);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #222222);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
}

.spc-right {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.spc-price {
  font-size: var(--fs-lg, 30rpx);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #222222);
}

.spc-qty {
  margin-top: var(--sp-xs, 8rpx);
  font-size: var(--fs-sm, 24rpx);
  color: var(--c-text-secondary, #999999);
}

.spc-sub {
  margin-top: var(--sp-xs, 8rpx);
  font-size: var(--fs-sm, 24rpx);
  color: var(--c-text-secondary, #999999);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: block;
}

.spc-tags {
  margin-top: var(--sp-sm, 12rpx);
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-xs, 10rpx);
  align-items: center;
}

.spc-tag {
  padding: 6rpx 12rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.spc-tag-soft {
  background-color: rgba(255, 107, 53, 0.12);
}

.spc-tag-solid {
  background-color: #ff6b35;
}

.spc-tag-text {
  font-size: 22rpx;
  line-height: 1.2;
}

.spc-tag-soft .spc-tag-text {
  color: #ff6b35;
}

.spc-tag-solid .spc-tag-text {
  color: #ffffff;
}

.spc-deposit-row {
  display: flex;
  align-items: center;
  margin-top: var(--sp-xs, 8rpx);
  gap: var(--sp-xs, 8rpx);
}

.spc-deposit-text {
  font-size: var(--fs-sm, 24rpx);
  color: var(--c-text-secondary, #b0b0b0);
}
</style>
