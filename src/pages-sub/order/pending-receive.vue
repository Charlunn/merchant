/**
 * 待收货详情页
 * 职责：展示待收货订单详情，支持查看物流
 * 使用者：订单列表页「查看物流」按钮（待收货状态）
 */
<template>
  <view class="pending-receive-page">
    <!-- 自定义导航栏 -->
    <view class="order-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="order-navbar-inner">
        <view class="order-navbar-back" @click="handleBack">
          <text class="order-navbar-back-icon">‹</text>
        </view>
        <view class="order-navbar-title-wrapper">
          <image class="order-navbar-icon" src="/static/mine/order-pending-receipt.png" mode="aspectFit" />
          <text class="order-navbar-title">待收货</text>
        </view>
        <view class="order-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="order-content">
      <!-- 物流状态 + 地址信息（时间线卡片） -->
      <view class="order-receive-ship-card">
        <!-- step 1：物流状态（current） -->
        <view class="order-receive-ship-step order-receive-ship-step--current">
          <view class="order-receive-ship-step-left">
            <view class="order-receive-ship-dot"></view>
            <view class="order-receive-ship-line"></view>
          </view>
          <view class="order-receive-ship-step-right">
            <text class="order-receive-ship-title">运输中</text>
            <text class="order-receive-ship-desc">{{ logisticsInfo.desc || '您的订单由宜宾市翠屏区发出,正在前往四川省自贡市途中' }}</text>
          </view>
        </view>

        <!-- step 2：地址信息（done） -->
        <view class="order-receive-ship-step order-receive-ship-step--done">
          <view class="order-receive-ship-step-left">
            <view class="order-receive-ship-dot order-receive-ship-dot--light"></view>
          </view>
          <view class="order-receive-ship-step-right">
            <view class="order-receive-ship-addr-head">
              <text class="order-receive-ship-name">{{ orderAddress.name || '马云' }}</text>
              <text class="order-receive-ship-phone">{{ orderAddress.phone || '14725883699' }}</text>
            </view>
            <view class="order-receive-ship-addr-desc">
              <text class="order-receive-ship-addr-text">{{ orderAddressText || '上海市浦东新区花园石桥路28弄 (陆家嘴地铁站9B口步行160米) 1栋1单元1号' }}</text>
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
      
      <!-- 租期信息区 -->
      <view class="order-receive-rental-card">
        <view class="order-receive-rental-dates">
          <view class="order-receive-rental-date-container">
            <view class="order-receive-rental-date-item">
              <image class="order-receive-rental-date-icon" src="/static/order/calendar-start.png" mode="aspectFit" />
              <view class="order-receive-rental-date-content">
                <text class="order-receive-rental-date-label">预计起租日</text>
                <text class="order-receive-rental-date-value">{{ orderDetail.rentStartDate || '2026.02.08' }}</text>
              </view>
            </view>
          </view>
          <view class="order-receive-rental-arrow-container">
            <image class="order-receive-rental-arrow" src="/static/order/arrow-rental.png" mode="aspectFit" />
          </view>
          <view class="order-receive-rental-date-container">
            <view class="order-receive-rental-date-item">
              <image class="order-receive-rental-date-icon" src="/static/order/calendar-return.png" mode="aspectFit" />
              <view class="order-receive-rental-date-content">
                <text class="order-receive-rental-date-label">预计归还日</text>
                <text class="order-receive-rental-date-value">{{ orderDetail.rentEndDate || '2027.02.07' }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="order-receive-rental-tip">
          <image class="order-receive-rental-tip-icon" src="/static/order/icon-warning.png" mode="aspectFit" />
          <text class="order-receive-rental-tip-text">快递运输期间不算租期,实际起租日为快递签收后的第二天</text>
        </view>
      </view>
      
      <!-- 费用明细区 -->
      <view class="order-receive-fee-card">
        <view class="order-receive-fee-item order-receive-fee-item-first">
          <text class="order-receive-fee-item-label order-receive-fee-item-label-first">首期实付金额</text>
          <text class="order-receive-fee-item-value order-receive-fee-item-value-first">¥{{ orderDetail.firstPayment || '666.66' }}</text>
        </view>

        <view class="order-receive-fee-item">
          <text class="order-receive-fee-item-label">尾期租金</text>
          <text class="order-receive-fee-item-value">¥{{ orderDetail.finalRent || '339.43' }}*{{ orderDetail.finalRentPeriods || 1 }}期</text>
        </view>

        <view class="order-receive-fee-item">
          <text class="order-receive-fee-item-label">剩余租金</text>
          <text class="order-receive-fee-item-value">¥{{ orderDetail.remainingRent || '339.43' }}*{{ orderDetail.remainingRentPeriods || 10 }}期</text>
        </view>

        <view class="order-receive-fee-item order-receive-fee-item-clickable" @click="handleTotalRentClick">
          <text class="order-receive-fee-item-label">总租金</text>
          <view class="order-receive-fee-item-right">
            <text class="order-receive-fee-item-value">¥{{ orderDetail.totalRent || '4024.15' }}</text>
            <text class="order-receive-fee-item-arrow">›</text>
          </view>
        </view>

        <view class="order-receive-fee-item">
          <view class="order-receive-fee-item-left">
            <text class="order-receive-fee-item-label">押金</text>
          </view>
          <view class="order-receive-fee-item-right">
            <image class="order-receive-fee-item-icon" src="/static/order/wechat-pay-score.png" mode="aspectFit" />
            <text class="order-receive-fee-item-deposit-text">微信支付分550及以上免押</text>
            <text class="order-receive-fee-item-deposit-original">¥{{ orderDetail.deposit || '6666.00' }}</text>
          </view>
        </view>
      </view>
      
      <!-- 优惠券区 -->
      <view class="order-receive-coupon-card">
        <view class="order-receive-coupon-item order-receive-coupon-item-first">
          <text class="order-receive-coupon-item-label order-receive-coupon-item-label-first">优惠券</text>
          <text class="order-receive-coupon-item-value order-receive-coupon-item-value-first">− ¥{{ totalDiscount }}</text>
        </view>
        <view class="order-receive-coupon-item">
          <text class="order-receive-coupon-item-label">店铺优惠</text>
          <text class="order-receive-coupon-item-value">− ¥{{ orderDetail.shopDiscount || '200.00' }}</text>
        </view>
        <view class="order-receive-coupon-item">
          <text class="order-receive-coupon-item-label">平台优惠</text>
          <text class="order-receive-coupon-item-value">− ¥{{ orderDetail.platformDiscount || '200.00' }}</text>
        </view>
      </view>
      
      <!-- 订单信息区 -->
      <view class="order-receive-info-card">
        <text class="order-receive-info-title">订单信息</text>
        
        <view class="order-receive-info-item">
          <text class="order-receive-info-item-label">订单编号</text>
          <view class="order-receive-info-item-right">
            <text class="order-receive-info-item-value">{{ orderDetail.orderNumber || orderId || '777788889999' }}</text>
            <image class="order-receive-info-item-copy" src="/static/order/icon-copy.png" mode="aspectFit" @click="handleCopyOrderNumber" />
          </view>
        </view>

        <view class="order-receive-info-item">
          <text class="order-receive-info-item-label">寄出/归还</text>
          <text class="order-receive-info-item-value">{{ orderDetail.shipReturn || '寄出包邮/归还包邮' }}</text>
        </view>

        <view class="order-receive-info-item">
          <text class="order-receive-info-item-label">创建时间</text>
          <text class="order-receive-info-item-value">{{ orderDetail.createTime || '2026-1-15 16:23:24' }}</text>
        </view>

        <view class="order-receive-info-item">
          <text class="order-receive-info-item-label">支付时间</text>
          <text class="order-receive-info-item-value">{{ orderDetail.payTime || '2026-1-15 16:23:24' }}</text>
        </view>

        <view class="order-receive-info-item">
          <text class="order-receive-info-item-label">配送方式</text>
          <text class="order-receive-info-item-value">{{ orderDetail.deliveryMethod || '顺丰快递' }}</text>
        </view>

        <view class="order-receive-info-item order-receive-info-item-clickable" @click="handleTransactionSnapshot">
          <text class="order-receive-info-item-label">交易快照</text>
          <view class="order-receive-info-item-right">
            <text class="order-receive-info-item-value">发生交易争议时,可作为判断依据</text>
            <text class="order-receive-info-item-arrow">›</text>
          </view>
        </view>
      </view>
      
      <!-- 到期购买价 -->
      <view class="order-receive-purchase-card">
        <view class="order-receive-purchase-header">
          <view class="order-receive-purchase-label-wrapper">
            <text class="order-receive-purchase-label">到期购买价</text>
            <view class="order-receive-purchase-icon">②</view>
          </view>
          <text class="order-receive-purchase-value">¥{{ orderDetail.purchasePrice || '3160.12' }}</text>
        </view>
        <text class="order-receive-purchase-desc">注意：到期购买价是结合租用物二手市场价格趋势及市场表现综合而确定的，已付租金不能抵扣到期购买价。到期购买价与实付租金总和通常高于租用物官方或市场售价，建议结合自身经济状况与需求，理性决策。</text>
      </view>

      <!-- 备注 -->
      <view class="order-receive-note-card">
        <view class="order-receive-note-header" @click="handleNoteClick">
          <text class="order-receive-note-label">备注</text>
          <view class="order-receive-note-right">
            <text class="order-receive-note-text">{{ orderDetail.note || '暂无备注' }}</text>
            <text class="order-receive-note-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部固定操作栏 -->
    <view class="order-receive-bottom-bar">
      <view class="order-receive-bottom-btn order-receive-bottom-btn-default" @click="handleContactSeller">
        <text class="order-receive-bottom-btn-text">联系商家</text>
      </view>
      <view class="order-receive-bottom-btn order-receive-bottom-btn-default" @click="handleViewLogistics">
        <text class="order-receive-bottom-btn-text">查看物流</text>
      </view>
      <view class="order-receive-bottom-btn order-receive-bottom-btn-primary" @click="handleConfirmReceipt">
        <text class="order-receive-bottom-btn-text">确认收货</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { useSmartBack } from '@/composables/useSmartBack'
import { navigateTo } from '@/utils/router'
import { onLoad } from '@dcloudio/uni-app'
import ShopProductCard from '@/components/business/ShopProductCard.vue'

const statusBarHeight = useStatusBarHeight()
const handleBack = useSmartBack({ fallbackUrl: '/pages-sub/order/index' })

const orderId = ref('')

// TODO: 从接口获取物流信息
const logisticsInfo = ref({
  status: '运输中',
  desc: '您的订单由宜宾市翠屏区发出,正在前往四川省自贡市途中'
})

// TODO: 从订单详情中获取收货地址信息
const orderAddress = ref({
  name: '马云',
  phone: '14725883699',
  province: '上海市',
  city: '浦东新区',
  district: '',
  detail: '花园石桥路28弄 (陆家嘴地铁站9B口步行160米) 1栋1单元1号'
})

// 地址文本（兼容新旧格式）
const orderAddressText = computed(() => {
  const addr = orderAddress.value
  if (addr.province || addr.city || addr.district || addr.detail) {
    const region = [addr.province, addr.city, addr.district].filter(Boolean).join('')
    return region ? `${region}${addr.detail || ''}` : (addr.detail || '')
  }
  return addr.detail || ''
})

// TODO: 从接口获取订单详情
const orderDetail = ref({
  shopName: 'Apple产品影音数码专营店',
  shopId: '',
  productId: '',
  productTitle: 'Apple/苹果 iPhone 17 Pro Max 256G',
  productImage: '/static/icons/iPhoneIcon.png',
  productSpecs: 'iPhone17 pro; 到期可归还/买断',
  productTags: ['99新', 'iPhone'],
  isCreditFree: true,
  deposit: '6666',
  productPrice: '666.66',
  productCount: 1,
  rentStartDate: '2026.02.08',
  rentEndDate: '2027.02.07',
  firstPayment: '666.66',
  finalRent: '339.43',
  finalRentPeriods: 1,
  remainingRent: '339.43',
  remainingRentPeriods: 10,
  totalRent: '4024.15',
  shopDiscount: '200.00',
  platformDiscount: '200.00',
  orderNumber: '777788889999',
  shipReturn: '寄出包邮/归还包邮',
  createTime: '2026-1-15 16:23:24',
  payTime: '2026-1-15 16:23:24',
  deliveryMethod: '顺丰快递',
  purchasePrice: '3160.12',
  note: ''
})

// 计算总优惠金额
const totalDiscount = computed(() => {
  const shop = parseFloat(orderDetail.value.shopDiscount || '0')
  const platform = parseFloat(orderDetail.value.platformDiscount || '0')
  const total = shop + platform
  return total.toFixed(2)
})

// 点击店铺
const handleShopClick = () => {
  const shopId = orderDetail.value.shopId || '1'
  navigateTo(`/pages-sub/shop/index?id=${shopId}`)
}

// 点击商品
const handleProductClick = () => {
  if (orderDetail.value.productId) {
    navigateTo(`/pages-sub/product/detail?id=${orderDetail.value.productId}`)
  }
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
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(orderNumber).then(() => {
      uni.showToast({
        title: '已复制',
        icon: 'success'
      })
    }).catch(() => {
      uni.setClipboardData({
        data: orderNumber,
        success: () => {
          uni.showToast({
            title: '已复制',
            icon: 'success'
          })
        }
      })
    })
  } else {
    uni.setClipboardData({
      data: orderNumber,
      success: () => {
        uni.showToast({
          title: '已复制',
          icon: 'success'
        })
      }
    })
  }
  // #endif
}

// 交易快照
const handleTransactionSnapshot = () => {
  // TODO: 跳转到交易快照页面
}

// 备注
const handleNoteClick = () => {
  // TODO: 跳转到备注编辑页面或弹出输入框
}

// 联系商家
const handleContactSeller = () => {
  // TODO: 跳转到商家聊天页面
  navigateTo('/pages-sub/chat/index')
}

// 查看物流
const handleViewLogistics = () => {
  // TODO: 跳转到物流详情页面或显示物流信息
}

// 确认收货
const handleConfirmReceipt = () => {
  uni.showModal({
    title: '提示',
    content: '确认已收到商品吗？',
    confirmColor: '#ff6b35',
    cancelColor: '#999999',
    success: (res) => {
      if (res.confirm) {
        // TODO: 调用确认收货接口
        uni.showToast({
          title: '确认收货成功',
          icon: 'success'
        })
        setTimeout(() => {
          handleBack()
        }, 1500)
      }
    }
  })
}

onLoad((options) => {
  if (options.orderId) {
    orderId.value = options.orderId
  }
})
</script>

<style lang="scss" scoped>
.pending-receive-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f7f8fa);
  display: flex;
  flex-direction: column;
}

.order-navbar {
  width: 100%;
  background-color: var(--c-bg-primary, #ffffff);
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
  cursor: pointer;
  position: relative;
  z-index: 1;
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

.order-card-placeholder {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  min-height: 60px;
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-receive-ship-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-lg, 20rpx);
  padding: var(--sp-lg, 28rpx) var(--sp-md, 24rpx);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.06);
}

.order-receive-ship-step {
  display: flex;
  gap: var(--sp-md, 18rpx);
}

.order-receive-ship-step + .order-receive-ship-step {
  margin-top: var(--sp-lg, 24rpx);
}

.order-receive-ship-step-left {
  width: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  justify-content: flex-start;
}

.order-receive-ship-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 999rpx;
  background-color: #ff6b35;
  flex-shrink: 0;
  margin-top: 18rpx;
}

.order-receive-ship-dot--light {
  background-color: rgba(255, 107, 53, 0.35);
}

.order-receive-ship-line {
  width: 2rpx;
  flex: 1;
  margin-top: 12rpx;
  background-color: rgba(255, 107, 53, 0.25);
  min-height: 40rpx;
}

.order-receive-ship-step-right {
  flex: 1;
  min-width: 0;
}

.order-receive-ship-step--current .order-receive-ship-title {
  color: var(--c-text-primary, #222222);
  font-weight: var(--fw-semibold, 600);
  font-size: var(--fs-lg, 32rpx);
  display: block;
  margin-bottom: var(--sp-xs, 4px);
}

.order-receive-ship-step--current .order-receive-ship-desc {
  color: #8a8a8a;
  font-size: var(--fs-sm, 26rpx);
  line-height: 36rpx;
  display: block;
}

.order-receive-ship-step--done .order-receive-ship-addr-head {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-xs, 4px);
}

.order-receive-ship-step--done .order-receive-ship-name,
.order-receive-ship-step--done .order-receive-ship-phone {
  color: #333333;
  font-weight: var(--fw-semibold, 600);
  font-size: var(--fs-lg, 32rpx);
}

.order-receive-ship-step--done .order-receive-ship-name {
  margin-right: var(--sp-sm, 8px);
}

.order-receive-ship-step--done .order-receive-ship-addr-desc {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

.order-receive-ship-step--done .order-receive-ship-addr-text {
  color: #9b9b9b;
  font-size: var(--fs-sm, 26rpx);
  line-height: 36rpx;
}

.order-receive-shop-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-receive-shop-header {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-md, 16px);
  padding-bottom: var(--sp-md, 16px);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
  cursor: pointer;
}

.order-receive-shop-name-wrapper {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.order-receive-shop-name {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
}

.order-receive-shop-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.order-receive-product-row {
  display: flex;
  align-items: flex-start;
  cursor: pointer;
}

.order-receive-product-image {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-sm, 4px);
  background-color: var(--c-bg-secondary, #f7f8fa);
  margin-right: var(--sp-md, 16px);
  flex-shrink: 0;
}

.order-receive-product-content {
  flex: 1;
  min-width: 0;
  margin-right: var(--sp-sm, 8px);
}

.order-receive-product-title-wrapper {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: var(--sp-xs, 4px);
}

.order-receive-product-title {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
  line-height: 1.4;
}

.order-receive-product-specs {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  margin-bottom: var(--sp-xs, 4px);
  display: block;
}

.order-receive-product-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-xs, 4px);
  margin-top: 2px;
}

.order-receive-product-tag {
  padding: 2px 6px;
  border-radius: var(--radius-sm, 4px);
  background-color: #fff0eb;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.order-receive-product-tag-text {
  font-size: 10px;
  color: #ff6b35;
  line-height: 1.2;
}

.order-receive-product-deposit-row {
  display: flex;
  align-items: center;
  margin-top: 2px;
}

.order-receive-product-credit-tag {
  background: linear-gradient(90deg, #ff8f1f 0%, #ff6b35 100%);
  border-radius: 4px;
  padding: 1px 4px;
  margin-right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-receive-product-credit-text {
  font-size: 10px;
  color: #fff;
  line-height: 1.2;
}

.order-receive-product-deposit-text {
  font-size: 12px;
  color: #969799;
}

.order-receive-product-price-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
}

.order-receive-product-price-row {
  display: flex;
  align-items: baseline;
  margin-bottom: var(--sp-xs, 4px);
}

.order-receive-product-price-symbol {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
}

.order-receive-product-price-num {
  font-size: var(--fs-md, 16px);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #323233);
}

.order-receive-product-count {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
}

.order-receive-rental-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  padding-bottom: 0;
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
  overflow: hidden;
}

.order-receive-rental-dates {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-md, 16px);
}

.order-receive-rental-date-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-receive-rental-arrow-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-receive-rental-date-item {
  display: flex;
  align-items: center;
}

.order-receive-rental-date-icon {
  width: 44px;
  height: 44px;
  margin-right: var(--sp-sm, 8px);
  flex-shrink: 0;
}

.order-receive-rental-date-content {
  display: flex;
  flex-direction: column;
}

.order-receive-rental-date-label {
  font-size: var(--fs-sm, 14px);
  color: var(--c-text-secondary, #969799);
  margin-bottom: var(--sp-xs, 4px);
}

.order-receive-rental-date-value {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
}

.order-receive-rental-arrow {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.order-receive-rental-tip {
  display: flex;
  align-items: flex-start;
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  margin: 0 calc(-1 * var(--sp-md, 16px));
  background-color: #fff0eb;
  border-radius: 0;
  border-bottom-left-radius: var(--radius-md, 8px);
  border-bottom-right-radius: var(--radius-md, 8px);
}

.order-receive-rental-tip-icon {
  width: 16px;
  height: 16px;
  margin-right: var(--sp-xs, 4px);
  flex-shrink: 0;
  margin-top: 2px;
}

.order-receive-rental-tip-text {
  flex: 1;
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  line-height: 1.5;
}

.order-receive-fee-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-receive-fee-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.order-receive-fee-item-clickable {
  cursor: pointer;
}

.order-receive-fee-item-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.order-receive-fee-item-icon {
  width: 16px;
  height: 16px;
  margin-right: var(--sp-xs, 4px);
  flex-shrink: 0;
}

.order-receive-fee-item-label {
  font-size: 14px;
  color: var(--c-text-secondary, #969799);
}

.order-receive-fee-item-label-first {
  font-size: var(--fs-sm, 16px);
  font-weight: var(--fw-bold, 700);
  color: #333333;
}

.order-receive-fee-item-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.order-receive-fee-item-value {
  font-size: 14px;
  color: var(--c-text-primary, #323233);
}

.order-receive-fee-item-value-first {
  font-size: var(--fs-sm, 16px);
  font-weight: var(--fw-bold, 700);
  color: #333333;
}

.order-receive-fee-item-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
  margin-left: var(--sp-xs, 4px);
}

.order-receive-fee-item-deposit-text {
  font-size: var(--fs-sm, 16px);
  color: #333333;
  margin-right: var(--sp-xs, 4px);
}

.order-receive-fee-item-deposit-original {
  font-size: var(--fs-sm, 16px);
  color: #333333;
  text-decoration: line-through;
}

.order-receive-coupon-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-receive-coupon-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.order-receive-coupon-item-first {
  margin-bottom: var(--sp-sm, 8px);
}

.order-receive-coupon-item-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
}

.order-receive-coupon-item-label-first {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #333333);
}

.order-receive-coupon-item-value {
  font-size: var(--fs-sm, 12px);
  color: var(--c-error, #ee0a24);
  font-weight: var(--fw-medium, 500);
}

.order-receive-coupon-item-value-first {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-error, #ee0a24);
}

.order-receive-info-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-receive-info-title {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #323233);
  display: block;
  margin-bottom: var(--sp-md, 16px);
}

.order-receive-info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.order-receive-info-item-clickable {
  cursor: pointer;
}

.order-receive-info-item-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  flex-shrink: 0;
}

.order-receive-info-item-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
  flex: 1;
  justify-content: flex-end;
}

.order-receive-info-item-value {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
  text-align: right;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-receive-info-item-copy {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  cursor: pointer;
}

.order-receive-info-item-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.order-receive-purchase-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-receive-purchase-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
}

.order-receive-purchase-label-wrapper {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.order-receive-purchase-label {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
}

.order-receive-purchase-icon {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: var(--c-text-tertiary, #c8c9cc);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: var(--c-bg-primary, #ffffff);
  flex-shrink: 0;
}

.order-receive-purchase-value {
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
}

.order-receive-purchase-desc {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  line-height: 1.5;
  display: block;
}

.order-receive-note-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.order-receive-note-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.order-receive-note-label {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
  flex-shrink: 0;
}

.order-receive-note-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
  flex: 1;
  justify-content: flex-end;
}

.order-receive-note-text {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  text-align: right;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-receive-note-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.order-receive-bottom-bar {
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

.order-receive-bottom-btn {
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

.order-receive-bottom-btn-default {
  border: 1px solid var(--c-border, #ebedf0);
  background-color: var(--c-bg-primary, #ffffff);
}

.order-receive-bottom-btn-primary {
  background-color: #ff6b35;
  border: 1px solid #ff6b35;
}

.order-receive-bottom-btn-text {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
}

.order-receive-bottom-btn-default .order-receive-bottom-btn-text {
  color: var(--c-text-primary, #323233);
}

.order-receive-bottom-btn-primary .order-receive-bottom-btn-text {
  color: #ffffff;
}
</style>
