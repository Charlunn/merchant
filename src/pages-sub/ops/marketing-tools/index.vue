<template>
  <view class="page">
    <!-- Header -->
    <view class="header" :style="{ paddingTop: safeTop + 'px' }">
      <view class="nav-bar">
        <view class="back-btn" @click="handleBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="title">营销工具</text>
      </view>
    </view>

    <!-- Tabs -->
    <view class="tabs" :style="{ top: (safeTop + 44) + 'px' }">
      <view class="tab-item" :class="{ active: currentTab === 0 }" @click="switchTab(0)">
        <text class="tab-text">生效中</text>
        <view class="tab-line" v-if="currentTab === 0"></view>
      </view>
      <view class="tab-item" :class="{ active: currentTab === 1 }" @click="switchTab(1)">
        <text class="tab-text">已过期</text>
        <view class="tab-line" v-if="currentTab === 1"></view>
      </view>
    </view>

    <!-- Content -->
    <scroll-view scroll-y class="content" :style="{ marginTop: (safeTop + 88) + 'px' }">
      <view class="coupon-list">
        <view 
          class="coupon-card" 
          v-for="(coupon, index) in couponList" 
          :key="index"
          :class="{ 'expired': currentTab === 1 }"
        >
          <view class="coupon-main">
            <!-- Left Side -->
            <view class="coupon-left">
              <view class="coupon-amount">
                <text class="amount-num">{{ coupon.amount }}</text>
                <text class="amount-unit" v-if="coupon.unit">{{ coupon.unit }}</text>
              </view>
              <text class="coupon-condition">{{ coupon.condition }}</text>
            </view>
            
            <!-- Divider -->
            <view class="coupon-divider">
              <view class="divider-top"></view>
              <view class="divider-line"></view>
              <view class="divider-bottom"></view>
            </view>

            <!-- Right Side -->
            <view class="coupon-right">
              <view class="coupon-info">
                <view class="coupon-name-row">
                  <text class="coupon-type" :class="coupon.typeClass">{{ coupon.typeText }}</text>
                </view>
                <text class="coupon-name">{{ coupon.name }}</text>
                <text class="coupon-time">领取时间：{{ coupon.time }}</text>
              </view>
            </view>
          </view>
          
          <!-- Bottom Bar -->
          <view class="coupon-footer" @click="toggleExpand(index)">
            <view class="footer-left">
              <view class="dot"></view>
              <text class="footer-text">指定商品可用</text>
            </view>
            <view class="footer-right">
              <text class="footer-text">其他说明</text>
              <text class="expand-icon" :class="{ expanded: coupon.expanded }">›</text>
            </view>
          </view>
          
          <!-- Expanded Content -->
          <view class="coupon-details" v-if="coupon.expanded" :class="{ 'details-active': currentTab === 0, 'details-expired': currentTab === 1 }">
            <view class="detail-item" v-for="(rule, rIndex) in coupon.rules" :key="rIndex">
              <view class="dot" :class="{ 'dot-active': currentTab === 0, 'dot-expired': currentTab === 1 }"></view>
              <text class="detail-text" :class="{ 'text-active': currentTab === 0, 'text-expired': currentTab === 1 }">{{ rule }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { navigateBack } from '@/utils/router'

const safeTop = ref(0)
const currentTab = ref(0) // Default to "Active"

const couponList = ref([
  {
    amount: '9.5',
    unit: '折',
    condition: '续租满180天可用',
    typeText: '租赁券',
    typeClass: 'rental',
    name: '苹果手机专属续租租金券',
    time: '2026.1.22-2026.2.22',
    expanded: false,
    rules: [
      '此优惠券应在券面标示或/及系统提示的有效期内使用，过期则自动作废；',
      '此优惠券只可抵扣下单租金;即此优惠券不可抵扣续租租金、运费等，亦不可用于兑换现金，不可找零等；',
      '此优惠券不支持拆分使用，且不能叠加平台其他优惠进行使用；',
      '此优惠券实际可抵扣的金额，以订单详情页显示的优惠金额为准；对于已优惠部分的金额，不可开具发票；',
      '若租赁方案中存在不可使用此优惠券的限制，即使满足其他使用条件，只要此券无法使用，即视为该限制生效；',
      '此优惠券一经使用，且若订单未取消，任何情况均无法退回；',
      '如用户通过非法手段获取、使用此优惠券，租赁平台有权直接取消或限制用户参与相关优惠活动的资格，并保留追究用户相关法律责任的权利',
      '租赁平台对此优惠券拥有最终的解释权。'
    ]
  },
  {
    amount: '9.5',
    unit: '折',
    condition: '续租满180天可用',
    typeText: '购买券',
    typeClass: 'buy',
    name: '苹果手机专属续租租金券金...',
    time: '2026.1.22-2026.2.22',
    expanded: true, // Default expanded as per second item in screenshot
    rules: [
      '此优惠券应在券面标示或/及系统提示的有效期内使用，过期则自动作废；',
      '此优惠券只可抵扣下单租金;即此优惠券不可抵扣续租租金、运费等，亦不可用于兑换现金，不可找零等；',
      '此优惠券不支持拆分使用，且不能叠加平台其他优惠进行使用；',
      '此优惠券实际可抵扣的金额，以订单详情页显示的优惠金额为准；对于已优惠部分的金额，不可开具发票；',
      '若租赁方案中存在不可使用此优惠券的限制，即使满足其他使用条件，只要此券无法使用，即视为该限制生效；',
      '此优惠券一经使用，且若订单未取消，任何情况均无法退回；',
      '如用户通过非法手段获取、使用此优惠券，租赁平台有权直接取消或限制用户参与相关优惠活动的资格，并保留追究用户相关法律责任的权利',
      '租赁平台对此优惠券拥有最终的解释权。'
    ]
  },
  {
    amount: '¥ 3000',
    unit: '',
    condition: '满10000元可用',
    typeText: '续租券',
    typeClass: 'rental',
    name: '苹果手机专属续租租金券',
    time: '2026.1.22-2026.2.22',
    expanded: false,
    rules: [
      '指定商品可用'
    ]
  }
])

const handleBack = () => {
  navigateBack()
}

const switchTab = (index) => {
  currentTab.value = index
}

const toggleExpand = (index) => {
  couponList.value[index].expanded = !couponList.value[index].expanded
}

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync()
  const safeArea = systemInfo.safeArea
  if (safeArea) {
    safeTop.value = safeArea.top || systemInfo.statusBarHeight || 0
  } else {
    safeTop.value = systemInfo.statusBarHeight || 0
  }
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f6f7;
}

.header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  z-index: 100;
  /* Removed border-bottom to match screenshot seamless look with tabs */
}

.nav-bar {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.back-btn {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 28px;
  color: #333;
  font-weight: 400;
}

.title {
  font-size: 17px;
  font-weight: 500;
  color: #333;
}

.tabs {
  position: fixed;
  left: 0;
  width: 100%;
  height: 44px;
  background-color: #fff;
  display: flex;
  z-index: 99;
}

.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  flex-direction: column;
}

.tab-text {
  font-size: 15px;
  color: #999; /* Inactive color */
}

.tab-item.active .tab-text {
  color: #3388ff; /* Active blue color */
  font-weight: 500;
}

.tab-line {
  position: absolute;
  bottom: 0;
  width: 24px;
  height: 3px;
  background-color: #3388ff;
  border-radius: 2px;
}

.content {
  padding: 12px;
  box-sizing: border-box;
}

.coupon-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.coupon-card {
  background-color: #fff;
  border-radius: 12px;
  overflow: hidden;
  /* Removed shadow to look cleaner like screenshot */
}

.coupon-main {
  display: flex;
  height: 110px; /* Slightly taller */
  position: relative;
}

.coupon-left {
  width: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #ff4d4f;
  position: relative;
}

.coupon-amount {
  display: flex;
  align-items: baseline;
  justify-content: center;
}

.amount-num {
  font-size: 32px; /* Larger */
  font-weight: bold;
  line-height: 1;
}

.amount-unit {
  font-size: 14px;
  font-weight: bold;
  margin-left: 2px;
}

.coupon-condition {
  font-size: 12px;
  margin-top: 6px;
  text-align: center;
  padding: 0 8px;
  line-height: 1.2;
  transform: scale(0.9); /* Slightly smaller appearance */
}

/* Custom Divider with Circles */
.coupon-divider {
  width: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.divider-top, .divider-bottom {
  position: absolute;
  width: 16px;
  height: 16px;
  background-color: #f5f6f7; /* Matches page bg */
  border-radius: 50%;
  left: -8px;
  z-index: 10;
}

.divider-top {
  top: -8px;
}

.divider-bottom {
  bottom: -8px;
}

.divider-line {
  position: absolute;
  top: 10px;
  bottom: 10px;
  left: -1px;
  border-left: 1px dashed #eee; /* Thinner dashed line */
  width: 0;
}

.coupon-right {
  flex: 1;
  padding: 16px 16px 16px 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0; /* Fix flex overflow */
}

.coupon-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.coupon-name-row {
  display: flex;
  align-items: center;
}

.coupon-type {
  font-size: 15px;
  font-weight: bold;
  display: block;
}

.coupon-type.rental {
  color: #ff4d4f;
}

.coupon-type.buy {
  color: #ff4d4f;
}

.coupon-name {
  font-size: 14px;
  color: #333;
  font-weight: 400;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.coupon-time {
  font-size: 12px;
  color: #999;
}

.coupon-footer {
  height: 40px;
  background-color: #EEF3F8; /* Very light gray */
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  cursor: pointer;
  border-top: 1rpx dashed #eee; /* Optional subtle separator */
}

.footer-left, .footer-right {
  display: flex;
  align-items: center;
}

.dot {
  width: 3px;
  height: 3px;
  background-color: #999;
  border-radius: 50%;
  margin-right: 6px;
}

.footer-text {
  font-size: 12px;
  color: #666;
}

.expand-icon {
  font-size: 14px;
  color: #999;
  margin-left: 4px;
  transition: transform 0.3s;
  transform: rotate(90deg);
}

.expand-icon.expanded {
  transform: rotate(-90deg); /* Arrow up */
}

.coupon-details {
  padding: 12px 16px;
  background-color: #fafafa;
}

.details-active {
  background-color: #EEF3F8;
}

.details-active .detail-text {
  color: #0B437F;
}

.details-active .dot {
  background-color: #fff;
}

/* Expired styles applied to the whole card except details which has its own style */
.coupon-card.expired .coupon-main,
.coupon-card.expired .coupon-footer {
  filter: grayscale(100%);
  opacity: 0.6;
}

.details-expired {
  /* No extra filter needed if just background is gray, but if text needs to be gray too */
  background-color: #fafafa;
}

.detail-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 8px;
}

.detail-item:last-child {
  margin-bottom: 0;
}

.detail-item .dot {
  margin-top: 6px; /* Align with text */
  flex-shrink: 0;
  background-color: #999;
}

.detail-item .dot.dot-active {
  background-color: #fff;
}

.detail-text {
  font-size: 12px;
  color: #666;
  line-height: 1.6;
  flex: 1;
  text-align: justify;
}

// .detail-text.text-active {
//   color: #fff;
// }

.details-expired .detail-text {
  color: #999;
}
</style>
