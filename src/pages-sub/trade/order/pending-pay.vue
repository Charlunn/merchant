/**
 * 待付款详情页
 * 职责：展示待付款订单详情，支持支付操作
 * 使用者：订单列表页「去支付」按钮
 */
<template>
  <view class="pending-pay-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="待付款" :withSpacer="true">
      <template #left>
        <image 
          class="order-nav-icon" 
          src="/static/mine/order-pending-payment.png" 
          mode="aspectFit"
        />
      </template>
    </OverlayNavBar>

    <!-- 倒计时区域 -->
    <view v-if="countdown.isVisible" class="order-pay-detail-countdown">
      <text class="order-pay-detail-countdown-text">
        还剩
        <text class="order-pay-detail-countdown-time">{{ countdown.remainTime }}</text>
        订单自动取消
      </text>
    </view>

    <!-- 内容区域 -->
    <view class="order-content">
      <!-- 地址信息卡片 / 选择地址栏 -->
      <view v-if="hasAddress" class="order-pay-detail-address-card">
        <image class="order-pay-detail-address-icon" src="/static/order/icon-location.png" mode="aspectFit" />
        <view class="order-pay-detail-address-content">
          <view class="order-pay-detail-address-header">
            <text class="order-pay-detail-address-name">{{ orderAddress.name }}</text>
            <text class="order-pay-detail-address-phone">{{ orderAddress.phone }}</text>
          </view>
          <view class="order-pay-detail-address-detail">
            <text class="order-pay-detail-address-text">{{ orderAddressText }}</text>
          </view>
        </view>
        <view class="order-pay-detail-address-edit" @click="handleEditAddress">
          <text class="order-pay-detail-address-edit-text">修改</text>
        </view>
      </view>
      
      <!-- 无地址时显示选择地址栏 -->
      <view v-else class="order-pay-detail-address-select" @click="handleSelectAddress">
        <image class="order-pay-detail-address-select-icon" src="/static/order/icon-location.png" mode="aspectFit" />
        <text class="order-pay-detail-address-select-text">请选择收货地址</text>
        <text class="order-pay-detail-address-select-arrow">›</text>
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
      <view class="order-pay-detail-rental-card">
        <view class="order-pay-detail-rental-dates">
          <view class="order-pay-detail-rental-date-container">
            <view class="order-pay-detail-rental-date-item">
              <image class="order-pay-detail-rental-date-icon" src="/static/order/calendar-start.png" mode="aspectFit" />
              <view class="order-pay-detail-rental-date-content">
                <text class="order-pay-detail-rental-date-label">预计起租日</text>
                <text class="order-pay-detail-rental-date-value">{{ orderDetail.rentStartDate || '2026.02.08' }}</text>
              </view>
            </view>
          </view>
          <view class="order-pay-detail-rental-arrow-container">
            <image class="order-pay-detail-rental-arrow" src="/static/order/arrow-rental.png" mode="aspectFit" />
          </view>
          <view class="order-pay-detail-rental-date-container">
            <view class="order-pay-detail-rental-date-item">
              <image class="order-pay-detail-rental-date-icon" src="/static/order/calendar-return.png" mode="aspectFit" />
              <view class="order-pay-detail-rental-date-content">
                <text class="order-pay-detail-rental-date-label">预计归还日</text>
                <text class="order-pay-detail-rental-date-value">{{ orderDetail.rentEndDate || '2027.02.07' }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="order-pay-detail-rental-tip">
          <image class="order-pay-detail-rental-tip-icon" src="/static/order/icon-warning.png" mode="aspectFit" />
          <text class="order-pay-detail-rental-tip-text">快递运输期间不算租期,实际起租日为快递签收后的第二天</text>
        </view>
      </view>

      <!-- 费用明细区 -->
      <view class="order-pay-detail-fee-card">
        <view class="order-pay-detail-fee-item order-pay-detail-fee-item-first">
          <text class="order-pay-detail-fee-item-label order-pay-detail-fee-item-label-first">首期实付金额</text>
          <text class="order-pay-detail-fee-item-value order-pay-detail-fee-item-value-first">¥{{ orderDetail.firstPayment || '666.66' }}</text>
        </view>

        <view class="order-pay-detail-fee-item">
          <text class="order-pay-detail-fee-item-label">尾期租金</text>
          <text class="order-pay-detail-fee-item-value">¥{{ orderDetail.finalRent || '339.43' }}*{{ orderDetail.finalRentPeriods || 1 }}期</text>
        </view>

        <view class="order-pay-detail-fee-item">
          <text class="order-pay-detail-fee-item-label">剩余租金</text>
          <text class="order-pay-detail-fee-item-value">¥{{ orderDetail.remainingRent || '339.43' }}*{{ orderDetail.remainingRentPeriods || 10 }}期</text>
        </view>

        <view class="order-pay-detail-fee-item order-pay-detail-fee-item-clickable" @click="handleTotalRentClick">
          <text class="order-pay-detail-fee-item-label">总租金</text>
          <view class="order-pay-detail-fee-item-right">
            <text class="order-pay-detail-fee-item-value">¥{{ orderDetail.totalRent || '4024.15' }}</text>
            <text class="order-pay-detail-fee-item-arrow">›</text>
          </view>
        </view>

        <view class="order-pay-detail-fee-item">
          <view class="order-pay-detail-fee-item-left">
            <text class="order-pay-detail-fee-item-label">押金</text>
          </view>
          <view class="order-pay-detail-fee-item-right">
            <image class="order-pay-detail-fee-item-icon" src="/static/order/wechat-pay-score.png" mode="aspectFit" />
            <text class="order-pay-detail-fee-item-deposit-text">微信支付分550及以上免押</text>
            <text class="order-pay-detail-fee-item-deposit-original">¥{{ orderDetail.deposit || '6666.00' }}</text>
          </view>
        </view>
      </view>

      <!-- 优惠券区 -->
      <view class="order-pay-detail-coupon-card">
        <view class="order-pay-detail-coupon-item order-pay-detail-coupon-item-first">
          <text class="order-pay-detail-coupon-item-label order-pay-detail-coupon-item-label-first">优惠券</text>
          <text class="order-pay-detail-coupon-item-value order-pay-detail-coupon-item-value-first">− ¥{{ totalDiscount }}</text>
        </view>
        <view class="order-pay-detail-coupon-item">
          <text class="order-pay-detail-coupon-item-label">店铺优惠</text>
          <text class="order-pay-detail-coupon-item-value">− ¥{{ orderDetail.shopDiscount || '200.00' }}</text>
        </view>
        <view class="order-pay-detail-coupon-item">
          <text class="order-pay-detail-coupon-item-label">平台优惠</text>
          <text class="order-pay-detail-coupon-item-value">− ¥{{ orderDetail.platformDiscount || '200.00' }}</text>
        </view>
      </view>

      <!-- 订单信息区 -->
      <view class="order-pay-detail-info-card">
        <text class="order-pay-detail-info-title">订单信息</text>
        
        <view class="order-pay-detail-info-item">
          <text class="order-pay-detail-info-item-label">订单编号</text>
          <view class="order-pay-detail-info-item-right">
            <text class="order-pay-detail-info-item-value">{{ orderDetail.orderNumber || orderId || '777788889999' }}</text>
            <image class="order-pay-detail-info-item-copy" src="/static/order/icon-copy.png" mode="aspectFit" @click="handleCopyOrderNumber" />
          </view>
        </view>

        <view class="order-pay-detail-info-item">
          <text class="order-pay-detail-info-item-label">寄出/归还</text>
          <text class="order-pay-detail-info-item-value">{{ orderDetail.shipReturn || '寄出包邮/归还包邮' }}</text>
        </view>

        <view class="order-pay-detail-info-item">
          <text class="order-pay-detail-info-item-label">创建时间</text>
          <text class="order-pay-detail-info-item-value">{{ orderDetail.createTime || '2026-1-15 16:23:24' }}</text>
        </view>

        <view class="order-pay-detail-info-item">
          <text class="order-pay-detail-info-item-label">支付时间</text>
          <text class="order-pay-detail-info-item-value">{{ orderDetail.payTime || '2026-1-15 16:23:24' }}</text>
        </view>

        <view class="order-pay-detail-info-item">
          <text class="order-pay-detail-info-item-label">配送方式</text>
          <text class="order-pay-detail-info-item-value">{{ orderDetail.deliveryMethod || '顺丰快递' }}</text>
        </view>

        <view class="order-pay-detail-info-item order-pay-detail-info-item-clickable" @click="handleTransactionSnapshot">
          <text class="order-pay-detail-info-item-label">交易快照</text>
          <view class="order-pay-detail-info-item-right">
            <text class="order-pay-detail-info-item-value">发生交易争议时,可作为判断依据</text>
            <text class="order-pay-detail-info-item-arrow">›</text>
          </view>
        </view>
      </view>

      <!-- 到期购买价 -->
      <view class="order-pay-detail-purchase-card">
        <view class="order-pay-detail-purchase-header">
        <view class="order-pay-detail-purchase-label-wrapper">
          <text class="order-pay-detail-purchase-label">到期购买价</text>
          <view class="order-pay-detail-purchase-icon-wrapper" @click.stop="handlePurchasePriceClick">
          <image class="order-pay-detail-purchase-icon" src="/static/order/icon-question.png" mode="aspectFit" />
          </view>
        </view>
          <text class="order-pay-detail-purchase-value">¥{{ orderDetail.purchasePrice || '3160.12' }}</text>
        </view>
        <text class="order-pay-detail-purchase-desc">注意：到期购买价是结合租用物二手市场价格趋势及市场表现综合而确定的，已付租金不能抵扣到期购买价。到期购买价与实付租金总和通常高于租用物官方或市场售价，建议结合自身经济状况与需求，理性决策。</text>
      </view>

      <!-- 备注 -->
      <view class="order-pay-detail-note-card">
        <view class="order-pay-detail-note-header" @click="handleNoteClick">
          <text class="order-pay-detail-note-label">备注</text>
          <view class="order-pay-detail-note-right">
            <text class="order-pay-detail-note-text">{{ orderDetail.note || '暂无备注' }}</text>
            <text class="order-pay-detail-note-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部固定操作栏 -->
    <view class="order-pay-detail-bottom-bar">
      <view class="order-pay-detail-bottom-btn order-pay-detail-bottom-btn-default" @click="handleContactService">
        <text class="order-pay-detail-bottom-btn-text">联系客服</text>
      </view>
      <view class="order-pay-detail-bottom-btn order-pay-detail-bottom-btn-default" @click="handleCancelOrder">
        <text class="order-pay-detail-bottom-btn-text">取消订单</text>
      </view>
      <view class="order-pay-detail-bottom-btn order-pay-detail-bottom-btn-primary" @click="handlePayNow">
        <text class="order-pay-detail-bottom-btn-text">立即支付</text>
      </view>
    </view>

    <!-- 租金付款计划弹窗 -->
    <view v-if="showRentPlanModal" class="rent-plan-modal-mask" @click="handleCloseRentPlanModal">
      <view class="rent-plan-modal" @click.stop>
        <!-- 标题栏 -->
        <view class="rent-plan-modal-header">
          <text class="rent-plan-modal-title">租金付款计划</text>
          <view class="rent-plan-modal-close" @click="handleCloseRentPlanModal">
            <text class="rent-plan-modal-close-icon">×</text>
          </view>
        </view>

        <!-- 总金额 -->
        <view class="rent-plan-modal-total">
          <text class="rent-plan-modal-total-amount">¥{{ totalRentAmount }}</text>
          <text class="rent-plan-modal-total-label">总租金(元)</text>
        </view>

        <!-- 分期列表 -->
        <view class="rent-plan-modal-list">
          <view
            v-for="(item, index) in rentPlanList"
            :key="index"
            class="rent-plan-modal-item"
          >
            <view class="rent-plan-modal-item-left-container">
              <view class="rent-plan-modal-item-left">
                <text class="rent-plan-modal-item-label">{{ item.label }}</text>
              </view>
            </view>
            <view class="rent-plan-modal-item-dot-container">
              <view class="rent-plan-modal-item-dot-wrapper">
                <!-- 上段竖线：第一项隐藏但占位（保持对齐） -->
                <view
                  class="timeline-line timeline-line--top"
                  :class="{ hidden: index === 0 }"
                ></view>

                <!-- 橙色节点点：纯CSS画圆（不要切图） -->
                <view class="timeline-dot"></view>

                <!-- 下段竖线：最后一项隐藏但占位（保持对齐） -->
                <view
                  class="timeline-line timeline-line--bottom"
                  :class="{ hidden: index === rentPlanList.length - 1 }"
                ></view>
              </view>
            </view>
            <view class="rent-plan-modal-item-right-container">
              <view class="rent-plan-modal-item-right">
                <text class="rent-plan-modal-item-amount">{{ item.amount }}</text>
                <text class="rent-plan-modal-item-date">{{ item.date }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 确定按钮 -->
        <view class="rent-plan-modal-footer">
          <view class="rent-plan-modal-btn" @click="handleCloseRentPlanModal">
            <text class="rent-plan-modal-btn-text">确定</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 备注弹窗 -->
    <view v-if="showNoteModal" class="note-modal-mask" @click="handleCloseNoteModal">
      <view class="note-modal" @click.stop>
        <view class="note-modal-header">
          <text class="note-modal-title">添加备注</text>
          <view class="note-modal-close" @click="handleCloseNoteModal">
            <text class="note-modal-close-icon">×</text>
          </view>
        </view>
        <view class="note-modal-content">
          <textarea
            class="note-textarea"
            v-model="tempNote"
            placeholder="请输入备注信息（选填，50字以内）"
            maxlength="50"
            :show-confirm-bar="false"
            cursor-spacing="100"
          />
          <text class="note-length">{{ tempNote.length }}/50</text>
        </view>
        <view class="note-modal-footer">
          <view class="note-modal-btn" @click="handleConfirmNote">
            <text class="note-modal-btn-text">确定</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useCountdown } from '@/composables/useCountdown'
import { navigateTo } from '@/utils/router'
import { onLoad, onShow } from '@dcloudio/uni-app'
import ShopProductCard from '@/components/business/ShopProductCard.vue'

const orderId = ref('')

// TODO: 从订单详情中获取收货地址信息
const orderAddress = ref({
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: ''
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

// 判断是否有地址
const hasAddress = computed(() => {
  const addr = orderAddress.value
  return !!(addr.name && addr.phone && (addr.detail || addr.province || addr.city || addr.district))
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

// 计算总优惠金额
const totalDiscount = computed(() => {
  const shop = parseFloat(orderDetail.value.shopDiscount || '0')
  const platform = parseFloat(orderDetail.value.platformDiscount || '0')
  const total = shop + platform
  return total.toFixed(2)
})

// 修改地址
const handleEditAddress = () => {
  navigateTo('/pages-sub/trade/address/index?from=order-pending-pay')
}

// 选择地址（无地址时）
const handleSelectAddress = () => {
  navigateTo('/pages-sub/trade/address/index?from=order-pending-pay')
}

// 监听地址选择事件
const handleAddressSelected = (payload) => {
  if (payload) {
    orderAddress.value = {
      name: payload.name || '',
      phone: payload.phone || '',
      province: payload.province || '',
      city: payload.city || '',
      district: payload.district || '',
      detail: payload.detail || payload.addressText || payload.address || ''
    }
  }
}

onMounted(() => {
  // 监听地址选择事件
  uni.$on('addressSelected', handleAddressSelected)
})

onUnmounted(() => {
  // 移除事件监听
  uni.$off('addressSelected', handleAddressSelected)
})

// 点击店铺
const handleShopClick = () => {
  const shopId = orderDetail.value.shopId || '1' // TODO: 从订单数据中获取真实的 shopId
  navigateTo(`/pages-sub/ops/shop/index?id=${shopId}`)
}

// 点击商品
const handleProductClick = () => {
  if (orderDetail.value.productId) {
    navigateTo(`/pages-sub/trade/product/detail?id=${orderDetail.value.productId}`)
  }
}

// 租金付款计划弹窗
const showRentPlanModal = ref(false)

// 租金付款计划数据
const rentPlanList = ref([
  { label: '首期', amount: '¥ 325.17', date: '付款日 发货前需支付' },
  { label: '2期', amount: '¥ 325.17', date: '付款日 2026-01-21' },
  { label: '3期', amount: '¥ 325.17', date: '付款日 2026-02-21' },
  { label: '4期', amount: '¥ 325.17', date: '付款日 2026-03-21' },
  { label: '5期', amount: '¥ 325.17', date: '付款日 2026-04-21' },
  { label: '6期', amount: '¥ 325.17', date: '付款日 2026-05-21' },
])

const totalRentAmount = computed(() => {
  // 计算总金额：6期 × 325.17 = 1951.02，但显示为3902.00
  // 这里可以根据实际业务逻辑计算，暂时使用固定值
  return '3902.00'
})

// 点击总租金
const handleTotalRentClick = () => {
  showRentPlanModal.value = true
}

// 关闭租金付款计划弹窗
const handleCloseRentPlanModal = () => {
  showRentPlanModal.value = false
}

// 备注弹窗相关
const showNoteModal = ref(false)
const tempNote = ref('')

// 点击备注
const handleNoteClick = () => {
  tempNote.value = orderDetail.value.note || ''
  showNoteModal.value = true
}

// 关闭备注弹窗
const handleCloseNoteModal = () => {
  showNoteModal.value = false
}

// 确认备注
const handleConfirmNote = () => {
  orderDetail.value.note = tempNote.value
  showNoteModal.value = false
  // 这里可以调用接口保存备注
  uni.showToast({
    title: '备注已保存',
    icon: 'none'
  })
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
      // fallback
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

// 联系客服
const handleContactService = () => {
  // TODO: 跳转到客服聊天页面
  navigateTo('/pages-sub/user/chat/index')
}

// 跳转到到期购买价页面
const handlePurchasePriceClick = () => {
  navigateTo('/pages-sub/trade/order/purchase-price')
}

// 取消订单
const handleCancelOrder = () => {
  uni.showModal({
    title: '提示',
    content: '确认要取消该订单吗？',
    confirmColor: '#ff6b35',
    cancelColor: '#999999',
    success: (res) => {
      if (res.confirm) {
        // TODO: 调用取消订单接口
        uni.showToast({
          title: '订单已取消',
          icon: 'none'
        })
        // 返回订单列表
        setTimeout(() => {
          handleBack()
        }, 1500)
      }
    }
  })
}

// 立即支付
const handlePayNow = () => {
  // TODO: 跳转到支付页面
  uni.showToast({
    title: '跳转支付',
    icon: 'none'
  })
}

// TODO: 从接口获取订单详情，这里先用 mock 数据
// 订单自动取消时间（默认：当前时间 + 2小时，如果 URL 传了 payExpireTime 则使用传入的值）
// 注意：延迟初始化倒计时，等 onLoad 获取 URL 参数后再设置，避免时间不一致

// 倒计时（延迟初始化，在 onLoad 中根据 URL 参数设置）
// 使用 autoStart: false，等设置好正确时间后再手动启动
const countdown = useCountdown({
  targetTime: null,
  autoStart: false // 不自动启动，等 onLoad 中设置正确时间后再启动
})

onLoad((options) => {
  if (options.orderId) {
    orderId.value = options.orderId
  }
  
  // 确定要使用的目标时间
  let targetTime
  
  // 如果 URL 传了 payExpireTime，使用传入的时间戳（与列表页保持一致）
  if (options.payExpireTime) {
    const payExpireTime = Number(options.payExpireTime)
    if (!isNaN(payExpireTime) && payExpireTime > 0) {
      targetTime = payExpireTime
      console.log('[pending-pay] 使用 URL 传递的 payExpireTime:', targetTime, '剩余时间:', Math.floor((targetTime - Date.now()) / 1000), '秒')
    } else {
      // 如果解析失败，使用默认值
      targetTime = Date.now() + 2 * 60 * 60 * 1000
      console.warn('[pending-pay] payExpireTime 解析失败，使用默认值:', targetTime)
    }
  } else {
    // 如果没有传 payExpireTime，使用默认值（向后兼容）
    targetTime = Date.now() + 2 * 60 * 60 * 1000
    console.warn('[pending-pay] URL 未传递 payExpireTime，使用默认值:', targetTime)
  }
  
  // 设置目标时间并启动倒计时（setTargetTime 会自动启动，因为 autoStart 在初始化时是 false，但 setTargetTime 内部会处理）
  countdown.setTargetTime(targetTime)
})
</script>

<style lang="scss" scoped>
.pending-pay-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f9f9f9);
  display: flex;
  flex-direction: column;
}

// 导航栏已由 OverlayNavBar 组件提供，此处样式已移除

.order-nav-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-pay-detail-countdown {
  width: 100%;
  background-color: var(--c-bg-primary, #f9f9f9);
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  text-align: center;
  flex-shrink: 0;
}

.order-pay-detail-countdown-text {
  font-size: var(--fs-base, 18px);
  color: var(--c-text-secondary, #333);
  line-height: 1.5;
}

.order-pay-detail-countdown-time {
  font-size: var(--fs-base, 22px);
  color: #ff6b19;
  font-weight: var(--fw-medium, 700);
  margin: 0 2px;
}

.order-content {
  flex: 1;
  padding: var(--sp-md, 16px);
  padding-bottom: calc(var(--sp-md, 16px) + 60px + env(safe-area-inset-bottom, 0px));
  overflow-y: auto;
}

.order-pay-detail-address-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  display: flex;
  align-items: flex-start;
  
}

.order-pay-detail-address-icon {
  width: 20px;
  height: 20px;
  margin-right: var(--sp-sm, 8px);
  flex-shrink: 0;
  margin-top: 2px;
}

.order-pay-detail-address-content {
  flex: 1;
  min-width: 0;
  margin-right: var(--sp-sm, 8px);
}

.order-pay-detail-address-header {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-xs, 4px);
}

.order-pay-detail-address-name {
  font-size: var(--fs-base, 20px);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #323233);
  margin-right: var(--sp-sm, 8px);
}

.order-pay-detail-address-phone {
  font-size: var(--fs-base, 16px);
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-address-detail {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

.order-pay-detail-address-text {
  font-size: var(--fs-sm, 16px);
  color: var(--c-text-secondary, #969799);
  line-height: 1.5;
}

.order-pay-detail-address-edit {
  flex-shrink: 0;
  padding: 4px 12px;
  border: 1px solid var(--c-border, #ebedf0);
  border-radius: var(--radius-sm, 4px);
  background-color: var(--c-bg-primary, #ffffff);
  align-self: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-pay-detail-address-edit-text {
  font-size: var(--fs-sm, 16px);
  color: var(--c-text-primary, #323233);
}

/* 选择地址栏（无地址时） */
.order-pay-detail-address-select {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  display: flex;
  align-items: center;
  
  cursor: pointer;
}

.order-pay-detail-address-select-icon {
  width: 20px;
  height: 20px;
  margin-right: var(--sp-sm, 8px);
  flex-shrink: 0;
}

.order-pay-detail-address-select-text {
  flex: 1;
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-address-select-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
  margin-left: var(--sp-xs, 4px);
}

.order-pay-detail-shop-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  
}

.order-pay-detail-shop-header {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-md, 16px);
  padding-bottom: var(--sp-md, 16px);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
  cursor: pointer;
}

.order-pay-detail-shop-name-wrapper {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.order-pay-detail-shop-name {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-shop-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.order-pay-detail-product-row {
  display: flex;
  align-items: flex-start;
}

.order-pay-detail-product-image {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-sm, 4px);
  background-color: var(--c-bg-secondary, #f7f8fa);
  margin-right: var(--sp-md, 16px);
  flex-shrink: 0;
}

.order-pay-detail-product-content {
  flex: 1;
  min-width: 0;
  margin-right: var(--sp-sm, 8px);
}

.order-pay-detail-product-title-wrapper {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: var(--sp-xs, 4px);
}

.order-pay-detail-product-title {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
  line-height: 1.4;
}

.order-pay-detail-product-specs {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  margin-bottom: var(--sp-xs, 4px);
  display: block;
}

.order-pay-detail-product-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-xs, 4px);
  margin-top: 2px;
}

.order-pay-detail-product-tag {
  padding: 2px 6px;
  border-radius: var(--radius-sm, 4px);
  background-color: #fff0eb;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.order-pay-detail-product-tag-text {
  font-size: 10px;
  color: #ff6b35;
  line-height: 1.2;
}

/* 信用免押与押金行 */
.order-pay-detail-product-deposit-row {
  display: flex;
  align-items: center;
  margin-top: 2px;
}

.order-pay-detail-product-credit-tag {
  background: linear-gradient(90deg, #ff8f1f 0%, #ff6b35 100%);
  border-radius: 4px;
  padding: 1px 4px;
  margin-right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-pay-detail-product-credit-text {
  font-size: 10px;
  color: #fff;
  line-height: 1.2;
}

.order-pay-detail-product-deposit-text {
  font-size: 12px;
  color: #969799;
}

.order-pay-detail-product-price-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
}

.order-pay-detail-product-price-row {
  display: flex;
  align-items: baseline;
  margin-bottom: var(--sp-xs, 4px);
}

.order-pay-detail-product-price-symbol {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-product-price-num {
  font-size: var(--fs-md, 16px);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-product-count {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
}

.order-pay-detail-rental-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  padding-bottom: 0;
  margin-bottom: var(--sp-md, 16px);
 
  overflow: hidden;
}

.order-pay-detail-rental-dates {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-md, 16px);
}

.order-pay-detail-rental-date-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-pay-detail-rental-arrow-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-pay-detail-rental-date-item {
  display: flex;
  align-items: center;
}

.order-pay-detail-rental-date-icon {
  width: 44px;
  height: 44px;
  margin-right: var(--sp-sm, 8px);
  flex-shrink: 0;
}

.order-pay-detail-rental-date-content {
  display: flex;
  flex-direction: column;
}

.order-pay-detail-rental-date-label {
  font-size: var(--fs-sm, 14px);
  color: var(--c-text-secondary, #969799);
  margin-bottom: var(--sp-xs, 4px);
}

.order-pay-detail-rental-date-value {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-rental-arrow {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.order-pay-detail-rental-tip {
  display: flex;
  align-items: flex-start;
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  margin: 0 calc(-1 * var(--sp-md, 16px));
  background-color: #fff6f1;
  border-radius: 0;
  border-bottom-left-radius: var(--radius-md, 8px);
  border-bottom-right-radius: var(--radius-md, 8px);
}

.order-pay-detail-rental-tip-icon {
  width: 14px;
  height: 14px;
  margin-right: var(--sp-xs, 4px);
  flex-shrink: 0;
  margin-top: 2.5px;
}

.order-pay-detail-rental-tip-text {
  flex: 1;
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #fb6e19);
  line-height: 1.5;
}

.order-pay-detail-fee-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
 
}


.order-pay-detail-fee-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.order-pay-detail-fee-item-clickable {
  cursor: pointer;
}

.order-pay-detail-fee-item-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.order-pay-detail-fee-item-icon {
  width: 16px;
  height: 16px;
  margin-right: var(--sp-xs, 4px);
  flex-shrink: 0;
}

.order-pay-detail-fee-item-label {
  font-size: 14px;
  color: var(--c-text-secondary, #969799);
}

.order-pay-detail-fee-item-label-first {
  font-size: var(--fs-sm, 16px);
  font-weight: var(--fw-bold, 700);
  color: #333333;
}

.order-pay-detail-fee-item-credit-tag {
  margin-left: var(--sp-xs, 4px);
  padding: 2px 6px;
  border-radius: var(--radius-sm, 4px);
  background: linear-gradient(90deg, #ff8f1f 0%, #ff6b35 100%);
  flex-shrink: 0;
}

.order-pay-detail-fee-item-credit-text {
  font-size: 10px;
  color: #ffffff;
  line-height: 1.2;
}

.order-pay-detail-fee-item-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.order-pay-detail-fee-item-value {
  font-size: 14px;
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-fee-item-value-first {
  font-size: var(--fs-sm, 16px);
  font-weight: var(--fw-bold, 700);
  color: #333333;
}

.order-pay-detail-fee-item-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
  margin-left: var(--sp-xs, 4px);
}

.order-pay-detail-fee-item-deposit-text {
  font-size: var(--fs-sm, 16px);
  color: #333333;
  margin-right: var(--sp-xs, 4px);
}

.order-pay-detail-fee-item-deposit-original {
  font-size: var(--fs-sm, 16px);
  color: #333333;
  text-decoration: line-through;
}

.order-pay-detail-coupon-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  
}

.order-pay-detail-coupon-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.order-pay-detail-coupon-item-first {
  margin-bottom: var(--sp-sm, 8px);
}

.order-pay-detail-coupon-item-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
}

.order-pay-detail-coupon-item-label-first {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #333333);
}

.order-pay-detail-coupon-item-value {
  font-size: var(--fs-sm, 12px);
  color: var(--c-error, #ee0a24);
  font-weight: var(--fw-medium, 500);
}

.order-pay-detail-coupon-item-value-first {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-error, #ee0a24);
}

.order-pay-detail-info-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  
}

.order-pay-detail-info-title {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #323233);
  display: block;
  margin-bottom: var(--sp-md, 16px);
}

.order-pay-detail-info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
  
  &:last-child {
    margin-bottom: 0;
  }
}

.order-pay-detail-info-item-clickable {
  cursor: pointer;
}

.order-pay-detail-info-item-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  flex-shrink: 0;
}

.order-pay-detail-info-item-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
  flex: 1;
  justify-content: flex-end;
}

.order-pay-detail-info-item-value {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
  text-align: right;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-pay-detail-info-item-copy {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  cursor: pointer;
}

.order-pay-detail-info-item-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.order-pay-detail-purchase-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
 
}

.order-pay-detail-purchase-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-sm, 8px);
}

.order-pay-detail-purchase-label-wrapper {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.order-pay-detail-purchase-label {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-purchase-icon-wrapper {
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

.order-pay-detail-purchase-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.order-pay-detail-purchase-value {
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-purchase-desc {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  line-height: 1.5;
  display: block;
}

.order-pay-detail-note-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  
}

.order-pay-detail-note-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.order-pay-detail-note-label {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
  flex-shrink: 0;
}

.order-pay-detail-note-right {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
  flex: 1;
  justify-content: flex-end;
}

.order-pay-detail-note-text {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  text-align: right;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-pay-detail-note-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.order-pay-detail-bottom-bar {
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
  
}

.order-pay-detail-bottom-btn {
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

.order-pay-detail-bottom-btn-default {
  border: 1px solid var(--c-border, #ebedf0);
  background-color: var(--c-bg-primary, #ffffff);
}

.order-pay-detail-bottom-btn-primary {
  background-color: #ff6b35;
  border: 1px solid #ff6b35;
}

.order-pay-detail-bottom-btn-text {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
}

.order-pay-detail-bottom-btn-default .order-pay-detail-bottom-btn-text {
  color: var(--c-text-primary, #323233);
}

.order-pay-detail-bottom-btn-primary .order-pay-detail-bottom-btn-text {
  color: #ffffff;
}

/* 租金付款计划弹窗 */
.rent-plan-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.rent-plan-modal {
  width: 100%;
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;
  position: relative;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease-out;
  
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.rent-plan-modal-header {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx 32rpx 32rpx;
  position: relative;
  border-bottom: 1rpx solid #F0F0F0;
}

.rent-plan-modal-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.rent-plan-modal-close {
  position: absolute;
  right: 32rpx;
  top: 48rpx;
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #F5F5F5;
  transition: background-color 0.2s;
  
  &:active {
    background: #E8E8E8;
  }
}

.rent-plan-modal-close-icon {
  font-size: 36rpx;
  color: #333333;
  line-height: 1;
  font-weight: 300;
}

.rent-plan-modal-total {
  text-align: center;
  padding: 40rpx 16rpx 20rpx;
  border-bottom: 1rpx solid #F0F0F0;
}

.rent-plan-modal-total-amount {
  display: block;
  font-size: 56rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 12rpx;
  letter-spacing: 1rpx;
}

.rent-plan-modal-total-label {
  display: block;
  font-size: 26rpx;
  color: #999999;
}

.rent-plan-modal-list {
  padding: 0 32rpx;
  padding-top: 0;
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.rent-plan-modal-list::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}

.rent-plan-modal-item {
  position: relative;
  padding: 32rpx 0;
  min-height: 100rpx;
}

/* 左侧容器：绝对定位，透明容器，不占位，可独立调整左右间距 */
.rent-plan-modal-item-left-container {
  position: absolute;
  left: 0;
  width: 33.33%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 180rpx;
  padding-right: 0;
}

.rent-plan-modal-item-left {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rent-plan-modal-item-label {
  font-size: 30rpx;
  color: #333333;
  font-weight: 400;
  text-align: center;
}

/* 中间容器：绝对定位，透明容器，不占位，可独立调整左右间距 */
.rent-plan-modal-item-dot-container {
  position: absolute;
  left: 33.33%;
  width: 33.33%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 0;
  padding-right: 120rpx;
}

/* 中间列：固定宽度（目标UI更窄），不要 flex:1 */
.rent-plan-modal-item-dot-wrapper {
  width: 44rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* 竖线：浅灰细线，上下段拼接形成连续时间轴 */
.timeline-line {
  width: 2rpx;
  flex: 1;
  background: #EDEDED;
}

/* 隐藏但占位，保证首尾点对齐不漂移 */
.timeline-line.hidden {
  visibility: hidden;
}

/* 橙色节点点（纯CSS） */
.timeline-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #FB6E19;
  margin: 6rpx 0;
  flex-shrink: 0;
  position: relative;
}

/* 白色高光点在橙色小点内居中 */
.timeline-dot::before {
  content: "";
  position: absolute;
  width: 6rpx;
  height: 6rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

/* 右侧容器：绝对定位，透明容器，不占位，可独立调整左右间距 */
.rent-plan-modal-item-right-container {
  position: absolute;
  left: 66.66%;
  width: 33.33%;
  height: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-left: 0;
  padding-right: 200rpx;
  top: 50%;
  transform: translateY(5%);
}

.rent-plan-modal-item-right {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  flex-shrink: 0;
}

.rent-plan-modal-item-amount {
  font-size: 30rpx;
  color: #333333;
  font-weight: 400;
  margin-bottom: 10rpx;
  letter-spacing: 0.5rpx;
  text-align: left;
}

.rent-plan-modal-item-date {
  font-size: 24rpx;
  color: #999999;
  line-height: 1.4;
  text-align: left;
}

.rent-plan-modal-footer {
  padding: 32rpx;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom, 0px));
  border-top: 1rpx solid #F0F0F0;
  background: #ffffff;
}

.rent-plan-modal-btn {
  width: 100%;
  height: 88rpx;
  background: #FF6B35;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
  
  &:active {
    opacity: 0.8;
  }
}

.rent-plan-modal-btn-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
  letter-spacing: 1rpx;
}

/* 备注弹窗 */
.note-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  animation: fadeIn 0.3s ease-out;
}

.note-modal {
  width: 100%;
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease-out;
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

.note-modal-header {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx;
  position: relative;
  border-bottom: 1rpx solid #F0F0F0;
}

.note-modal-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.note-modal-close {
  position: absolute;
  right: 32rpx;
  top: 32rpx;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.note-modal-close-icon {
  font-size: 40rpx;
  color: #999;
  line-height: 1;
}

.note-modal-content {
  padding: 32rpx;
  position: relative;
}

.note-textarea {
  width: 100%;
  height: 240rpx;
  background: #F7F8FA;
  border-radius: 16rpx;
  padding: 24rpx;
  font-size: 28rpx;
  color: #333;
  box-sizing: border-box;
}

.note-length {
  position: absolute;
  right: 48rpx;
  bottom: 48rpx;
  font-size: 24rpx;
  color: #999;
}

.note-modal-footer {
  padding: 16rpx 32rpx 32rpx;
}

.note-modal-btn {
  width: 100%;
  height: 88rpx;
  background: #FF6B35;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:active {
    opacity: 0.9;
  }
}

.note-modal-btn-text {
  font-size: 32rpx;
  color: #ffffff;
  font-weight: 500;
}
</style>
