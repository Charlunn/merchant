<template>
  <view class="coupon-page">
    <!-- 自定义导航栏 -->
    <view class="coupon-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="coupon-navbar-inner">
        <view class="coupon-navbar-back" @click="handleBack">
          <text class="coupon-navbar-back-icon">‹</text>
        </view>
        <text class="coupon-navbar-title">优惠券</text>
        <view class="coupon-navbar-placeholder"></view>
      </view>
    </view>
    
    <!-- 标签导航 -->
    <view class="coupon-tabs-container" :style="{ top: (statusBarHeight + 44) + 'px' }">
        <view class="coupon-tabs">
          <view
            v-for="(tab, index) in tabs"
            :key="tab.key || index"
            class="coupon-tab"
            :class="{ 'coupon-tab-active': activeTab === tab.key }"
            @click="handleTabClick(tab)"
          >
            <text class="coupon-tab-text">{{ tab.label }}</text>
            <view class="coupon-tab-line" v-if="activeTab === tab.key"></view>
          </view>
        </view>
    </view>
    
    <!-- 占位，防止内容被fixed元素遮挡 -->
    <view :style="{ height: (statusBarHeight + 44 + 44) + 'px' }"></view>

    <!-- 优惠券列表 -->
    <view class="coupon-list">
      <view class="coupon-item" v-for="(item, index) in filteredCoupons" :key="item.id">
        <view class="coupon-content-wrapper">
            <!-- 上半部分：主要信息 -->
            <view class="coupon-main">
              <image class="coupon-bg" src="/static/mine/coupon/couponbackground.png" mode="scaleToFill"></image>
              <!-- 左侧：金额/折扣 -->
              <view class="coupon-left">
                <view class="coupon-value-wrapper">
                    <text class="coupon-currency" v-if="item.type === 'amount'">¥</text>
                    <text class="coupon-value">{{ item.value }}</text>
                    <text class="coupon-unit" v-if="item.type === 'discount'">折</text>
                </view>
                <text class="coupon-condition">{{ item.condition }}</text>
              </view>

              <!-- 右侧：详情 -->
              <view class="coupon-right">
                <view class="coupon-info">
                    <text class="coupon-title">{{ item.title }}</text>
                    <text class="coupon-validity">{{ item.validity }}</text>
                </view>
                <button class="use-btn">去使用</button>
              </view>

              <!-- 右上角角标 -->
              <view class="coupon-ribbon-wrapper">
                  <view class="coupon-ribbon" :class="getTagClass(item.category)">
                      <text class="coupon-ribbon-text">{{ item.categoryText }}</text>
                  </view>
              </view>
            </view>
            
            <!-- 下半部分：说明 -->
            <view class="coupon-footer">
                <view class="coupon-footer-header" @click="toggleExpand(index)">
                    <text class="coupon-limit-text">● 指定商品可用</text>
                    <view class="coupon-expand-btn">
                        <text>其他说明</text>
                        <view class="expand-icon" :class="{ 'expanded': item.expanded }"></view>
                    </view>
                </view>
                
                <view class="coupon-rules" v-if="item.expanded">
                    <view class="rule-item" v-for="(rule, rIndex) in item.rules" :key="rIndex">
                        <text>● {{ rule }}</text>
                    </view>
                </view>
            </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { navigateBack } from '@/utils/router'

const statusBarHeight = ref(0)
const activeTab = ref('all')

const tabs = ref([
  { key: 'all', label: '全部' },
  { key: 'rental', label: '租赁券' },
  { key: 'purchase', label: '购买券' },
  { key: 'renewal', label: '续租券' }
])

// 模拟数据
const allCoupons = ref([
    {
        id: 1,
        type: 'discount', // discount or amount
        value: '9.5',
        condition: '续租满180天可用',
        title: '苹果手机专属续租租金券',
        validity: '距到期时间仅剩9小时',
        category: 'renewal', // rental, purchase, renewal
        categoryText: '续租券',
        expanded: false,
        rules: [
            '此优惠券应在券面标示或/及系统提示的有效期内使用，过期则自动作废；',
            '此优惠券只可抵扣下单租金；即此优惠券不可抵扣续租租金、运费等，亦不可用于兑换现金，不可找零等；',
            '此优惠券不支持拆分使用，且不能叠加平台其他优惠进行使用；',
            '此优惠券实际可抵扣的金额，以订单详情页显示的优惠金额为准；对于已优惠部分的金额，不可开具发票；',
            '若租赁方案中存在不可使用此优惠券的限制，即使满足其他使用条件，只要此券无法使用，即视为该限制生效；',
            '此优惠券一经使用，且若订单未取消，任何情况均无法退回；',
            '如用户通过非法手段获取、使用此优惠券，租赁平台有权直接取消或限制用户参与相关优惠活动的资格，并保留追究用户相关法律责任的权利',
            '租赁平台对此优惠券拥有最终的解释权。'
        ]
    },
    {
        id: 2,
        type: 'discount',
        value: '9.5',
        condition: '续租满180天可用',
        title: '苹果手机专属续租租金券金...',
        validity: '有效期至2026.03.31 23:59',
        category: 'purchase',
        categoryText: '购买券',
        expanded: false, // 默认展开第二个演示效果
        rules: [
            '1.此优惠券应在券面标示或/及系统提示的有效期内使用，过期则自动作废；',
            '2.此优惠券只可抵扣下单租金；即此优惠券不可抵扣续租租金、运费等，亦不可用于兑换现金，不可找零等；',
            '3.此优惠券不支持拆分使用，且不能叠加平台其他优惠进行使用；',
            '4.此优惠券实际可抵扣的金额，以订单详情页显示的优惠金额为准；对于已优惠部分的金额，不可开具发票；',
            '5.若租赁方案中存在不可使用此优惠券的限制，即使满足其他使用条件，只要此券无法使用，即视为该限制生效；',
            '6.此优惠券一经使用，且若订单未取消，任何情况均无法退回；',
            '7.如用户通过非法手段获取、使用此优惠券，租赁平台有权直接取消或限制用户参与相关优惠活动的资格，并保留追究用户相关法律责任的权利',
            '8.租赁平台对此优惠券拥有最终的解释权。'
        ]
    },
    {
        id: 3,
        type: 'amount',
        value: '3000',
        condition: '满10000元可用',
        title: '苹果手机专属续租租金券',
        validity: '距到期时间仅剩9小时',
        category: 'renewal',
        categoryText: '续租券',
        expanded: false,
        rules: [
            '1.此优惠券应在券面标示或/及系统提示的有效期内使用，过期则自动作废；',
            '2.此优惠券只可抵扣下单租金；即此优惠券不可抵扣续租租金、运费等，亦不可用于兑换现金，不可找零等；',
            '3.此优惠券不支持拆分使用，且不能叠加平台其他优惠进行使用；',
            '4.此优惠券实际可抵扣的金额，以订单详情页显示的优惠金额为准；对于已优惠部分的金额，不可开具发票；',
            '5.若租赁方案中存在不可使用此优惠券的限制，即使满足其他使用条件，只要此券无法使用，即视为该限制生效；',
            '6.此优惠券一经使用，且若订单未取消，任何情况均无法退回；',
            '7.如用户通过非法手段获取、使用此优惠券，租赁平台有权直接取消或限制用户参与相关优惠活动的资格，并保留追究用户相关法律责任的权利',
            '8.租赁平台对此优惠券拥有最终的解释权。'
        ]
    },
    {
        id: 4,
        type: 'amount',
        value: '50',
        condition: '满500元可用',
        title: '全场通用租赁优惠券',
        validity: '有效期至2026.12.31',
        category: 'rental',
        categoryText: '租赁券',
        expanded: false,
        rules: [
            '1.此优惠券应在券面标示或/及系统提示的有效期内使用，过期则自动作废；',
            '2.此优惠券只可抵扣下单租金；即此优惠券不可抵扣续租租金、运费等，亦不可用于兑换现金，不可找零等；',
            '3.此优惠券不支持拆分使用，且不能叠加平台其他优惠进行使用；',
            '4.此优惠券实际可抵扣的金额，以订单详情页显示的优惠金额为准；对于已优惠部分的金额，不可开具发票；',
            '5.若租赁方案中存在不可使用此优惠券的限制，即使满足其他使用条件，只要此券无法使用，即视为该限制生效；',
            '6.此优惠券一经使用，且若订单未取消，任何情况均无法退回；',
            '7.如用户通过非法手段获取、使用此优惠券，租赁平台有权直接取消或限制用户参与相关优惠活动的资格，并保留追究用户相关法律责任的权利',
            '8.租赁平台对此优惠券拥有最终的解释权。'
        ]
    }
])

const filteredCoupons = computed(() => {
    if (activeTab.value === 'all') {
        return allCoupons.value
    }
    return allCoupons.value.filter(c => c.category === activeTab.value)
})

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})

const handleBack = () => {
  navigateBack()
}

const handleTabClick = (tab) => {
  activeTab.value = tab.key
}

const toggleExpand = (index) => {
    // 因为filteredCoupons是计算属性，直接修改可能有问题，这里我们找到原始数据进行修改
    // 或者简单点，我们假设index对应的是当前显示的列表
    const item = filteredCoupons.value[index]
    item.expanded = !item.expanded
}

const getTagClass = (category) => {
    // 可以根据不同类型返回不同样式，目前看起来都差不多是红色
    return 'tag-red'
}
</script>

<style lang="scss" scoped>
.coupon-page {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding-bottom: 40rpx;
}

.coupon-navbar {
  background-color: var(--c-bg-primary, #ffffff);
  width: 100%;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
  transform: translateZ(0); /* 防止页面滚动或内容变化时抖动 */
}

.coupon-navbar-inner {
  display: flex;
  align-items: center;
  height: 56px; /* 标准导航栏高度 */
  padding: 0 32rpx;
  position: relative;
  justify-content: space-between;
}

.coupon-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-shrink: 0;
  cursor: pointer;
  position: absolute;
  left: 16px;
}

.coupon-navbar-back-icon {
  font-size: 32px;
  color: #333333;
  line-height: 1;
}

.coupon-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  white-space: nowrap;
}

.coupon-navbar-placeholder {
    width: 44px;
}

.coupon-tabs-container {
    position: fixed;
    left: 0;
    width: 100%;
    z-index: 99;
    background-color: #ffffff;
    transform: translateZ(0); /* 防止页面滚动或内容变化时抖动 */
}

.coupon-tabs {
  display: flex;
  justify-content: space-around;
  height: 44px;
  align-items: center;
}

.coupon-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: relative;
  padding: 0 10rpx;
}

.coupon-tab-text {
  font-size: 14px;
  color: #666666;
}

.coupon-tab-active .coupon-tab-text {
  color: #ff5500; /* 橙色高亮 */
  font-weight: 500;
}

.coupon-tab-line {
    position: absolute;
    bottom: 6px;
    width: 20px;
    height: 3px;
    background-color: #ff5500;
    border-radius: 2px;
}

.coupon-list {
  padding: 24rpx;
}

.coupon-item {
  position: relative;
  margin-bottom: 24rpx;
  border-radius: 16rpx;
  overflow: hidden; /* 保证圆角 */
  background-color: transparent; /* 背景色由子元素决定 */
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.05);
  /* 移除容器级硬件加速，防止高度变化时导致页面抖动 */
  /* transform: translateZ(0); */
}

.coupon-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
}

.coupon-content-wrapper {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
}

.coupon-main {
    display: flex;
    justify-content: space-between;
    padding: 30rpx 24rpx;
    position: relative;
    /* 背景图已覆盖，此处透明 */
    background-color: transparent;
    /* 防止内容被裁切 */
    padding-bottom: 10rpx; 
    /* 将硬件加速应用在内容固定的上半部分，保持清晰度 */
    transform: translateZ(0);
}
.coupon-left {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 168rpx;
    flex-shrink: 0;
    border-right: 1px dashed #eee;
    margin-right: 20rpx;
    position: relative;
    z-index: 1;
}

.coupon-value-wrapper {
    display: flex;
    align-items: baseline;
    color: #e60012;
}

.coupon-currency {
    font-size: 32rpx;
    font-weight: bold;
}

.coupon-value {
    font-size: 56rpx;
    font-weight: bold;
    line-height: 1;
}

.coupon-unit {
    font-size: 32rpx;
    font-weight: bold;
}

.coupon-condition {
    font-size: 24rpx;
    color: #e60012;
    margin-top: 10rpx;
    text-align: center;
    width: 150rpx; /* 或 100% */
    max-width: 200rpx; /* 限制最大宽度 */
}

.coupon-right {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-right: 40rpx; /* 稍微减少一点，因为角标是绝对定位的 */
    position: relative;
    z-index: 1;
    margin-left: 20rpx;
    margin-bottom: 15rpx;
}

.coupon-title {
    font-size: 30rpx;
    color: #333;
    font-weight: 500;
    margin-bottom: 1rpx;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    line-height: 1.3;
    overflow: hidden;
}

.coupon-validity {
    font-size: 22rpx;
    color: #999;
    margin-bottom: 20rpx;
}

.use-btn {
    background-color: #e60012;
    color: #fff;
    font-size: 26rpx;
    border-radius: 30rpx;
    padding: 0 40rpx;
    height: 56rpx;
    line-height: 56rpx;
    margin: 10rpx;
    align-self: center; 
    width: 220rpx;
    position: relative;
    top: 10rpx; 
}

/* 右上角角标 - Ribbon 样式 */
.coupon-ribbon-wrapper {
    position: absolute;
    top: 0;
    right: 0;
    width: 120rpx;
    height: 120rpx;
    overflow: hidden;
    pointer-events: none;
    z-index: 2;
}

.coupon-ribbon {
    position: absolute;
    top: 18rpx;
    right: -50rpx;
    width: 180rpx;
    height: 40rpx;
    background-color: #e60012;
    transform: rotate(45deg);
    display: flex;
    align-items: center;
    justify-content: center;
    transform-origin: center;
}

.coupon-ribbon-text {
    color: #fff;
    font-size: 22rpx;
    font-weight: 500;
}

.coupon-footer {
    position: relative;
    background-color: rgba(251, 110, 25, 0.05);
    background-size: 51% 100%;
    background-repeat: no-repeat;
    padding: 10rpx 10rpx 10rpx 10rpx;
    font-size: 22rpx;
    color: #999;
}

.coupon-footer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 10rpx;
}

.coupon-limit-text {
    color: #7B3206; /* 棕色 */
    font-weight: 500;
}

.coupon-expand-btn {
    display: flex;
    align-items: center;
    color: #7B3206;
}

.expand-icon {
    width: 14rpx;
    height: 14rpx;
    border-right: 2rpx solid #7B3206;
    border-bottom: 2rpx solid #7B3206;
    transform: rotate(45deg);
    margin-left: 10rpx;
    margin-bottom: 6rpx;
    transition: transform 0.3s;
    backface-visibility: hidden; /* 防止旋转时模糊 */
    transform-style: preserve-3d;
}

.expand-icon.expanded {
    transform: rotate(225deg);
    margin-bottom: -6rpx;
}

.coupon-rules {
    padding-top: 10rpx;
    border-top: 1px rgba(123, 50, 6, 0.1); /* 浅棕色分割线 */
}

.rule-item {
    margin-bottom: 8rpx;
    line-height: 1.4;
    color: #7B3206;
    opacity: 0.8;
}
</style>
