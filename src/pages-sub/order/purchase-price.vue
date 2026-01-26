/**
 * 到期购买价页面
 * 职责：展示各期租期的到期购买价信息
 */
<template>
  <view class="purchase-price-page">
    <!-- 自定义导航栏 -->
    <view class="purchase-price-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="purchase-price-navbar-inner">
        <view class="purchase-price-navbar-back" @click="handleBack">
          <text class="purchase-price-navbar-back-icon">‹</text>
        </view>
        <text class="purchase-price-navbar-title">到期购买价</text>
        <view class="purchase-price-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="purchase-price-content">
      <!-- 表格 -->
      <view class="purchase-price-table">
        <!-- 表头 -->
        <view class="purchase-price-table-header">
          <view class="purchase-price-table-header-cell purchase-price-table-header-cell-left">
            <text class="purchase-price-table-header-text">租期</text>
          </view>
          <view class="purchase-price-table-header-cell purchase-price-table-header-cell-right">
            <text class="purchase-price-table-header-text">当期购买价</text>
          </view>
        </view>

        <!-- 表格内容 -->
        <view
          v-for="(item, index) in purchasePriceList"
          :key="index"
          class="purchase-price-table-row"
          :class="{ 'purchase-price-table-row-even': index % 2 === 1 }"
        >
          <view class="purchase-price-table-cell purchase-price-table-cell-left">
            <view class="purchase-price-table-period-wrapper">
              <text class="purchase-price-table-period">{{ item.period }}</text>
              <text class="purchase-price-table-date">{{ item.dateRange }}</text>
            </view>
          </view>
          <view class="purchase-price-table-cell purchase-price-table-cell-right">
            <text class="purchase-price-table-price">{{ item.price }}元</text>
          </view>
        </view>
      </view>

      <!-- 说明文字 -->
      <view class="purchase-price-description">
        <text class="purchase-price-description-text">
          <text class="purchase-price-description-line">到期购买价：租期全部到期后，购买该商品需要支付的金额。</text>
          <text class="purchase-price-description-line">当期购买价：在当前租期内，购买该商品需要支付的金额。</text>
          <text class="purchase-price-description-line">温馨提示：租金是根据租赁服务过程中产生的各项成本计算，包括当期采购成本、综合服务成本、折旧、仓储管理及配送、日常运营等多阶段成本。"到期购买价"是根据租用物二手市场价格趋势及市场表现综合而确定的。已付租金不能抵扣"到期购买价"。"到期购买价"与实付租金总和通常高于租用物官方或市场零售价。建议结合自身经济状况与需求，理性决策。</text>
          <text class="purchase-price-description-line">说明：实际支付的"到期购买价"金额可能会因订单是否使用优惠或续租时长等因素而有所浮动。具体支付的"到期购买价"金额以"到期购买价"页面显示的金额为准。</text>
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { navigateBack } from '@/utils/router'

const statusBarHeight = ref(0)

// 购买价数据（根据图片中的信息）
const purchasePriceList = ref([
  { period: '第一期', price: '4959.83', dateRange: '2026.01.21—2026.02.21' },
  { period: '第二期', price: '4635.66', dateRange: '2026.01.21—2026.02.21' },
  { period: '第三期', price: '4311.49', dateRange: '2026.01.21—2026.02.21' },
  { period: '第四期', price: '3987.32', dateRange: '2026.01.21—2026.02.21' },
  { period: '第五期', price: '3663.98', dateRange: '2026.01.21—2026.02.21' },
  { period: '第六期', price: '3338.98', dateRange: '2026.01.21—2026.02.21' },
  { period: '第七期', price: '3014.81', dateRange: '2026.01.21—2026.02.21' },
  { period: '第八期', price: '2690.64', dateRange: '2026.01.21—2026.02.21' },
  { period: '第九期', price: '2366.47', dateRange: '2026.01.21—2026.02.21' },
  { period: '第十期', price: '2042.30', dateRange: '2026.01.21—2026.02.21' },
  { period: '第十一期', price: '1718.13', dateRange: '2026.01.21—2026.02.21' },
  { period: '第十二期', price: '1394.00', dateRange: '2026.01.21—2026.02.21' },
])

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
</script>

<style lang="scss" scoped>
.purchase-price-page {
  min-height: 100vh;
  background-color: #F8F8F8;
}

.purchase-price-navbar {
  width: 100%;
  background: #ffffff;
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  border-bottom: 1rpx solid #F0F0F0;
}

.purchase-price-navbar-inner {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  position: relative;
}

.purchase-price-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.purchase-price-navbar-back-icon {
  font-size: 32px;
  color: #333333;
  font-weight: 300;
  line-height: 1;
}

.purchase-price-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18px;
  font-weight: 600;
  color: #333333;
  white-space: nowrap;
}

.purchase-price-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

.purchase-price-content {
  padding: 0 24rpx 24rpx 24rpx;
  padding-top: 12rpx;
}

.purchase-price-table {
  background: #ffffff;
  border-radius: 18rpx;
  overflow: hidden;
  margin: 0 0 32rpx 0;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.08);
  border: 1rpx solid #F0F0F0;
}

.purchase-price-table-header {
  display: flex;
  background-color: #EEEEEE;
  border-bottom: 1rpx solid #E8E8E8;
}

.purchase-price-table-header-cell {
  flex: 1;
  padding: 32rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 88rpx;
  position: relative;
  
  &:not(:last-child)::after {
    content: '';
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 1rpx;
    height: 60rpx;
    background-color: #E8E8E8;
  }
}

.purchase-price-table-header-cell-left {
  justify-content: center;
}

.purchase-price-table-header-cell-right {
  justify-content: center;
}

.purchase-price-table-header-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  letter-spacing: 0.5rpx;
  text-align: center;
}

.purchase-price-table-row {
  display: flex;
  border-bottom: 1rpx solid #F0F0F0;
  background-color: #ffffff;
  transition: background-color 0.2s;
  
  &:last-child {
    border-bottom: none;
  }
  
  &.purchase-price-table-row-even {
    background-color: #FAFAFA;
  }
  
  &:active {
    background-color: #F5F5F5;
  }
}

.purchase-price-table-cell {
  flex: 1;
  padding: 32rpx 24rpx;
  display: flex;
  align-items: center;
  min-height: 96rpx;
  position: relative;
  
  &:not(:last-child)::after {
    content: '';
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 1rpx;
    height: 60rpx;
    background-color: #E8E8E8;
  }
}

.purchase-price-table-cell-left {
  justify-content: center;
}

.purchase-price-table-cell-right {
  justify-content: center;
}

.purchase-price-table-period-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.purchase-price-table-period {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  letter-spacing: 0.5rpx;
  margin-bottom: 8rpx;
  line-height: 1.4;
  text-align: center;
}

.purchase-price-table-date {
  font-size: 24rpx;
  font-weight: 400;
  color: #333333;
  letter-spacing: 0.5rpx;
  line-height: 1.4;
  text-align: center;
}

.purchase-price-table-divider {
  display: none;
}

.purchase-price-table-price {
  font-size: 28rpx;
  font-weight: 500;
  color: #333333;
  letter-spacing: 0.5rpx;
  text-align: center;
}

.purchase-price-description {
  background: #F8F8F8;
  padding: 32rpx;
}

.purchase-price-description-item {
  margin-bottom: 24rpx;
  
  &:last-of-type {
    margin-bottom: 0;
  }
}

.purchase-price-description-label {
  font-size: 26rpx;
  font-weight: 400;
  color: #333333;
  margin-right: 8rpx;
  line-height: 1.8;
}

.purchase-price-description-text {
  font-size: 26rpx;
  color: #999;
  line-height: 1.8;
  display: block;
  text-align: left;
}

.purchase-price-description-line {
  display: block;
  text-align: left;
  margin-bottom: 0;
}

.purchase-price-description-tips {
  margin-top: 32rpx;
  padding-top: 0;
  border-top: none;
}

.purchase-price-description-tips-title {
  font-size: 26rpx;
  font-weight: 400;
  color: #333333;
  display: block;
  margin-bottom: 16rpx;
  line-height: 1.8;
}

.purchase-price-description-tips-text {
  font-size: 26rpx;
  color: #333333;
  line-height: 1.8;
  display: block;
  margin-bottom: 12rpx;
  text-align: justify;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.purchase-price-description-note {
  margin-top: 32rpx;
  padding-top: 0;
  border-top: none;
}

.purchase-price-description-note-title {
  font-size: 26rpx;
  font-weight: 400;
  color: #333333;
  display: block;
  margin-bottom: 16rpx;
  line-height: 1.8;
}

.purchase-price-description-note-text {
  font-size: 26rpx;
  color: #333333;
  line-height: 1.8;
  display: block;
  margin-bottom: 12rpx;
  text-align: justify;
  
  &:last-child {
    margin-bottom: 0;
  }
}
</style>
