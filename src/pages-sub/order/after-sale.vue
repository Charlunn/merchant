/**
 * 售后详情页
 * 职责：展示售后订单详情，支持查看进度
 * 使用者：订单列表页「查看进度」按钮
 */
<template>
  <view class="after-sale-page">
    <!-- 自定义导航栏 -->
    <view class="order-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="order-navbar-inner">
        <view class="order-navbar-back" @click="handleBack">
          <text class="order-navbar-back-icon">‹</text>
        </view>
        <view class="order-navbar-title-wrapper">
          <image class="order-navbar-icon" src="/static/mine/order-after-sales.png" mode="aspectFit" />
          <text class="order-navbar-title">售后</text>
        </view>
        <view class="order-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="order-content">
      <!-- 三段步骤条 -->
      <view class="after-sale-steps">
        <view class="after-sale-steps__row">
          <!-- dot 0 -->
          <view class="after-sale-steps__dot" :class="{ 'after-sale-steps__dot--active': currentStepIndex >= 0 }"></view>
          <!-- seg 0 -->
          <view class="after-sale-steps__seg" :class="{ 'after-sale-steps__seg--active': currentStepIndex >= 1 }"></view>
          <!-- dot 1 -->
          <view class="after-sale-steps__dot" :class="{ 'after-sale-steps__dot--active': currentStepIndex >= 1 }"></view>
          <!-- seg 1 -->
          <view class="after-sale-steps__seg" :class="{ 'after-sale-steps__seg--active': currentStepIndex >= 2 }"></view>
          <!-- dot 2 -->
          <view class="after-sale-steps__dot" :class="{ 'after-sale-steps__dot--active': currentStepIndex >= 2 }"></view>
        </view>
        <view class="after-sale-steps__labels">
          <view
            v-for="(step, index) in steps"
            :key="index"
            class="after-sale-steps__label"
            :class="{ 'after-sale-steps__label--active': index === currentStepIndex }"
          >
            {{ step.title }}
          </view>
        </view>
      </view>

      <!-- 状态说明卡 -->
      <view class="after-sale-status-card">
        <text class="after-sale-status-title">{{ statusTitle || '等待商家确认' }}</text>
        <text class="after-sale-status-desc">{{ statusDesc || '请耐心等待商家处理,若商家超时未处理,系统将自动退款给您。' }}</text>
      </view>

      <!-- 店铺商品卡 + 退款信息明细 -->
      <view class="after-sale-product-card">
        <!-- 店铺行 -->
        <view class="after-sale-shop-row" @click="handleShopClick">
          <view class="after-sale-shop-name-wrapper">
            <text class="after-sale-shop-name">{{ shopName || 'Apple产品影音数码专营店' }}</text>
            <text class="after-sale-shop-arrow">›</text>
          </view>
        </view>

        <!-- 商品行 -->
        <view class="after-sale-product-row">
          <image class="after-sale-product-image" :src="item.image || '/static/icons/iPhoneIcon.png'" mode="aspectFill" />
          <view class="after-sale-product-content">
            <view class="after-sale-product-title-row">
              <text class="after-sale-product-title">{{ item.title || 'Apple/苹果 iPhone 17 Por 256G' }}</text>
            </view>
            <text class="after-sale-product-subtitle">{{ item.subTitle || 'iPhone 17 por;到期可归还' }}</text>
            <view class="after-sale-product-tags" v-if="item.tags && item.tags.length > 0">
              <view v-for="(tag, index) in item.tags" :key="index" class="after-sale-product-tag">
                <text class="after-sale-product-tag-text">{{ tag }}</text>
              </view>
            </view>
          </view>
          <view class="after-sale-product-right">
            <text class="after-sale-product-qty">x{{ item.qty || 1 }}</text>
          </view>
        </view>

        <!-- 分隔线 -->
        <view class="after-sale-divider"></view>

        <!-- 退款信息明细 -->
        <view class="after-sale-refund-info">
          <view class="after-sale-refund-item">
            <text class="after-sale-refund-label">退租金额</text>
            <text class="after-sale-refund-value after-sale-refund-value--amount">¥{{ refundInfo.rentAmount || '666.66' }}</text>
          </view>
          <view class="after-sale-refund-item">
            <text class="after-sale-refund-label">退还押金</text>
            <text class="after-sale-refund-value after-sale-refund-value--amount">¥{{ refundInfo.depositAmount || '0' }}</text>
          </view>
          <view class="after-sale-refund-item">
            <text class="after-sale-refund-label">退租原因</text>
            <text class="after-sale-refund-value">{{ refundInfo.reason || '手机开不起机' }}</text>
          </view>
          <view class="after-sale-refund-item">
            <text class="after-sale-refund-label">申请时间</text>
            <text class="after-sale-refund-value">{{ refundInfo.applyTime || '2026-01-16 09:45:45' }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部固定操作栏 -->
    <view class="after-sale-bottom-bar">
      <view class="after-sale-bottom-btn after-sale-bottom-btn-default" @click="handleContactMerchant">
        <text class="after-sale-bottom-btn-text">联系商家</text>
      </view>
      <view class="after-sale-bottom-btn after-sale-bottom-btn-primary" @click="handleCancelAfterSale">
        <text class="after-sale-bottom-btn-text">撤销售后</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { useSmartBack } from '@/composables/useSmartBack'
import { onLoad } from '@dcloudio/uni-app'

const statusBarHeight = useStatusBarHeight()
const handleBack = useSmartBack({ fallbackUrl: '/pages-sub/order/index' })

const orderId = ref('')

// 步骤数据
const steps = [
  { title: '商家处理' },
  { title: '寄回商品' },
  { title: '退款结果' }
]

// 当前步骤索引（0: 商家处理, 1: 寄回商品, 2: 退款结果）
const currentStepIndex = ref(0)

// 状态信息（后续从接口获取）
const statusTitle = ref('等待商家确认')
const statusDesc = ref('请耐心等待商家处理,若商家超时未处理,系统将自动退款给您。')

// 店铺和商品信息（后续从接口获取）
const shopName = ref('Apple产品影音数码专营店')
const item = ref({
  image: '/static/icons/iPhoneIcon.png',
  title: 'Apple/苹果 iPhone 17 Por 256G',
  subTitle: 'iPhone 17 por;到期可归还',
  tags: ['官方授权', '在你身边'],
  qty: 1
})

// 退款信息（后续从接口获取）
const refundInfo = ref({
  rentAmount: '666.66',
  depositAmount: '0',
  reason: '手机开不起机',
  applyTime: '2026-01-16 09:45:45'
})

// 点击店铺
const handleShopClick = () => {
  // TODO: 跳转到店铺详情页
}

// 联系商家
const handleContactMerchant = () => {
  // TODO: 跳转到商家聊天页面或拨打电话
}

// 撤销售后
const handleCancelAfterSale = () => {
  // TODO: 弹窗确认撤销售后
  uni.showModal({
    title: '提示',
    content: '确认要撤销售后申请吗？',
    confirmColor: '#ff6b35',
    cancelColor: '#999999',
    success: (res) => {
      if (res.confirm) {
        // TODO: 调用撤销售后接口
      }
    }
  })
}

onLoad((options) => {
  if (options.orderId) {
    orderId.value = options.orderId
    // TODO: 从接口获取售后进度，更新 currentStepIndex
    // fetchAfterSaleDetail(options.orderId)
  }
})
</script>

<style lang="scss" scoped>
.after-sale-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f7f8fa);
  display: flex;
  flex-direction: column;
}

.order-navbar {
  width: 100%;
  background-color: var(--c-bg-primary, #ffffff);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
  flex-shrink: 0;
}

.order-navbar-inner {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-md, 16px);
  position: relative;
}

.order-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.order-navbar-back-icon {
  font-size: 36px;
  color: var(--c-text-primary, #323233);
  line-height: 1;
  font-weight: 300;
}

.order-navbar-title-wrapper {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
}

.order-navbar-icon {
  width: 20px;
  height: 20px;
}

.order-navbar-title {
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  white-space: nowrap;
}

.order-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

.order-content {
  flex: 1;
  padding: var(--sp-md, 16px);
  padding-bottom: calc(var(--sp-md, 16px) + 60px + env(safe-area-inset-bottom, 0px));
  overflow-y: auto;
}

.after-sale-steps {
  padding: 18rpx 28rpx 10rpx;
  margin-bottom: var(--sp-md, 16px);
}

.after-sale-steps__row {
  display: flex;
  align-items: center;
  height: 20rpx;
}

.after-sale-steps__dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 999rpx;
  background: rgba(255, 107, 53, 0.3);
  flex-shrink: 0;
}

.after-sale-steps__dot--active {
  background: #ff6b35;
}

.after-sale-steps__seg {
  flex: 1;
  height: 2rpx;
  border-radius: 999rpx;
  background: rgba(255, 107, 53, 0.25);
  margin: 0 14rpx;
}

.after-sale-steps__seg--active {
  background: rgba(255, 107, 53, 0.55);
}

.after-sale-steps__labels {
  margin-top: 12rpx;
  display: flex;
  justify-content: space-between;
}

.after-sale-steps__label {
  flex: 1;
  text-align: center;
  font-size: 26rpx;
  color: #b7b7b7;
}

.after-sale-steps__label--active {
  color: #222;
  font-weight: 600;
}

.after-sale-status-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.after-sale-status-title {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  display: block;
  margin-bottom: var(--sp-sm, 8px);
  line-height: 1.5;
}

.after-sale-status-desc {
  font-size: var(--fs-sm, 14px);
  color: var(--c-text-secondary, #969799);
  display: block;
  line-height: 1.6;
}

.after-sale-product-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.after-sale-shop-row {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-md, 16px);
  cursor: pointer;
}

.after-sale-shop-name-wrapper {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.after-sale-shop-name {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #323233);
}

.after-sale-shop-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.after-sale-product-row {
  display: flex;
  gap: var(--sp-md, 12px);
  align-items: flex-start;
  margin-bottom: var(--sp-md, 16px);
}

.after-sale-product-image {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-md, 8px);
  flex-shrink: 0;
  background-color: var(--c-bg-secondary, #f7f8fa);
}

.after-sale-product-content {
  flex: 1;
  min-width: 0;
}

.after-sale-product-title-row {
  display: flex;
  justify-content: space-between;
  gap: var(--sp-sm, 8px);
  align-items: flex-start;
  margin-bottom: var(--sp-xs, 4px);
}

.after-sale-product-title {
  flex: 1;
  min-width: 0;
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
}

.after-sale-product-subtitle {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  margin-bottom: var(--sp-xs, 4px);
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.after-sale-product-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-xs, 6px);
  margin-top: var(--sp-xs, 4px);
}

.after-sale-product-tag {
  padding: 2px 6px;
  border-radius: 4px;
  background-color: rgba(0, 122, 255, 0.1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.after-sale-product-tag-text {
  font-size: 10px;
  color: #007AFF;
  line-height: 1.2;
}

.after-sale-product-right {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: flex-start;
}

.after-sale-product-qty {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  margin-top: var(--sp-xs, 4px);
}

.after-sale-divider {
  height: 1px;
  background-color: var(--c-border-light, #f2f3f5);
  margin: var(--sp-md, 16px) 0;
}

.after-sale-refund-info {
  display: flex;
  flex-direction: column;
  gap: var(--sp-sm, 12px);
}

.after-sale-refund-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.after-sale-refund-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  flex-shrink: 0;
}

.after-sale-refund-value {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
  text-align: right;
  flex: 1;
  margin-left: var(--sp-md, 16px);
}

.after-sale-refund-value--amount {
  color: var(--c-text-primary, #323233);
  font-weight: var(--fw-medium, 500);
}

.after-sale-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: var(--sp-sm, 8px);
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  padding-bottom: calc(var(--sp-sm, 8px) + env(safe-area-inset-bottom, 0px));
  background-color: var(--c-bg-primary, #ffffff);
  border-top: 1px solid var(--c-border-light, #f2f3f5);
  z-index: 100;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
}

.after-sale-bottom-btn {
  flex: 1;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md, 8px);
  transition: opacity 0.2s;
  
  &:active {
    opacity: 0.7;
  }
}

.after-sale-bottom-btn-default {
  border: 1px solid var(--c-border, #ebedf0);
  background-color: var(--c-bg-primary, #ffffff);
}

.after-sale-bottom-btn-primary {
  background-color: #ff6b35;
  border: 1px solid #ff6b35;
}

.after-sale-bottom-btn-text {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
}

.after-sale-bottom-btn-default .after-sale-bottom-btn-text {
  color: var(--c-text-primary, #323233);
}

.after-sale-bottom-btn-primary .after-sale-bottom-btn-text {
  color: #ffffff;
}
</style>
