/**
 * 待归还详情页
 * 职责：展示待归还订单详情，支持商家跟进归还
 * 使用者：商家订单列表页
 */
<template>
  <view class="pending-return-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="待归还" :withSpacer="true">
      <template #left>
        <image 
          class="order-nav-icon" 
          src="/static/mine/order-pending-return.png" 
          mode="aspectFit"
        />
      </template>
    </OverlayNavBar>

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
      <view class="order-return-bottom-btn order-return-bottom-btn-default" @click="handleContactCustomer">
        <text class="order-return-bottom-btn-text">联系客户</text>
      </view>
      <view class="order-return-bottom-btn order-return-bottom-btn-default" @click="handleRemindReturn">
        <text class="order-return-bottom-btn-text">归还提醒</text>
      </view>
      <view class="order-return-bottom-btn order-return-bottom-btn-primary" @click="handleViewReturnGuide">
        <text class="order-return-bottom-btn-text">查看归还指引</text>
      </view>
    </view>
  </view>

  <!-- 售后类型选择弹窗 -->
  <view v-if="showAfterSaleModal" class="after-sale-modal-overlay" @click="handleCloseAfterSaleModal">
    <view class="after-sale-modal-content" @click.stop>
      <view class="after-sale-modal-header">
        <text class="after-sale-modal-title">选择售后类型</text>
        <text class="after-sale-modal-close" @click="handleCloseAfterSaleModal">×</text>
      </view>
      <view class="after-sale-modal-body">
        <view class="after-sale-modal-tabs-container">
          <text class="after-sale-modal-label">请选择售后类型</text>
          <view class="after-sale-modal-tabs">
            <view 
              class="after-sale-modal-tab" 
              :class="{ 'after-sale-modal-tab-active': selectedAfterSaleType === 'return' }"
              @click="selectedAfterSaleType = 'return'"
            >
              退货/退租
            </view>
            <view 
              class="after-sale-modal-tab" 
              :class="{ 'after-sale-modal-tab-active': selectedAfterSaleType === 'exchange' }"
              @click="selectedAfterSaleType = 'exchange'"
            >
              换货
            </view>
            <view 
              class="after-sale-modal-tab" 
              :class="{ 'after-sale-modal-tab-active': selectedAfterSaleType === 'resend' }"
              @click="selectedAfterSaleType = 'resend'"
            >
              补寄
            </view>
          </view>
        </view>

        <!-- 订单信息盒子 -->
        <view class="after-sale-order-card">
          <view class="after-sale-order-shop">
            <text class="after-sale-order-shop-name">{{ orderDetail.shopName }}</text>
            <text class="after-sale-order-shop-arrow">›</text>
          </view>
          <view class="after-sale-order-product">
            <!-- 黄色盒子 - 商品图片 -->
            <view class="after-sale-order-product-image-container">
              <image class="after-sale-order-product-image" :src="orderDetail.productImage" mode="aspectFit" />
            </view>
            
            <!-- 红色盒子 - 商品信息 -->
            <view class="after-sale-order-product-info">
              <text class="after-sale-order-product-title">{{ orderDetail.productTitle }}</text>
              <text class="after-sale-order-product-specs">{{ orderDetail.productSpecs }}</text>
              <view class="after-sale-order-product-tags">
                <text v-for="(tag, index) in orderDetail.productTags" :key="index" class="after-sale-order-product-tag">{{ tag }}</text>
              </view>
              <view class="after-sale-order-product-price-container">
                <text v-if="orderDetail.isCreditFree" class="after-sale-order-product-tag after-sale-order-product-tag-credit">信用免押</text>
                <text class="after-sale-order-product-deposit">¥{{ orderDetail.deposit }}</text>
              </view>
            </view>
            
            <!-- 蓝色盒子 - 数量 -->
            <view class="after-sale-order-product-qty-container">
              <text class="after-sale-order-product-price">{{ orderDetail.productPrice }}</text>
              <text class="after-sale-order-product-qty">×{{ orderDetail.productCount }}</text>
            </view>
          </view>
        </view>
      </view>
      <view class="after-sale-modal-footer">
        <view class="after-sale-modal-next-btn" @click="handleAfterSaleNext">
          下一步
        </view>
      </view>
    </view>
  </view>

  <!-- 退款原因选择弹窗 -->
  <view v-if="showRefundReasonModal" class="after-sale-modal-overlay" @click="handleCloseRefundReasonModal">
    <view class="after-sale-modal-content" @click.stop>
      <view class="after-sale-modal-header">
        <text class="after-sale-modal-title">选择退款原因</text>
        <text class="after-sale-modal-close" @click="handleCloseRefundReasonModal">×</text>
      </view>
      <view class="after-sale-modal-body">
        <!-- 退款类型选项卡 -->
        <view class="refund-type-tabs">
          <view 
            class="refund-type-tab" 
            :class="{ 'refund-type-tab-active': selectedRefundType === 'returnRefund' }"
            @click="selectedRefundType = 'returnRefund'"
          >
            退货退款
          </view>
          <view 
            class="refund-type-tab" 
            :class="{ 'refund-type-tab-active': selectedRefundType === 'refund' }"
            @click="selectedRefundType = 'refund'"
          >
            退款
          </view>
        </view>

        <!-- 退款原因列表 -->
        <view class="refund-reason-list">
          <view 
            v-for="reason in refundReasons" 
            :key="reason"
            class="refund-reason-item"
            @click="selectedRefundReason = reason"
          >
            <text class="refund-reason-text">{{ reason }}</text>
            <view class="refund-reason-radio" :class="{ 'refund-reason-radio-active': selectedRefundReason === reason }">
              <view v-if="selectedRefundReason === reason" class="refund-reason-radio-dot"></view>
            </view>
          </view>
        </view>
      </view>
      <view class="after-sale-modal-footer">
        <view class="after-sale-modal-next-btn" @click="handleRefundReasonNext">
          下一步
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useRemainDays } from '@/composables/useRemainDays'
import { onLoad } from '@dcloudio/uni-app'
import { navigateTo } from '@/utils/router'
import ShopProductCard from '@/components/business/ShopProductCard.vue'

// 页面状态
const orderId = ref('')

// 售后弹窗状态
const showAfterSaleModal = ref(false)
const selectedAfterSaleType = ref('return') // 默认选择退货/退租

// 退款原因弹窗状态
const showRefundReasonModal = ref(false)
const selectedRefundType = ref('returnRefund') // 默认选择退货退款
const selectedRefundReason = ref('买贵了/少用优惠') // 默认选择第一个原因

// 数据加载/转换
// 退款原因列表
const refundReasons = [
  '买贵了/少用优惠',
  '不想租了',
  '协商一致退款',
  '质量问题',
  '缺少配件',
  '假冒品牌',
  '商品破损',
  '卖家发错货',
  '发票问题'
]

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
  deposit: '商品押金￥6666',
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

// 事件处理
// 点击店铺
const handleShopClick = () => {
  uni.showToast({ title: '待接入店铺详情', icon: 'none' })
}

// 点击商品
const handleProductClick = () => {
  uni.showToast({ title: '待接入商品详情', icon: 'none' })
}

// 点击总租金
const handleTotalRentClick = () => {
  uni.showToast({ title: '待接入租金明细', icon: 'none' })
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
  uni.showToast({ title: '待接入交易快照', icon: 'none' })
}

// 点击备注
const handleNoteClick = () => {
  uni.showToast({ title: '待接入备注编辑', icon: 'none' })
}

// 跳转到到期购买价页面
const handlePurchasePriceClick = () => {
  navigateTo('/pages-sub/trade/order/purchase-price')
}

// 联系客户
const handleContactCustomer = () => {
  navigateTo('/pages-sub/user/chat/index', { orderId: orderId.value })
}

// 关闭售后弹窗
const handleCloseAfterSaleModal = () => {
  showAfterSaleModal.value = false
}

// 售后下一步
const handleAfterSaleNext = () => {
  // 根据选择的售后类型跳转到不同的售后页面
  console.log('选择的售后类型:', selectedAfterSaleType.value)
  showAfterSaleModal.value = false
  
  // 如果选择的是退货/退租，打开退款原因弹窗
  if (selectedAfterSaleType.value === 'return') {
    showRefundReasonModal.value = true
  } else {
    uni.showToast({ title: '待接入售后详情', icon: 'none' })
  }
}

// 关闭退款原因弹窗
const handleCloseRefundReasonModal = () => {
  showRefundReasonModal.value = false
}

// 退款原因下一步
const handleRefundReasonNext = () => {
  // 处理退款原因选择
  console.log('选择的退款类型:', selectedRefundType.value)
  console.log('选择的退款原因:', selectedRefundReason.value)
  showRefundReasonModal.value = false
  
  uni.showToast({ title: '退款申请已记录', icon: 'none' })
}

// 归还提醒
const handleRemindReturn = () => {
  uni.showToast({
    title: '已提醒客户处理归还',
    icon: 'none'
  })
}

// 查看归还指引
const handleViewReturnGuide = () => {
  uni.showToast({
    title: '待接入归还指引能力',
    icon: 'none'
  })
}

// 生命周期
onLoad((options) => {
  if (options.orderId) {
    orderId.value = options.orderId
  }
})
</script>

<style lang="scss" scoped>
.order-nav-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pending-return-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f7f8fa);
  display: flex;
  flex-direction: column;
}

// 导航栏已由 OverlayNavBar 组件提供，此处样式已移除

.order-return-remain-days {
  width: 100%;
  background-color: var(--c-bg-primary, #f9f9f9);
  padding: var(--sp-sm, 12px) var(--sp-md, 16px);
  text-align: center;
  flex-shrink: 0;
}

.order-return-remain-days-text {
  font-size: var(--fs-base, 18px);
  color: var(--c-text-secondary, #333);
  line-height: 1.5;
}

.order-return-remain-days-number {
  font-size: var(--fs-base, 22px);
  color: #ff6b19;
  font-weight: var(--fw-semibold, 700);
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
  background-color: #1F82EC;
  border: 1px solid #1F82EC;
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

/* 售后类型选择弹窗样式 */
.after-sale-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}
.after-sale-modal-tabs-container{
  background-color: #f9f9f9;
  padding: 16rpx;
  border-radius: 8px;
}

.after-sale-modal-content {
  background-color: #ffffff;
  border-radius: 16px 16px 0 0;
  width: 100%;
  max-height: 60vh;
  box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  animation: modalSlideUp 0.3s ease-out;
}

@keyframes modalSlideUp {
  from {
    opacity: 0;
    transform: translateY(100%);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.after-sale-modal-header {
  padding: 20px;
  padding-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #f0f0f0;
}

.after-sale-modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #333333;
}

.after-sale-modal-close {
  font-size: 24px;
  color: #999999;
  cursor: pointer;
  padding: 4px;
  line-height: 1;
  
  &:active {
    opacity: 0.7;
  }
}

.after-sale-modal-body {
  padding: 10px;
}

.after-sale-modal-label {
  display: block;
  font-size: 14px;
  color: #666666;
  margin-bottom: 16px;
}

.after-sale-modal-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 12rpx;
}

.after-sale-modal-tab {
  flex: 1;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
  color: #666666;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:active {
    opacity: 0.7;
  }
}

.after-sale-modal-tab-active {
  border-color: #1F82EC;
  color: #1F82EC;
  background-color: rgba(255, 107, 53, 0.05);
}

.after-sale-modal-footer {
  padding: 0 20px 20px;
}

.after-sale-modal-next-btn {
  width: 100%;
  height: 48px;
  background-color: #1F82EC;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 500;
  color: #ffffff;
  cursor: pointer;
  transition: opacity 0.2s ease;
  
  &:active {
    opacity: 0.8;
  }
}

/* 订单信息盒子样式 */
.after-sale-order-card {
  margin-top: 20px;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.after-sale-order-shop {
  display: flex;
  align-items: center;
  justify-content: start;
  margin-bottom: 12px;
}

.after-sale-order-shop-name {
  width: 370rpx;
  height: 31rpx;
  font-family: PingFang SC;
  white-space: nowrap; /* 强制文本不换行 */
  font-weight: bold;
  font-size: 30rpx;
  color: #333333;
}

.after-sale-order-shop-arrow {
  font-size: 16px;
  color: #999999;
}

.after-sale-order-product {
  display: flex;
  gap: 12px;
  width: 100%;
}

/* 黄色盒子 - 商品图片 */
.after-sale-order-product-image-container {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.after-sale-order-product-image {
  width: 72px;
  height: 72px;
  border-radius: 2px;
}

/* 红色盒子 - 商品信息 */
.after-sale-order-product-info {
  flex: 1;
  width: 300rpx;
  border-radius: 4px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.after-sale-order-product-title {
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis; 
  font-family: PingFang SC;
  font-weight: 500;
  font-size: 28rpx;
  color: #333333;
}

.after-sale-order-product-specs {
  font-size: 12px;
  color: #999999;
  line-height: 1.3;
}

.after-sale-order-product-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.after-sale-order-product-tag {
  font-family: PingFang SC;
  font-weight: 500;
  font-size: 20rpx;
  color: #FB6E19;
  background-color: rgba(255, 107, 53, 0.1);
  padding: 3rpx 12rpx;
  border-radius: 20rpx;
}

.after-sale-order-product-tag-credit {
  width: 100rpx;
  height: 30rpx;
  background: #FB6E19;
  border-radius: 10rpx;
  font-family: PingFang SC;
  font-weight: 500;
  font-size: 20rpx;
  color: #FFFFFF;
}
.after-sale-order-product-deposit {
  margin: 0 12rpx;
  font-family: PingFang SC;
  font-weight: 500;
  font-size: 24rpx;
  color: #999999;
}

/* 蓝色盒子 - 数量 */
.after-sale-order-product-qty-container {
  width: 48px;
  height: 80px;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}
.after-sale-order-product-price{
  font-family: PingFang SC;
  font-weight: 800;
  font-size: 25rpx;
  color: #333333;
}

.after-sale-order-product-qty {
  text-align: right; 
  font-family: PingFang SC;
  font-weight: 500;
  font-size: 24rpx;
  color: #999999;
}

/* 退款原因选择弹窗样式 */
.refund-type-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  background-color: #f9f9f9;
  padding: 18px;
  border-radius: 8px;
}

.refund-type-tab {
  flex: 0.3;
  padding: 10px;
  border-radius: 12px;
  text-align: center;
  font-size: 14px;
  color: #666666;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #e0e0e0;
  
  &:active {
    opacity: 0.7;
  }
}

.refund-type-tab-active {
  color: #1F82EC;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #1F82EC;
}

.refund-reason-list {
  margin-top: 12px;
  background: #F9F9F9;
  border-radius: 20rpx;
  padding: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.refund-reason-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 0;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    background-color: #f9f9f9;
  }
}

.refund-reason-text {
  font-family: PingFang SC;
  font-weight: 500;
  font-size: 26rpx;
  color: #333333;
}

.refund-reason-radio {
  width: 20px;
  height: 20px;
  border: 1px solid #d9d9d9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.refund-reason-radio-active {
  border-color: #1F82EC;
  background-color: rgba(255, 107, 53, 0.1);
}

.refund-reason-radio-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #1F82EC;
}
</style>
