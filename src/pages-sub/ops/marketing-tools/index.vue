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
      <view class="coupon-list">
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
              <text class="coupon-time">领取时间：{{ coupon.time }}</text>
            </view>
          </view>

          <view class="coupon-footer" @click="toggleExpand(coupon.id)">
            <view class="footer-left">
              <view class="dot"></view>
              <text class="footer-text">指定商品可用</text>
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
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'

const currentTab = ref(0)

const couponList = ref([
  {
    id: 1,
    status: 'active',
    amount: '9.5',
    unit: '折',
    condition: '续租满180天可用',
    typeText: '租赁券',
    name: '苹果手机专属续租租金券',
    time: '2026.1.22-2026.2.22',
    expanded: false,
    rules: ['仅限指定商品使用'],
  },
  {
    id: 2,
    status: 'active',
    amount: '9.5',
    unit: '折',
    condition: '续租满180天可用',
    typeText: '购买券',
    name: '苹果手机专属续租租金券金...',
    time: '2026.1.22-2026.2.22',
    expanded: true,
    rules: [
      '此优惠券应在券面标示及系统提示的有效期内使用，过期则自动作废；',
      '此优惠券只可抵扣下单租金，即此优惠券不可抵扣续租租金、运费等，亦不可用于兑换现金，不可找零等；',
      '此优惠券不支持拆分使用，且不能叠加平台其他优惠进行使用；',
      '此优惠券实际可抵扣的金额，以订单详情页显示的优惠金额为准，对于已优惠部分的金额，不可开具发票；',
      '若租赁方案中存在不可使用此优惠券的限制，即使满足其他使用条件，只要此券无法使用，即视为该限制生效；',
      '此优惠券一经使用，且若订单未取消，任何情况下无法退回；',
      '如用户通过非法手段获取、使用此优惠券，租赁平台有权直接取消或限制用户参与相关优惠活动的资格，并保留追究用户相关法律责任的权利；',
      '租赁平台对此优惠券拥有最终的解释权。',
    ],
  },
  {
    id: 3,
    status: 'expired',
    amount: '9.5',
    unit: '折',
    condition: '续租满180天可用',
    typeText: '租赁券',
    name: '苹果手机专属续租租金券',
    time: '2026.1.22-2026.2.22',
    expanded: false,
    rules: ['仅限指定商品使用'],
  },
  {
    id: 4,
    status: 'expired',
    amount: '3000',
    unit: '¥',
    condition: '满10000元可用',
    typeText: '续租券',
    name: '苹果手机专属续租租金券',
    time: '2026.1.22-2026.2.22',
    expanded: false,
    rules: ['仅限指定商品使用'],
  },
])

const visibleCoupons = computed(() => {
  const status = currentTab.value === 0 ? 'active' : 'expired'
  return couponList.value.filter(item => item.status === status)
})

const switchTab = index => {
  currentTab.value = index
}

const toggleExpand = id => {
  const target = couponList.value.find(item => item.id === id)
  if (target) target.expanded = !target.expanded
}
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
