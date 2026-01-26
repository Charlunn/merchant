/**
 * 归还中详情页
 * 职责：展示归还中订单详情，支持查看物流
 * 使用者：订单列表页「查看物流」按钮（归还中状态）
 */
<template>
  <view class="returning-page">
    <!-- 自定义导航栏 -->
    <view class="order-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="order-navbar-inner">
        <view class="order-navbar-back" @click="handleBack">
          <text class="order-navbar-back-icon">‹</text>
        </view>
        <view class="order-navbar-title-wrapper">
          <image class="order-navbar-icon" src="/static/mine/order-returning.png" mode="aspectFit" />
          <text class="order-navbar-title">归还中</text>
        </view>
        <view class="order-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="order-content">
      <!-- 物流状态 + 商家地址（时间线卡片） -->
      <view class="returning-ship-card">
        <!-- step 1：物流状态（current 高亮） -->
        <view class="returning-ship-step returning-ship-step--current">
          <view class="returning-ship-step-left">
            <view class="returning-ship-dot"></view>
            <view class="returning-ship-line"></view>
          </view>
          <view class="returning-ship-step-right">
            <text class="returning-ship-title">运输中</text>
            <text class="returning-ship-desc">{{ logisticsCurrent.desc || '您的订单由宜宾市翠屏区发出,正在前往四川省自贡市途中' }}</text>
          </view>
        </view>

        <!-- step 2：商家地址信息（done 淡色） -->
        <view class="returning-ship-step returning-ship-step--done">
          <view class="returning-ship-step-left">
            <view class="returning-ship-dot returning-ship-dot--light"></view>
          </view>
          <view class="returning-ship-step-right">
            <view class="returning-ship-merchant-head">
              <text class="returning-ship-merchant-name">{{ merchant.name || '商家名称' }}</text>
              <text class="returning-ship-merchant-phone">{{ merchant.phone || '14725883699' }}</text>
            </view>
            <view class="returning-ship-merchant-addr">
              <text class="returning-ship-merchant-addr-text">{{ merchant.address || '商家地址信息...' }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 店铺 + 商品区 -->
      <ShopProductCard
        :shop-name="orderDetail.shopName"
        :item="{
          image: orderDetail.productImage,
          title: orderDetail.productTitle,
          subTitle: orderDetail.productSpecs,
          price: orderDetail.productPrice,
          qty: orderDetail.productCount,
          tags: orderDetail.productTags,
          isCreditFree: orderDetail.isCreditFree,
          deposit: orderDetail.deposit
        }"
        @shop-click="handleShopClick"
        @item-click="handleProductClick"
      />

      <!-- 订单信息区 -->
      <view class="returning-info-card">
        <text class="returning-info-title">订单信息</text>
        
        <view class="returning-info-item">
          <text class="returning-info-item-label">订单编号</text>
          <view class="returning-info-item-right">
            <text class="returning-info-item-value">{{ orderInfo.orderNumber || orderId || '777788889999' }}</text>
            <image class="returning-info-item-copy" src="/static/order/icon-copy.png" mode="aspectFit" @click="handleCopyOrderNumber" />
          </view>
        </view>

        <view class="returning-info-item">
          <text class="returning-info-item-label">寄出/归还</text>
          <text class="returning-info-item-value">{{ orderInfo.shipReturn || '寄出包邮/归还包邮' }}</text>
        </view>

        <view class="returning-info-item">
          <text class="returning-info-item-label">寄出时间</text>
          <text class="returning-info-item-value">{{ orderInfo.shipTime || '2026-1-15 16:23:24' }}</text>
        </view>

        <view class="returning-info-item">
          <text class="returning-info-item-label">配送方式</text>
          <text class="returning-info-item-value">{{ orderInfo.deliveryMethod || '顺丰快递' }}</text>
        </view>

        <view class="returning-info-item returning-info-item-clickable" @click="handleTransactionSnapshot">
          <text class="returning-info-item-label">交易快照</text>
          <view class="returning-info-item-right">
            <text class="returning-info-item-value">发生交易争议时,可作为判断依据</text>
            <text class="returning-info-item-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部固定操作栏 -->
    <view class="returning-bottom-bar">
      <view class="returning-bottom-btn returning-bottom-btn-default" @click="handleContactMerchant">
        <text class="returning-bottom-btn-text">联系商家</text>
      </view>
      <view class="returning-bottom-btn returning-bottom-btn-default" @click="handleViewLogistics">
        <text class="returning-bottom-btn-text">查看物流</text>
      </view>
      <view class="returning-bottom-btn returning-bottom-btn-primary" @click="handleConfirmReceipt">
        <text class="returning-bottom-btn-text">确认收货</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { useSmartBack } from '@/composables/useSmartBack'
import { onLoad } from '@dcloudio/uni-app'
import ShopProductCard from '@/components/business/ShopProductCard.vue'

const statusBarHeight = useStatusBarHeight()
const handleBack = useSmartBack({ fallbackUrl: '/pages-sub/order/index' })

const orderId = ref('')

// Mock 数据（后续从接口获取）
const logisticsCurrent = ref({
  title: '运输中',
  desc: '您的订单由宜宾市翠屏区发出,正在前往四川省自贡市途中'
})

const merchant = ref({
  name: '商家名称',
  phone: '14725883699',
  address: '商家地址信息...'
})

const orderDetail = ref({
  shopName: 'Apple产品影音数码专营店',
  productImage: '/static/icons/iPhoneIcon.png',
  productTitle: 'Apple/苹果 iPhone 17 Pro Max 256G',
  productSpecs: 'iPhone17 pro; 到期可归还/买断',
  productPrice: '666.66',
  productCount: 1,
  productTags: ['99新', 'iPhone'],
  isCreditFree: true,
  deposit: '6666'
})

const orderInfo = ref({
  orderNumber: '777788889999',
  shipReturn: '寄出包邮/归还包邮',
  shipTime: '2026-1-15 16:23:24',
  deliveryMethod: '顺丰快递'
})

// 点击店铺
const handleShopClick = () => {
  // TODO: 跳转到店铺详情页
}

// 点击商品
const handleProductClick = () => {
  // TODO: 跳转到商品详情页
}

// 复制订单号
const handleCopyOrderNumber = () => {
  const orderNumber = orderInfo.value.orderNumber || orderId.value || '777788889999'
  
  // #ifdef MP-WEIXIN
  uni.setClipboardData({
    data: orderNumber,
    success: () => {
      uni.showToast({
        title: '已复制',
        icon: 'success'
      })
    }
  })
  // #endif
  
  // #ifdef H5
  if (navigator.clipboard) {
    navigator.clipboard.writeText(orderNumber).then(() => {
      uni.showToast({
        title: '已复制',
        icon: 'success'
      })
    }).catch(() => {
      uni.showToast({
        title: '复制失败',
        icon: 'none'
      })
    })
  } else {
    // 降级方案：创建临时 textarea
    const textarea = document.createElement('textarea')
    textarea.value = orderNumber
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    try {
      document.execCommand('copy')
      uni.showToast({
        title: '已复制',
        icon: 'success'
      })
    } catch (err) {
      uni.showToast({
        title: '复制失败',
        icon: 'none'
      })
    }
    document.body.removeChild(textarea)
  }
  // #endif
}

// 点击交易快照
const handleTransactionSnapshot = () => {
  // TODO: 跳转到交易快照页面
}

// 联系商家
const handleContactMerchant = () => {
  // TODO: 跳转到商家聊天页面
}

// 查看物流
const handleViewLogistics = () => {
  // TODO: 跳转到物流详情页面或显示物流信息
}

// 确认收货
const handleConfirmReceipt = () => {
  // TODO: 调用确认收货接口
}

onLoad((options) => {
  if (options.orderId) {
    orderId.value = options.orderId
    // TODO: 从接口获取订单详情
    // fetchOrderDetail(options.orderId)
  }
})
</script>

<style lang="scss" scoped>
.returning-page {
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

.returning-ship-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-lg, 20rpx);
  padding: var(--sp-lg, 28rpx) var(--sp-md, 24rpx);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.06);
}

.returning-ship-step {
  display: flex;
  gap: var(--sp-md, 18rpx);
}

.returning-ship-step + .returning-ship-step {
  margin-top: var(--sp-lg, 24rpx);
}

.returning-ship-step-left {
  width: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  justify-content: flex-start;
}

.returning-ship-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 999rpx;
  background-color: #ff6b35;
  flex-shrink: 0;
  margin-top: 18rpx;
}

.returning-ship-dot--light {
  background-color: rgba(255, 107, 53, 0.35);
}

.returning-ship-line {
  width: 2rpx;
  flex: 1;
  margin-top: 12rpx;
  background-color: rgba(255, 107, 53, 0.25);
  min-height: 40rpx;
}

.returning-ship-step-right {
  flex: 1;
  min-width: 0;
}

.returning-ship-step--current .returning-ship-title {
  color: var(--c-text-primary, #222222);
  font-weight: var(--fw-semibold, 600);
  font-size: var(--fs-lg, 32rpx);
  display: block;
  margin-bottom: var(--sp-xs, 4px);
}

.returning-ship-step--current .returning-ship-desc {
  color: #8a8a8a;
  font-size: var(--fs-sm, 26rpx);
  line-height: 36rpx;
  display: block;
}

.returning-ship-step--done .returning-ship-merchant-head {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-xs, 4px);
}

.returning-ship-step--done .returning-ship-merchant-name,
.returning-ship-step--done .returning-ship-merchant-phone {
  color: rgba(51, 51, 51, 0.6);
  font-weight: var(--fw-medium, 500);
  font-size: var(--fs-base, 28rpx);
}

.returning-ship-step--done .returning-ship-merchant-name {
  margin-right: var(--sp-sm, 8px);
}

.returning-ship-step--done .returning-ship-merchant-addr {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

.returning-ship-step--done .returning-ship-merchant-addr-text {
  color: rgba(155, 155, 155, 0.8);
  font-size: var(--fs-sm, 26rpx);
  line-height: 36rpx;
}

.returning-info-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.returning-info-title {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #323233);
  display: block;
  margin-bottom: var(--sp-md, 16px);
}

.returning-info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.returning-info-item-clickable {
  cursor: pointer;
}

.returning-info-item-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  flex-shrink: 0;
}

.returning-info-item-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
  flex: 1;
  justify-content: flex-end;
}

.returning-info-item-value {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
  text-align: right;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.returning-info-item-copy {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  cursor: pointer;
}

.returning-info-item-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.returning-bottom-bar {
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

.returning-bottom-btn {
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

.returning-bottom-btn-default {
  border: 1px solid var(--c-border, #ebedf0);
  background-color: var(--c-bg-primary, #ffffff);
}

.returning-bottom-btn-primary {
  background-color: #ff6b35;
  border: 1px solid #ff6b35;
}

.returning-bottom-btn-text {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
}

.returning-bottom-btn-default .returning-bottom-btn-text {
  color: var(--c-text-primary, #323233);
}

.returning-bottom-btn-primary .returning-bottom-btn-text {
  color: #ffffff;
}
</style>
