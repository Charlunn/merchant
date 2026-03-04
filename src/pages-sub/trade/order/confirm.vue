/**
 * 确定订单页
 * 职责：展示订单详情，供用户确认后提交订单
 * 使用者：商品选择弹窗「确定」按钮
 */
<template>
  <view class="confirm-order-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar :title="title" :withSpacer="true">
      <template #left>
        <image 
          class="order-nav-icon" 
          src="/static/mine/order-completed.png" 
          mode="aspectFit"
        />
      </template>
    </OverlayNavBar>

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
        <view class="order-pay-detail-coupon-item order-pay-detail-coupon-item-first" @click="handleCouponClick">
          <text class="order-pay-detail-coupon-item-label order-pay-detail-coupon-item-label-first">优惠券</text>
          <view class="order-pay-detail-fee-item-right">
             <text class="order-pay-detail-coupon-item-value order-pay-detail-coupon-item-value-first">
               {{ selectedCoupon ? `- ¥${selectedCoupon.money}` : (couponList.length > 0 ? `${couponList.length}张可用` : '暂无可用') }}
             </text>
             <text class="order-pay-detail-fee-item-arrow">›</text>
          </view>
        </view>
        <view class="order-pay-detail-coupon-item">
          <text class="order-pay-detail-coupon-item-label">店铺优惠</text>
          <text class="order-pay-detail-coupon-item-value">− ¥{{ orderDetail.shopDiscount || '0.00' }}</text>
        </view>
        <view class="order-pay-detail-coupon-item">
          <text class="order-pay-detail-coupon-item-label">平台优惠</text>
          <text class="order-pay-detail-coupon-item-value">− ¥{{ orderDetail.platformDiscount || '0.00' }}</text>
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
      <view class="order-pay-detail-bottom-btn order-pay-detail-bottom-btn-primary" @click="handleSubmitOrder">
        <text class="order-pay-detail-bottom-btn-text">提交订单</text>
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
    <!-- 优惠券选择弹窗 -->
    <view v-if="showCouponPopup" class="coupon-popup-mask" @click="showCouponPopup = false">
      <view class="coupon-popup" @click.stop>
        <view class="coupon-popup-header">
          <text class="coupon-popup-title">选择优惠券</text>
          <view class="coupon-popup-close" @click="showCouponPopup = false">×</view>
        </view>
        
        <scroll-view scroll-y class="coupon-popup-list">
          <view v-if="couponList.length === 0" class="coupon-empty">
            <text>暂无可用优惠券</text>
          </view>
          
          <view 
            v-for="(item, index) in couponList" 
            :key="index"
            class="coupon-popup-item"
            :class="{ 'coupon-item-disabled': !item.isAvailable, 'coupon-item-selected': selectedCoupon && selectedCoupon.id === item.id }"
            @click="handleSelectCoupon(item)"
          >
            <view class="coupon-item-left">
              <view class="coupon-item-amount">
                <text class="symbol">¥</text>
                <text class="num">{{ item.money }}</text>
              </view>
              <view class="coupon-item-condition">满{{ item.minPrice }}元可用</view>
            </view>
            <view class="coupon-item-right">
              <view class="coupon-item-name">{{ item.name }}</view>
              <view class="coupon-item-date">{{ item.useStartTime ? item.useStartTime.substring(0,10) : '' }}-{{ item.useEndTime ? item.useEndTime.substring(0,10) : '' }}</view>
              <view v-if="!item.isAvailable" class="coupon-item-reason">{{ item.unavailableReason }}</view>
            </view>
            <view class="coupon-item-radio">
              <view class="radio-circle" :class="{ 'radio-checked': selectedCoupon && selectedCoupon.id === item.id }"></view>
            </view>
          </view>
        </scroll-view>
        
        <view class="coupon-popup-footer">
          <view class="coupon-no-use" @click="handleSelectCoupon(null)">不使用优惠券</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { navigateTo } from '@/utils/router'
import { createOrder, getOrderDetail, sfPreOrder } from '@/services/order'
import { mockPay } from '@/services/payment'
import { getUserAvailableCoupons } from '@/services/coupon'
import { getLocationSafe } from '@/utils/native/location'
import { onLoad, onShow } from '@dcloudio/uni-app'
import ShopProductCard from '@/components/business/ShopProductCard.vue'
import { useAddressStore } from '@/store/address'

const orderId = ref('')
const addressStore = useAddressStore()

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
  deliveryMethod: '顺丰快递',
  purchasePrice: '3160.12',
  note: ''
})

// 优惠券相关
const selectedCoupon = ref(null)
const couponList = ref([])
const showCouponPopup = ref(false)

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
  navigateTo('/pages-sub/trade/address/index?from=order-confirm')
}

// 选择地址（无地址时）
const handleSelectAddress = () => {
  navigateTo('/pages-sub/trade/address/index?from=order-confirm')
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
    
    // 更新待提交参数中的地址信息
    if (!pendingParams.value) {
      pendingParams.value = {}
    }
    pendingParams.value.addressId = payload.id
    if (payload.lng) pendingParams.value.lng = payload.lng
    if (payload.lat) pendingParams.value.lat = payload.lat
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

// 备注
const handleNoteClick = () => {
  // TODO: 跳转到备注编辑页面或弹出输入框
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

// 提交订单
const handleSubmitOrder = async () => {
  // 如果已有订单号，直接支付
  if (orderId.value) {
    await handlePay(orderId.value)
    return
  }

  const params = pendingParams.value
  if (!params || !params.spuId || !params.leasePlanId || !params.rentDays) {
    uni.showToast({ title: '订单信息不完整', icon: 'none' })
    return
  }
  try {
    if (!params.lng || !params.lat) {
      try {
        const loc = await getLocationSafe()
        params.lng = loc.longitude
        params.lat = loc.latitude
      } catch (_) {}
    }
    const payload = {
      goodsSpuId: Number(params.spuId),
      goodsSkuId: Number(params.goodsSkuId || 0),
      merchantId: Number(params.merchantId || 0),
      leasePlanId: Number(params.leasePlanId),
      rentTime: Number(params.rentDays),
      totalRentAmount: Number(params.totalRent || 0),
      originalPrice: Number(params.originalPrice || 0),
      rentPerPeriod: String(params.rentPerPeriod || orderDetail.value.finalRent || '0'),
      totalPeriod: String(params.totalPeriod || orderDetail.value.remainingRentPeriods || 1),
      buyNum: Number(params.buyNum || 1),
      userAddressId: Number(params.addressId || 0),
      lng: Number(params.lng || 0),
      lat: Number(params.lat || 0),
      couponId: selectedCoupon.value ? Number(selectedCoupon.value.id) : 0,
      goodsName: params.goodsName || orderDetail.value.productTitle || ''
    }
    const resp = await createOrder(payload)
    const oid = resp?.data?.orderId || resp?.data?.id || null
    if (!oid) {
      uni.showToast({ title: resp?.msg || '下单失败', icon: 'none' })
      return
    }
    
    // 订单创建成功，发起支付
    orderId.value = oid
    await handlePay(oid)
    
  } catch (e) {
    uni.showToast({ title: '下单失败', icon: 'none' })
    console.error(e)
  }
}

const title = ref('确定订单')

// 发起支付
const handlePay = async (oid) => {
  console.log('Initiating payment for order:', oid)
  try {
    uni.showLoading({ title: '支付中...' })
    // 使用模拟支付接口
    const res = await mockPay({ orderId: oid })
    uni.hideLoading()
    
    if (res.code === 200) {
      uni.showToast({ title: '支付成功', icon: 'success' })
      // 支付成功，更新页面状态
      title.value = '待发货'
      // 刷新订单详情
      await loadOrderDetail(oid)
    } else {
      uni.showToast({ title: res.msg || '支付失败', icon: 'none' })
    }
  } catch (error) {
    uni.hideLoading()
    uni.showToast({ title: '支付请求失败', icon: 'none' })
    console.error(error)
  }
}

// 加载订单详情
const loadOrderDetail = async (oid) => {
  try {
    const resp = await getOrderDetail(oid)
    const d = resp?.data || null
    if (d) {
      const sanitizeImage = (s) => {
        if (!s) return ''
        let v = String(s).trim()
        v = v.replace(/`/g, '').trim()
        v = v.replace(/\s+/g, '')
        return v
      }
      orderDetail.value = {
        ...orderDetail.value,
        orderNumber: String(d.orderId || ''),
        productTitle: d.goodsName || orderDetail.value.productTitle,
        productImage: sanitizeImage(d.mainImage) || orderDetail.value.productImage,
        productSpecs: d.goodsTagId || orderDetail.value.productSpecs,
        productTags: d.tagName ? String(d.tagName).split(',').map(t => t.trim()).filter(Boolean) : orderDetail.value.productTags,
        productPrice: d.periodRentAmount != null ? String(d.periodRentAmount) : orderDetail.value.productPrice,
        productCount: Number(d.buyNum || orderDetail.value.productCount || 1),
        isCreditFree: d.creditDeposit === 1,
        deposit: d.deposit != null ? String(d.deposit) : orderDetail.value.deposit,
        firstPayment: d.firstPeriodRent != null ? String(d.firstPeriodRent) : orderDetail.value.firstPayment,
        totalRent: d.totalRentAmount != null ? String(d.totalRentAmount) : orderDetail.value.totalRent,
        finalRent: d.periodRentAmount != null ? String(d.periodRentAmount) : orderDetail.value.finalRent,
        rentStartDate: d.leaseStartDate || orderDetail.value.rentStartDate,
        rentEndDate: d.leaseEndDate || orderDetail.value.rentEndDate,
        purchasePrice: d.expiryPurchase != null ? String(d.expiryPurchase) : orderDetail.value.purchasePrice,
        shopName: d.merchantName || orderDetail.value.shopName,
        createTime: d.createTime || orderDetail.value.createTime,
        deliveryMethod: d.shippingTypeText || orderDetail.value.deliveryMethod
      }
      // 支付成功后可能状态变更，这里简单更新下地址等信息（如果有变化）
      if (d.userAddressVo) {
        orderAddress.value = {
          name: d.userAddressVo.receiverName || d.userAddressVo.name,
          phone: d.userAddressVo.receiverMobile || d.userAddressVo.phone,
          province: d.userAddressVo.province,
          city: d.userAddressVo.city,
          district: d.userAddressVo.district,
          detail: d.userAddressVo.detail || d.userAddressVo.address || d.userAddressVo.street
        }
      }
    }
  } catch (e) {
    console.error('加载订单详情失败', e)
  }
}

// 加载默认地址
const loadDefaultAddress = async () => {
  try {
    // 加载地址列表
    await addressStore.loadAddresses()
    
    // 获取默认地址
    const defaultAddr = addressStore.defaultAddress
    
    if (defaultAddr) {
      // 如果有默认地址，自动填充
      orderAddress.value = {
        name: defaultAddr.name || '',
        phone: defaultAddr.phone || '',
        province: defaultAddr.province || '',
        city: defaultAddr.city || '',
        district: defaultAddr.district || '',
        detail: defaultAddr.detail || defaultAddr.address || ''
      }
    }
  } catch (error) {
    console.error('加载默认地址失败', error)
  }
}

const pendingParams = ref(null)
onLoad(async (options) => {
  if (options.orderId) {
    orderId.value = options.orderId
    try {
      const resp = await getOrderDetail(orderId.value)
      const d = resp?.data || null
      if (d) {
        const sanitizeImage = (s) => {
          if (!s) return ''
          let v = String(s).trim()
          v = v.replace(/`/g, '').trim()
          v = v.replace(/\s+/g, '')
          return v
        }
        orderDetail.value = {
          ...orderDetail.value,
          orderNumber: String(d.orderId || ''),
          productTitle: d.goodsName || orderDetail.value.productTitle,
          productImage: sanitizeImage(d.mainImage) || orderDetail.value.productImage,
          productSpecs: d.goodsTagId || orderDetail.value.productSpecs,
          productTags: d.tagName ? String(d.tagName).split(',').map(t => t.trim()).filter(Boolean) : orderDetail.value.productTags,
          productPrice: d.periodRentAmount != null ? String(d.periodRentAmount) : orderDetail.value.productPrice,
          productCount: Number(d.buyNum || orderDetail.value.productCount || 1),
          isCreditFree: d.creditDeposit === 1,
          deposit: d.deposit != null ? String(d.deposit) : orderDetail.value.deposit,
          firstPayment: d.firstPeriodRent != null ? String(d.firstPeriodRent) : orderDetail.value.firstPayment,
          totalRent: d.totalRentAmount != null ? String(d.totalRentAmount) : orderDetail.value.totalRent,
          finalRent: d.periodRentAmount != null ? String(d.periodRentAmount) : orderDetail.value.finalRent,
          rentStartDate: d.leaseStartDate || orderDetail.value.rentStartDate,
          rentEndDate: d.leaseEndDate || orderDetail.value.rentEndDate,
          purchasePrice: d.expiryPurchase != null ? String(d.expiryPurchase) : orderDetail.value.purchasePrice,
          shopName: d.merchantName || orderDetail.value.shopName,
          createTime: d.createTime || orderDetail.value.createTime,
          deliveryMethod: d.shippingTypeText || orderDetail.value.deliveryMethod
        }
        if (d.userAddressVo) {
          orderAddress.value = {
            name: d.userAddressVo.receiverName,
            phone: d.userAddressVo.phone,
            province: d.userAddressVo.province,
            city: d.userAddressVo.city,
            district: d.userAddressVo.district,
            detail: d.userAddressVo.detail
          }
        } else if (d.receiverName || d.receiverMobile || d.street) {
          orderAddress.value = {
            name: d.receiverName || '',
            phone: d.receiverMobile || '',
            province: '',
            city: '',
            district: '',
            detail: d.street || ''
          }
        }
        
        // 调用顺丰预下单接口获取预计送达和归还时间
        try {
          const sfPayload = {
            orderId: String(orderId.value),
            goodsName: orderDetail.value.productTitle
          }
          const sfResp = await sfPreOrder(sfPayload)
          const sfData = sfResp?.data
          if (sfData) {
            if (sfData.estimateDeliveryDate) {
              orderDetail.value.rentStartDate = String(sfData.estimateDeliveryDate).replace(/-/g, '.')
            }
            if (sfData.estimateReturnTime) {
              orderDetail.value.rentEndDate = String(sfData.estimateReturnTime).replace(/-/g, '.')
            }
          }
        } catch (e) {
          console.error('SF PreOrder failed', e)
        }
      }
    } catch (_) {}
  }
  // 从选择器传递的参数
  if (!options.orderId) {
    pendingParams.value = {
      spuId: options.spuId,
      leasePlanId: options.leasePlanId,
      rentDays: options.period || options.rentDays,
      totalRent: options.totalRent,
      buyNum: options.quantity,
      goodsName: options.goodsName,
      addressId: options.addressId,
      lng: options.lng,
      lat: options.lat,
      rentPerPeriod: options.rentPerPeriod,
      totalPeriod: options.totalPeriod,
      originalPrice: options.originalPrice
    }
    orderDetail.value.productCount = Number(options.quantity || 1)
    orderDetail.value.totalRent = options.totalRent || orderDetail.value.totalRent
    orderDetail.value.deposit = options.deposit || orderDetail.value.deposit
    orderDetail.value.productTitle = orderDetail.value.productTitle
  }
  
  // 加载默认地址
  await loadDefaultAddress()
  // 加载可用优惠券
  await loadAvailableCoupons()
})

const handleCouponClick = () => {
  if (couponList.value.length > 0) {
    showCouponPopup.value = true
  } else {
    uni.showToast({ title: '暂无可用优惠券', icon: 'none' })
  }
}

const handleSelectCoupon = (item) => {
  if (item && !item.isAvailable) return
  
  // 如果点击已选中的，则取消选择
  if (selectedCoupon.value && item && selectedCoupon.value.id === item.id) {
    selectedCoupon.value = null
  } else {
    selectedCoupon.value = item
  }
  showCouponPopup.value = false
}

// 加载可用优惠券
const loadAvailableCoupons = async () => {
  try {
    const params = {
      pageNum: 1,
      pageSize: 100,
      couponType: 1 // 1租赁券
    }
    const res = await getUserAvailableCoupons(params)
    if (res && res.rows) {
      // 获取当前订单总租金
      const currentRent = parseFloat(orderDetail.value.totalRent || 0)
      
      couponList.value = res.rows.map(item => {
        // 判断是否可用
        let isAvailable = true
        let unavailableReason = ''
        
        // 1. 门槛校验
        if (item.minPrice > 0 && currentRent < item.minPrice) {
          isAvailable = false
          unavailableReason = `总租金不满${item.minPrice}元`
        }
        
        // 2. 有效期校验 (接口通常已经过滤了过期券，这里做双重保险)
        if (item.useEndTime && new Date(item.useEndTime) < new Date()) {
           isAvailable = false
           unavailableReason = '已过期'
        }

        return {
          ...item,
          isAvailable,
          unavailableReason
        }
      }).sort((a, b) => {
        // 排序：可用的排前面，金额大的排前面
        if (a.isAvailable !== b.isAvailable) {
          return a.isAvailable ? -1 : 1
        }
        return b.money - a.money
      })
      
      // 默认选中最优优惠券
      const availableCoupons = couponList.value.filter(c => c.isAvailable)
      if (availableCoupons.length > 0 && !selectedCoupon.value) {
        selectedCoupon.value = availableCoupons[0]
      }
    }
  } catch (error) {
    console.error('加载优惠券失败', error)
  }
}

onShow(async () => {
  // 每次显示页面时，如果还没有地址，尝试加载默认地址
  if (!hasAddress.value) {
    await loadDefaultAddress()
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

.confirm-order-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f9f9f9);
  display: flex;
  flex-direction: column;
}

// 导航栏已由 OverlayNavBar 组件提供，此处样式已移除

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

.rent-plan-modal-item-dot-wrapper {
  width: 44rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.timeline-line {
  width: 2rpx;
  flex: 1;
  background: #EDEDED;
}

.timeline-line.hidden {
  visibility: hidden;
}

.timeline-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #FB6E19;
  margin: 6rpx 0;
  flex-shrink: 0;
  position: relative;
}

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
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-inverse, #ffffff);
}

/* 优惠券弹窗样式 */
.coupon-popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.coupon-popup {
  background-color: #f5f5f5;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  min-height: 400px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.coupon-popup-header {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background-color: #fff;
  border-bottom: 1px solid #eee;
  border-radius: 16px 16px 0 0;
}

.coupon-popup-title {
  font-size: 16px;
  font-weight: bold;
}

.coupon-popup-close {
  position: absolute;
  right: 16px;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  font-size: 24px;
  color: #999;
  padding: 0 10px;
}

.coupon-popup-list {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  box-sizing: border-box;
}

.coupon-empty {
  text-align: center;
  padding: 40px 0;
  color: #999;
}

.coupon-popup-item {
  background-color: #fff;
  border-radius: 8px;
  margin-bottom: 12px;
  display: flex;
  padding: 16px;
  position: relative;
  overflow: hidden;
}

.coupon-item-left {
  width: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-right: 1px dashed #eee;
  margin-right: 16px;
  color: #ff5500;
}

.coupon-item-amount .symbol {
  font-size: 14px;
  font-weight: bold;
}

.coupon-item-amount .num {
  font-size: 28px;
  font-weight: bold;
}

.coupon-item-condition {
  font-size: 12px;
  margin-top: 4px;
}

.coupon-item-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.coupon-item-name {
  font-size: 15px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.coupon-item-date {
  font-size: 12px;
  color: #999;
}

.coupon-item-reason {
  font-size: 12px;
  color: #ff5500;
  margin-top: 4px;
}

.coupon-item-radio {
  display: flex;
  align-items: center;
  margin-left: 10px;
}

.radio-circle {
  width: 20px;
  height: 20px;
  border: 1px solid #ccc;
  border-radius: 50%;
}

.radio-checked {
  background-color: #ff5500;
  border-color: #ff5500;
  position: relative;
}

.radio-checked::after {
  content: '';
  position: absolute;
  top: 5px;
  left: 5px;
  width: 8px;
  height: 4px;
  border-left: 2px solid #fff;
  border-bottom: 2px solid #fff;
  transform: rotate(-45deg);
}

.coupon-item-disabled {
  opacity: 0.6;
  background-color: #f9f9f9;
}

.coupon-item-disabled .coupon-item-left {
  color: #999;
}

.coupon-popup-footer {
  padding: 16px;
  background-color: #fff;
  border-top: 1px solid #eee;
}

.coupon-no-use {
  height: 44px;
  line-height: 44px;
  text-align: center;
  border: 1px solid #ddd;
  border-radius: 22px;
  font-size: 14px;
  color: #666;
}
</style>
