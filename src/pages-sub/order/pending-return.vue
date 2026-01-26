/**
 * 待归还详情页
 * 职责：展示待归还订单详情，支持归还操作
 * 使用者：订单列表页「去归还」按钮
 */
<template>
  <view class="pending-return-page">
    <!-- 自定义导航栏 -->
    <view class="order-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="order-navbar-inner">
        <view class="order-navbar-back" @click="handleBack">
          <text class="order-navbar-back-icon">‹</text>
        </view>
        <view class="order-navbar-title-wrapper">
          <image class="order-navbar-icon" src="/static/mine/order-pending-return.png" mode="aspectFit" />
          <text class="order-navbar-title">待归还</text>
        </view>
        <view class="order-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 剩余天数显示 -->
    <view v-if="remainDays !== null" class="order-return-remain-days">
      <text class="order-return-remain-days-text">
        还剩
        <text class="order-return-remain-days-number">{{ remainDays }}</text>
        天 归还
      </text>
    </view>

    <!-- 内容区域 -->
    <view class="order-content">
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

      <!-- 租期信息区 -->
      <view class="order-return-rental-card">
        <view class="order-return-rental-dates">
          <view class="order-return-rental-date-container">
            <view class="order-return-rental-date-item">
              <image class="order-return-rental-date-icon" src="/static/order/calendar-start.png" mode="aspectFit" />
              <view class="order-return-rental-date-content">
                <text class="order-return-rental-date-label">预计起租日</text>
                <text class="order-return-rental-date-value">{{ orderDetail.rentStartDate || '2026.02.08' }}</text>
              </view>
            </view>
          </view>
          <view class="order-return-rental-arrow-container">
            <image class="order-return-rental-arrow" src="/static/order/arrow-rental.png" mode="aspectFit" />
          </view>
          <view class="order-return-rental-date-container">
            <view class="order-return-rental-date-item">
              <image class="order-return-rental-date-icon" src="/static/order/calendar-return.png" mode="aspectFit" />
              <view class="order-return-rental-date-content">
                <text class="order-return-rental-date-label">预计归还日</text>
                <text class="order-return-rental-date-value">{{ orderDetail.rentEndDate || '2027.02.07' }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="order-return-rental-tip">
          <image class="order-return-rental-tip-icon" src="/static/order/icon-warning.png" mode="aspectFit" />
          <text class="order-return-rental-tip-text">快递运输期间不算租期，实际起租日为快递签收后的第二天</text>
        </view>
      </view>

      <!-- 费用明细区 -->
      <view class="order-return-fee-card">
        <view class="order-return-fee-item order-return-fee-item-first">
          <text class="order-return-fee-item-label order-return-fee-item-label-first">首期实付金额</text>
          <text class="order-return-fee-item-value order-return-fee-item-value-first">¥{{ orderDetail.firstPayment || '666.66' }}</text>
        </view>

        <view class="order-return-fee-item">
          <text class="order-return-fee-item-label">尾期租金</text>
          <text class="order-return-fee-item-value">¥{{ orderDetail.finalRent || '339.43' }}*{{ orderDetail.finalRentPeriods || 1 }}期</text>
        </view>

        <view class="order-return-fee-item">
          <text class="order-return-fee-item-label">剩余租金</text>
          <text class="order-return-fee-item-value">¥{{ orderDetail.remainingRent || '339.43' }}*{{ orderDetail.remainingRentPeriods || 10 }}期</text>
        </view>

        <view class="order-return-fee-item order-return-fee-item-clickable" @click="handleTotalRentClick">
          <text class="order-return-fee-item-label">总租金</text>
          <view class="order-return-fee-item-right">
            <text class="order-return-fee-item-value">¥{{ orderDetail.totalRent || '4024.15' }}</text>
            <text class="order-return-fee-item-arrow">›</text>
          </view>
        </view>

        <view class="order-return-fee-item">
          <view class="order-return-fee-item-left">
            <text class="order-return-fee-item-label">押金</text>
          </view>
          <view class="order-return-fee-item-right">
            <image class="order-return-fee-item-icon" src="/static/order/wechat-pay-score.png" mode="aspectFit" />
            <text class="order-return-fee-item-deposit-text">微信支付分550及以上免押</text>
            <text class="order-return-fee-item-deposit-original">¥{{ orderDetail.deposit || '6666.00' }}</text>
          </view>
        </view>
      </view>

      <!-- 优惠券区 -->
      <view class="order-return-coupon-card">
        <view class="order-return-coupon-item order-return-coupon-item-first">
          <text class="order-return-coupon-item-label order-return-coupon-item-label-first">优惠券</text>
          <text class="order-return-coupon-item-value order-return-coupon-item-value-first">− ¥{{ totalDiscount }}</text>
        </view>
        <view class="order-return-coupon-item">
          <text class="order-return-coupon-item-label">店铺优惠</text>
          <text class="order-return-coupon-item-value">− ¥{{ orderDetail.shopDiscount || '250.00' }}</text>
        </view>
        <view class="order-return-coupon-item">
          <text class="order-return-coupon-item-label">平台优惠</text>
          <text class="order-return-coupon-item-value">− ¥{{ orderDetail.platformDiscount || '200.00' }}</text>
        </view>
      </view>

      <!-- 订单信息区 -->
      <view class="order-return-info-card">
        <text class="order-return-info-title">订单信息</text>
        
        <view class="order-return-info-item">
          <text class="order-return-info-item-label">订单编号</text>
          <view class="order-return-info-item-right">
            <text class="order-return-info-item-value">{{ orderDetail.orderNumber || orderId || '777788889999' }}</text>
            <image class="order-return-info-item-copy" src="/static/order/icon-copy.png" mode="aspectFit" @click="handleCopyOrderNumber" />
          </view>
        </view>

        <view class="order-return-info-item">
          <text class="order-return-info-item-label">寄出/归还</text>
          <text class="order-return-info-item-value">{{ orderDetail.shipReturn || '寄出包邮/归还包邮' }}</text>
        </view>

        <view class="order-return-info-item">
          <text class="order-return-info-item-label">创建时间</text>
          <text class="order-return-info-item-value">{{ orderDetail.createTime || '2026-1-15 16:23:24' }}</text>
        </view>

        <view class="order-return-info-item">
          <text class="order-return-info-item-label">支付时间</text>
          <text class="order-return-info-item-value">{{ orderDetail.payTime || '2026-1-15 16:23:24' }}</text>
        </view>

        <view class="order-return-info-item">
          <text class="order-return-info-item-label">配送方式</text>
          <text class="order-return-info-item-value">{{ orderDetail.deliveryMethod || '顺丰快递' }}</text>
        </view>

        <view class="order-return-info-item order-return-info-item-clickable" @click="handleTransactionSnapshot">
          <text class="order-return-info-item-label">交易快照</text>
          <view class="order-return-info-item-right">
            <text class="order-return-info-item-value">发生交易争议时,可作为判断依据</text>
            <text class="order-return-info-item-arrow">›</text>
          </view>
        </view>
      </view>

      <!-- 到期购买价 -->
      <view class="order-return-purchase-card">
        <view class="order-return-purchase-header">
          <view class="order-return-purchase-label-wrapper">
            <text class="order-return-purchase-label">到期购买价</text>
            <view class="order-return-purchase-icon-wrapper" @click.stop="handlePurchasePriceClick">
              <image class="order-return-purchase-icon" src="/static/order/icon-question.png" mode="aspectFit" />
            </view>
          </view>
          <text class="order-return-purchase-value">¥{{ orderDetail.buyoutPrice || '3160.12' }}</text>
        </view>
        <text class="order-return-purchase-desc">注意：到期购买价是结合租用物二手市场价格趋势及市场表现综合而确定的，已付租金不能抵扣到期购买价。到期购买价与实付租金总和通常高于租用物官方或市场售价，建议结合自身经济状况与需求，理性决策。</text>
      </view>

      <!-- 备注 -->
      <view class="order-return-note-card">
        <view class="order-return-note-header" @click="handleNoteClick">
          <text class="order-return-note-label">备注</text>
          <view class="order-return-note-right">
            <text class="order-return-note-text">{{ orderDetail.remark || '暂无备注' }}</text>
            <text class="order-return-note-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部固定操作栏 -->
    <view class="order-return-bottom-bar">
      <view class="order-return-bottom-btn order-return-bottom-btn-default" @click="handleApplyAfterSale">
        <text class="order-return-bottom-btn-text">申请售后</text>
      </view>
      <view class="order-return-bottom-btn order-return-bottom-btn-default" @click="handleGoPurchase">
        <text class="order-return-bottom-btn-text">去购买</text>
      </view>
      <view class="order-return-bottom-btn order-return-bottom-btn-primary" @click="handleGoReturn">
        <text class="order-return-bottom-btn-text">去归还</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { useSmartBack } from '@/composables/useSmartBack'
import { useRemainDays } from '@/composables/useRemainDays'
import { onLoad } from '@dcloudio/uni-app'
import { navigateTo } from '@/utils/router'
import ShopProductCard from '@/components/business/ShopProductCard.vue'

const statusBarHeight = useStatusBarHeight()
const handleBack = useSmartBack({ fallbackUrl: '/pages-sub/order/index' })

const orderId = ref('')

// Mock 订单数据（后续从接口获取）
const orderDetail = ref({
  shopName: 'Apple产品影音数码专营店',
  productImage: '/static/icons/iPhoneIcon.png',
  productTitle: 'Apple/苹果 iPhone 17 Pro Max 256G',
  productSpecs: 'iPhone17 pro; 到期可归还/买断',
  productPrice: '666.66',
  productCount: 1,
  productTags: ['99新', 'iPhone'],
  isCreditFree: true,
  deposit: '6666.00',
  rentStartDate: '2026.02.08', // 预计起租日
  rentEndDate: '2027.02.07', // 预计归还日
  returnDate: null, // 归还日期
  planReturnDate: null, // 计划归还日期
  firstPayment: '666.66', // 首期实付金额
  finalRent: '339.43', // 尾期租金
  finalRentPeriods: 1, // 尾期租金期数
  remainingRent: '339.43', // 剩余租金
  remainingRentPeriods: 10, // 剩余租金期数
  totalRent: '4024.15', // 总租金
  shopDiscount: '250.00', // 店铺优惠
  platformDiscount: '200.00', // 平台优惠
  orderNumber: '777788889999', // 订单编号
  shipReturn: '寄出包邮/归还包邮', // 寄出/归还
  createTime: '2026-1-15 16:23:24', // 创建时间
  payTime: '2026-1-15 16:23:24', // 支付时间
  deliveryMethod: '顺丰快递', // 配送方式
  buyoutPrice: '3160.12', // 到期购买价
  remark: null // 备注
})

// 计算总优惠金额
const totalDiscount = computed(() => {
  const shop = parseFloat(orderDetail.value.shopDiscount || '0')
  const platform = parseFloat(orderDetail.value.platformDiscount || '0')
  const total = shop + platform
  return total.toFixed(2)
})

// 计算剩余天数：优先取 rentEndDate，其次 returnDate，最后 planReturnDate
const returnDate = computed(() => {
  return orderDetail.value.rentEndDate || 
         orderDetail.value.returnDate || 
         orderDetail.value.planReturnDate || 
         null
})

const remainDays = useRemainDays(returnDate)

// 点击店铺
const handleShopClick = () => {
  // TODO: 跳转到店铺详情页
}

// 点击商品
const handleProductClick = () => {
  // TODO: 跳转到商品详情页
}

// 点击总租金
const handleTotalRentClick = () => {
  // TODO: 跳转到租金明细页
}

// 复制订单号
const handleCopyOrderNumber = () => {
  const orderNumber = orderDetail.value.orderNumber || orderId.value || '777788889999'
  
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

// 点击备注
const handleNoteClick = () => {
  // TODO: 跳转到备注编辑页面或弹出输入框
}

// 跳转到到期购买价页面
const handlePurchasePriceClick = () => {
  navigateTo('/pages-sub/order/purchase-price')
}

// 申请售后
const handleApplyAfterSale = () => {
  // TODO: 跳转到售后页
}

// 去购买
const handleGoPurchase = () => {
  // TODO: 跳转到到期购买页/商品购买
}

// 去归还
const handleGoReturn = () => {
  // TODO: 跳转到归还流程页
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
.pending-return-page {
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

.order-return-remain-days {
  width: 100%;
  background-color: var(--c-bg-primary, #ffffff);
  padding: var(--sp-sm, 12px) var(--sp-md, 16px);
  text-align: center;
  flex-shrink: 0;
}

.order-return-remain-days-text {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-secondary, #999999);
  line-height: 1.5;
}

.order-return-remain-days-number {
  font-size: var(--fs-base, 14px);
  color: #ff6b35;
  font-weight: var(--fw-semibold, 600);
  margin: 0 2px;
}

.order-content {
  flex: 1;
  padding: var(--sp-md, 16px);
  padding-bottom: calc(var(--sp-md, 16px) + 60px + env(safe-area-inset-bottom, 0px));
}

.order-return-rental-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  padding-bottom: 0;
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
  overflow: hidden;
}

.order-return-rental-dates {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-md, 16px);
}

.order-return-rental-date-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-return-rental-arrow-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-return-rental-date-item {
  display: flex;
  align-items: center;
}

.order-return-rental-date-icon {
  width: 44px;
  height: 44px;
  margin-right: var(--sp-sm, 8px);
  flex-shrink: 0;
}

.order-return-rental-date-content {
  display: flex;
  flex-direction: column;
}

.order-return-rental-date-label {
  font-size: var(--fs-sm, 14px);
  color: var(--c-text-secondary, #969799);
  margin-bottom: var(--sp-xs, 4px);
}

.order-return-rental-date-value {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
}

.order-return-rental-arrow {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.order-return-rental-tip {
  display: flex;
  align-items: flex-start;
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  margin: 0 calc(-1 * var(--sp-md, 16px));
  background-color: #fff0eb;
  border-radius: 0;
  border-bottom-left-radius: var(--radius-md, 8px);
  border-bottom-right-radius: var(--radius-md, 8px);
}

.order-return-rental-tip-icon {
  width: 16px;
  height: 16px;
  margin-right: var(--sp-xs, 4px);
  flex-shrink: 0;
  margin-top: 2px;
}

.order-return-rental-tip-text {
  flex: 1;
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  line-height: 1.5;
}

.order-return-fee-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-return-fee-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.order-return-fee-item-clickable {
  cursor: pointer;
}

.order-return-fee-item-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.order-return-fee-item-icon {
  width: 16px;
  height: 16px;
  margin-right: var(--sp-xs, 4px);
  flex-shrink: 0;
}

.order-return-fee-item-label {
  font-size: 14px;
  color: var(--c-text-secondary, #969799);
}

.order-return-fee-item-label-first {
  font-size: var(--fs-sm, 16px);
  font-weight: var(--fw-bold, 700);
  color: #333333;
}

.order-return-fee-item-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.order-return-fee-item-value {
  font-size: 14px;
  color: var(--c-text-primary, #323233);
}

.order-return-fee-item-value-first {
  font-size: var(--fs-sm, 16px);
  font-weight: var(--fw-bold, 700);
  color: #333333;
}

.order-return-fee-item-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
  margin-left: var(--sp-xs, 4px);
}

.order-return-fee-item-deposit-text {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  margin-right: var(--sp-xs, 4px);
  white-space: nowrap;
}

.order-return-fee-item-deposit-original {
  font-size: var(--fs-sm, 14px);
  color: var(--c-text-secondary, #969799);
  text-decoration: line-through;
  white-space: nowrap;
}

.order-return-coupon-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-return-coupon-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.order-return-coupon-item-first {
  margin-bottom: var(--sp-sm, 8px);
}

.order-return-coupon-item-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
}

.order-return-coupon-item-label-first {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #333333);
}

.order-return-coupon-item-value {
  font-size: var(--fs-sm, 12px);
  color: var(--c-error, #ee0a24);
  font-weight: var(--fw-medium, 500);
}

.order-return-coupon-item-value-first {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-error, #ee0a24);
}

.order-return-info-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-return-info-title {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #323233);
  display: block;
  margin-bottom: var(--sp-md, 16px);
}

.order-return-info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.order-return-info-item-clickable {
  cursor: pointer;
}

.order-return-info-item-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  flex-shrink: 0;
}

.order-return-info-item-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
  flex: 1;
  justify-content: flex-end;
}

.order-return-info-item-value {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
  text-align: right;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-return-info-item-copy {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  cursor: pointer;
}

.order-return-info-item-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.order-return-purchase-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-return-purchase-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
}

.order-return-purchase-label-wrapper {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.order-return-purchase-label {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
}

.order-return-purchase-icon-wrapper {
  padding: 4px;
  margin-left: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  
  &:active {
    opacity: 0.6;
  }
}

.order-return-purchase-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.order-return-purchase-value {
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
}

.order-return-purchase-desc {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  line-height: 1.5;
  display: block;
}

.order-return-note-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-return-note-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.order-return-note-label {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
  flex-shrink: 0;
}

.order-return-note-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
  flex: 1;
  justify-content: flex-end;
}

.order-return-note-text {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  text-align: right;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-return-note-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.order-return-bottom-bar {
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

.order-return-bottom-btn {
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

.order-return-bottom-btn-default {
  border: 1px solid var(--c-border, #ebedf0);
  background-color: var(--c-bg-primary, #ffffff);
}

.order-return-bottom-btn-primary {
  background-color: #ff6b35;
  border: 1px solid #ff6b35;
}

.order-return-bottom-btn-text {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
}

.order-return-bottom-btn-default .order-return-bottom-btn-text {
  color: var(--c-text-primary, #323233);
}

.order-return-bottom-btn-primary .order-return-bottom-btn-text {
  color: #ffffff;
}
</style>
