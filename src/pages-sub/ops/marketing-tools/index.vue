<template>
  <view class="page">
    <OverlayNavBar title="营销工具" :withSpacer="true" />

    <view class="tabs">
      <view class="tab-item" :class="{ active: currentTab === 0 }" @click="switchTab(0)">
        <text class="tab-text">生效中</text>
        <view class="tab-line" v-if="currentTab === 0"></view>
      </view>
      <view class="tab-item" :class="{ active: currentTab === 1 }" @click="switchTab(1)">
        <text class="tab-text">已过期</text>
        <view class="tab-line" v-if="currentTab === 1"></view>
      </view>
    </view>

    <view class="content">
      <view v-if="loading" class="loading-state">
        <text>加载中...</text>
      </view>

      <view v-else-if="visibleCoupons.length === 0" class="empty-state">
        <text>{{ currentTab === 0 ? '暂无生效中优惠券' : '暂无已过期优惠券' }}</text>
      </view>

      <view v-else class="coupon-list">
        <view
          class="coupon-card"
          v-for="coupon in visibleCoupons"
          :key="coupon.id"
          :class="{ expired: currentTab === 1 }"
        >
          <view class="coupon-main">
            <view class="coupon-left">
              <view class="coupon-amount">
                <text class="amount-num">{{ coupon.amount }}</text>
                <text class="amount-unit" v-if="coupon.unit">{{ coupon.unit }}</text>
              </view>
              <text class="coupon-condition">{{ coupon.condition }}</text>
            </view>

            <view class="coupon-divider">
              <view class="divider-top"></view>
              <view class="divider-line"></view>
              <view class="divider-bottom"></view>
            </view>

            <view class="coupon-right">
              <view class="coupon-name-row">
                <text class="coupon-type">{{ coupon.typeText }}</text>
              </view>
              <text class="coupon-name">{{ coupon.name }}</text>
              <text class="coupon-time">有效信息：{{ coupon.time }}</text>
            </view>
          </view>

          <view class="coupon-footer" @click="toggleExpand(coupon.id)">
            <view class="footer-left">
              <view class="dot"></view>
              <text class="footer-text">{{ coupon.scopeText }}</text>
            </view>
            <view class="footer-right">
              <text class="footer-text">其他说明</text>
              <view class="expand-icon" :class="{ expanded: coupon.expanded }"></view>
            </view>
          </view>

          <view class="coupon-details" v-if="coupon.expanded" :class="{ 'details-expired': currentTab === 1 }">
            <view class="detail-item" v-for="(rule, idx) in coupon.rules" :key="`${coupon.id}-${idx}`">
              <view class="dot detail-dot"></view>
              <text class="detail-text">{{ rule }}</text>
            </view>
          </view>
        </view>
      </view>
      <view class="bottom-space" />
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useAuthStore } from '@/store/auth'
import { getMerchantCouponList } from '@/services/coupon'

const authStore = useAuthStore()
const currentTab = ref(0)
const loading = ref(false)
const couponList = ref([])
const redirectingToLogin = ref(false)

const COUPON_TYPE_TEXT_MAP = {
  1: '租赁券',
  2: '购买券',
  3: '续租券'
}

const USE_TYPE_TEXT_MAP = {
  1: '全场通用',
  2: '指定商品可用'
}

const toNumber = (value, defaultValue = 0) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : defaultValue
}

const formatMoney = (value) => {
  const num = toNumber(value, NaN)
  if (!Number.isFinite(num)) return '0'
  return Number.isInteger(num) ? String(num) : num.toFixed(2)
}

const formatDate = (dateValue) => {
  if (!dateValue) return ''
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}

const formatDateRange = (startTime, endTime) => {
  const start = formatDate(startTime)
  const end = formatDate(endTime)
  if (start && end) return `${start}-${end}`
  return start || end || '长期有效'
}

const resolveCouponTimeText = (item) => {
  if (toNumber(item.isFixedUseTime) === 1 && (item.useStartTime || item.useEndTime)) {
    return formatDateRange(item.useStartTime, item.useEndTime)
  }
  if (item.receiveStartTime || item.receiveEndTime) {
    return formatDateRange(item.receiveStartTime, item.receiveEndTime)
  }
  if (toNumber(item.days) > 0) {
    return `领取后${toNumber(item.days)}天内有效`
  }
  return '长期有效'
}

const isCouponExpired = (item) => {
  if (toNumber(item.status) !== 1) return true
  const expireTime = item.useEndTime || item.receiveEndTime || item.endTime
  if (!expireTime) return false
  const timestamp = Date.parse(expireTime)
  if (!Number.isFinite(timestamp)) return false
  return timestamp < Date.now()
}

const buildCouponRules = (item) => {
  const minPrice = toNumber(item.minPrice)
  const rules = [
    minPrice > 0 ? `订单满${formatMoney(minPrice)}元可用` : '无门槛可用',
    `使用范围：${USE_TYPE_TEXT_MAP[toNumber(item.useType)] || '全场通用'}`
  ]

  if (toNumber(item.isLimit) === 1) {
    const totalCount = toNumber(item.totalCount)
    const remainCount = toNumber(item.lastTotal)
    rules.push(`剩余数量：${remainCount}/${totalCount}`)
  }

  if (toNumber(item.days) > 0) {
    rules.push(`有效期：领取后${toNumber(item.days)}天内`)
  } else if (item.useStartTime || item.useEndTime) {
    rules.push(`有效期：${formatDateRange(item.useStartTime, item.useEndTime)}`)
  }

  return rules
}

const mapMerchantCoupon = (item) => {
  const hasDiscount = item.discount !== null && item.discount !== undefined && Number(item.discount) > 0
  const amount = hasDiscount ? formatMoney(toNumber(item.discount) * 10) : formatMoney(item.money)

  return {
    id: item.id,
    status: isCouponExpired(item) ? 'expired' : 'active',
    amount,
    unit: hasDiscount ? '折' : '¥',
    condition: toNumber(item.minPrice) > 0 ? `满${formatMoney(item.minPrice)}元可用` : '无门槛可用',
    scopeText: USE_TYPE_TEXT_MAP[toNumber(item.useType)] || '全场通用',
    typeText: item.couponTypeText || COUPON_TYPE_TEXT_MAP[toNumber(item.couponType)] || '优惠券',
    name: item.name || '未命名优惠券',
    time: resolveCouponTimeText(item),
    expanded: false,
    rules: buildCouponRules(item),
    _raw: item
  }
}

const visibleCoupons = computed(() => {
  const status = currentTab.value === 0 ? 'active' : 'expired'
  return couponList.value.filter(item => item.status === status)
})

const ensureLogin = () => {
  if (authStore.isLoggedIn) {
    redirectingToLogin.value = false
    return true
  }
  if (redirectingToLogin.value) return false

  redirectingToLogin.value = true
  couponList.value = []
  uni.showToast({
    title: '请先登录',
    icon: 'none'
  })
  uni.redirectTo({
    url: `/pages-sub/user/auth/index?redirect=${encodeURIComponent('/pages-sub/ops/marketing-tools/index')}`
  })
  return false
}

const switchTab = index => {
  currentTab.value = index
}

const toggleExpand = id => {
  const target = couponList.value.find(item => item.id === id)
  if (target) target.expanded = !target.expanded
}

const fetchAllMerchantCoupons = async () => {
  if (loading.value) return
  if (!authStore.isLoggedIn) {
    couponList.value = []
    return
  }

  loading.value = true
  try {
    const pageSize = 100
    let pageNum = 1
    let total = 0
    const rows = []

    while (true) {
      const response = await getMerchantCouponList({
        pageNum,
        pageSize,
        orderByColumn: 'created_time',
        isAsc: 'desc'
      })
      if (response?.code && Number(response.code) !== 200) {
        throw new Error(response?.msg || '获取商家优惠券失败')
      }
      const pageRows = Array.isArray(response.rows) ? response.rows : []
      rows.push(...pageRows)
      total = toNumber(response.total)

      if (pageRows.length < pageSize) break
      if (total > 0 && rows.length >= total) break
      if (pageNum >= 50) break
      pageNum += 1
    }

    couponList.value = rows.map(mapMerchantCoupon)
  } catch (error) {
    console.error('[marketing-tools] 获取商家优惠券失败', error)
    uni.showToast({
      title: '加载优惠券失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

onShow(() => {
  if (!ensureLogin()) return
  fetchAllMerchantCoupons()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f6f7;
}

.tabs {
  height: 94rpx;
  background: #fff;
  display: flex;
  border-bottom: 1rpx solid #ededed;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.tab-text {
  font-size: 34rpx;
  color: #333;
}

.tab-item.active .tab-text {
  color: #1F82EC;
  font-weight: 500;
}

.tab-line {
  position: absolute;
  bottom: 8rpx;
  width: 54rpx;
  height: 6rpx;
  background-color: #1F82EC;
  border-radius: 3rpx;
}

.content {
  padding: 20rpx;
  box-sizing: border-box;
}

.loading-state,
.empty-state {
  min-height: 300rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 28rpx;
}

.coupon-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.coupon-card {
  background-color: #fff;
  border-radius: 20rpx;
  overflow: hidden;
}

.coupon-main {
  display: flex;
  min-height: 188rpx;
}

.coupon-left {
  width: 184rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #ff2f2f;
  flex-shrink: 0;
}

.coupon-amount {
  display: flex;
  align-items: baseline;
}

.amount-num {
  font-size: 58rpx;
  font-weight: 700;
  line-height: 1;
}

.amount-unit {
  font-size: 40rpx;
  margin-left: 2rpx;
  font-weight: 700;
}

.coupon-condition {
  margin-top: 8rpx;
  font-size: 24rpx;
  line-height: 1.25;
  text-align: center;
  padding: 0 10rpx;
}

.coupon-divider {
  width: 0;
  position: relative;
}

.divider-top,
.divider-bottom {
  position: absolute;
  width: 26rpx;
  height: 26rpx;
  background-color: #f5f6f7;
  border-radius: 50%;
  left: -13rpx;
  z-index: 1;
}

.divider-top {
  top: -13rpx;
}

.divider-bottom {
  bottom: -13rpx;
}

.divider-line {
  position: absolute;
  top: 18rpx;
  bottom: 18rpx;
  left: -1rpx;
  border-left: 1rpx dashed #eeeeee;
}

.coupon-right {
  flex: 1;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.coupon-name-row {
  display: flex;
  align-items: center;
}

.coupon-type {
  font-size: 44rpx;
  color: #ff2f2f;
  font-weight: 700;
}

.coupon-name {
  margin-top: 6rpx;
  font-size: 30rpx;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.coupon-time {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #999;
}

.coupon-footer {
  height: 62rpx;
  background-color: #eef3f8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16rpx;
}

.footer-left,
.footer-right {
  display: flex;
  align-items: center;
}

.dot {
  width: 8rpx;
  height: 8rpx;
  background-color: #1e4f88;
  border-radius: 50%;
  margin-right: 8rpx;
  flex-shrink: 0;
}

.footer-text {
  font-size: 24rpx;
  color: #1e4f88;
}

.expand-icon {
  width: 12rpx;
  height: 12rpx;
  border-right: 2rpx solid #1e4f88;
  border-bottom: 2rpx solid #1e4f88;
  margin-left: 10rpx;
  transform: rotate(45deg);
  transition: transform 0.2s;
}

.expand-icon.expanded {
  transform: rotate(-135deg);
  margin-top: 8rpx;
}

.coupon-details {
  padding: 12rpx 16rpx;
  background-color: #eef3f8;
}

.coupon-card.expired .coupon-main,
.coupon-card.expired .coupon-footer {
  filter: grayscale(100%);
  opacity: 0.75;
}

.details-expired {
  background-color: #f7f7f7;
}

.detail-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 6rpx;
}

.detail-item:last-child {
  margin-bottom: 0;
}

.detail-dot {
  margin-top: 12rpx;
}

.detail-text {
  font-size: 22rpx;
  color: #1e4f88;
  line-height: 1.6;
  flex: 1;
}

.details-expired .detail-text {
  color: #999;
}

.details-expired .dot {
  background-color: #999;
}

.bottom-space {
  height: 30rpx;
}
</style>
