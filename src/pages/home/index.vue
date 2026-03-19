<template>
  <!-- Header -->
    <view class="work-navbar" :style="{ paddingTop: `${statusBarHeight}px` }">
      <view class="work-navbar-inner">
        <text class="work-navbar-title">工作台</text>
      </view>
    </view>
  <view class="work-navbar-placeholder" :style="{ height: `calc(${statusBarHeight}px + 88rpx)` }" />
  <view class="page">
    

    <!-- Stats Cards -->
    <view class="stats-cards">
      <view class="card blue">
        <text class="label">今日成交额</text>
        <text class="value">¥{{ formatMoney(workbenchData.todayRevenueAmount) }}</text>
      </view>
      <view class="card red">
        <text class="label">今日订单量</text>
        <text class="value">{{ formatCount(workbenchData.todayOrderCount) }}</text>
      </view>
      <view class="card orange">
        <text class="label">今日退款额</text>
        <text class="value">¥{{ formatMoney(workbenchData.todayRefundAmount) }}</text>
      </view>
    </view>

    <!-- Action Grid -->
    <view class="action-grid">
      <view class="action-item" @click="navigateToStoreProduct">
        <image class="action-icon" src="/static/merchant/home/action-store-product.png" mode="aspectFit" />
        <text class="action-text">店铺商品</text>
      </view>
      <view class="action-item" @click="navigateToMarketingTools">
        <image class="action-icon" src="/static/merchant/home/action-marketing-tools.png" mode="aspectFit" />
        <text class="action-text">营销工具</text>
      </view>
      <view class="action-item" @click="navigateToStoreRevenue">
        <image class="action-icon" src="/static/merchant/home/action-store-revenue.png" mode="aspectFit" />
        <text class="action-text">店铺营收</text>
      </view>
      <view class="action-item" @click="navigateToFinancial">
        <image class="action-icon" src="/static/merchant/home/action-financial-management.png" mode="aspectFit" />
        <text class="action-text">财务管理</text>
      </view>
    </view>

    <!-- Store Data -->
    <view class="data-section">
      <view class="section-title">店铺数据</view>
      <view class="data-grid">
        <view class="data-item" v-for="item in dataMetrics" :key="item.key">
          <text class="data-value">{{ item.value }}</text>
          <text class="data-label">{{ item.label }}</text>
        </view>
      </view>
    </view>

    <!-- Notifications -->
    <view class="notifications">
      <view class="notification-item">
        <image class="notification-icon" src="/static/merchant/common/notice-dot.png" mode="aspectFit" />
        <view class="notification-content">
          <text class="notification-title">新订单通知</text>
          <text class="notification-desc">您有一条新的租赁订单消息请前往后台处理</text>
        </view>
      </view>
      <view class="notification-item">
        <image class="notification-icon" src="/static/merchant/common/notice-dot.png" mode="aspectFit" />
        <view class="notification-content">
          <text class="notification-title">新订单通知</text>
          <text class="notification-desc">您有一条退租订单消息请前往后台处理</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, onMounted} from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useAuthStore } from '@/store/auth'
import { fetchWorkbenchData, normalizeWorkbenchData } from '@/services/workbench'
const statusBarHeight = ref(0)
const authStore = useAuthStore()
const workbenchData = ref(normalizeWorkbenchData())
const promptedLoginOnHome = ref(false)

const formatMoney = (value) => {
  const num = Number(value)
  return Number.isFinite(num) ? num.toFixed(2) : '0.00'
}

const formatCount = (value) => {
  const num = Number(value)
  if (!Number.isFinite(num)) return '0'
  return String(Math.max(0, Math.round(num)))
}

const storeName = computed(() => {
  if (workbenchData.value.merchantName) {
    return `Hi,${workbenchData.value.merchantName}`
  }
  return 'Hi,商家工作台'
})

const locationText = computed(() => {
  if (workbenchData.value.contactPhone) {
    const contactPerson = workbenchData.value.contactPerson || '店铺联系人'
    return `${contactPerson} ${workbenchData.value.contactPhone}`
  }
  return authStore.isLoggedIn ? '请完善店铺联系信息' : '登录后展示店铺数据'
})

const dataMetrics = computed(() => {
  return [
    {
      key: 'totalRevenueAmount',
      label: '成交金额',
      value: `¥${formatMoney(workbenchData.value.totalRevenueAmount)}`
    },
    {
      key: 'totalOrderCount',
      label: '成交订单数',
      value: formatCount(workbenchData.value.totalOrderCount)
    },
    {
      key: 'totalCustomerCount',
      label: '成交人数',
      value: formatCount(workbenchData.value.totalCustomerCount)
    },
    {
      key: 'totalVisitorCount',
      label: '商品访客数',
      value: formatCount(workbenchData.value.totalVisitorCount)
    },
    {
      key: 'totalRefundAmount',
      label: '退款金额',
      value: `¥${formatMoney(workbenchData.value.totalRefundAmount)}`
    },
    {
      key: 'refundOrderCount',
      label: '退款订单数',
      value: formatCount(workbenchData.value.refundOrderCount)
    }
  ]
})

const loadWorkbenchData = async () => {
  if (!authStore.isLoggedIn) {
    workbenchData.value = normalizeWorkbenchData()
    if (!promptedLoginOnHome.value) {
      promptedLoginOnHome.value = true
      uni.showToast({
        title: '请先登录后查看工作台数据',
        icon: 'none'
      })
    }
    return
  }

  promptedLoginOnHome.value = false

  try {
    workbenchData.value = await fetchWorkbenchData()
  } catch (error) {
    console.error('[home] load workbench data failed', error)
  }
}

const ensureLogin = () => {
  if (authStore.isLoggedIn) return true

  uni.showToast({
    title: '请先登录',
    icon: 'none'
  })
  uni.navigateTo({
    url: `/pages-sub/user/auth/index?redirect=${encodeURIComponent('/pages/home/index')}`
  })
  return false
}

const navigateToStoreProduct = () => {
  if (!ensureLogin()) return
  uni.navigateTo({
    url: '/pages-sub/ops/store-product/index'
  })
}

const navigateToMarketingTools = () => {
  if (!ensureLogin()) return
  uni.navigateTo({
    url: '/pages-sub/ops/marketing-tools/index'
  })
}

const navigateToStoreRevenue = () => {
  if (!ensureLogin()) return
  uni.navigateTo({
    url: '/pages-sub/ops/store-revenue/index',
    fail: (err) => {
      uni.showToast({
        title: '跳转失败: ' + (err.errMsg || '未知错误'),
        icon: 'none'
      })
    }
  })
}

const navigateToFinancial = () => {
  if (!ensureLogin()) return
  uni.navigateTo({
    url: '/pages-sub/ops/financial/index'
  })
}
onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})
onShow(() => {
  loadWorkbenchData()
})
</script>

<style lang="scss" scoped>
.page {
  padding: 30rpx;
  background-color: #f3f3f3;
  min-height: 100vh;
  padding-bottom: 140rpx;
}

.header {
  margin-bottom: 40rpx;
  padding-top: 40rpx;
  
  .title {
    font-size: 36rpx;
    font-weight: 500;
    text-align: center;
    margin-bottom: 40rpx;
    color: #333;
  }
  .store-info {
    .store-name {
      font-size: 34rpx;
      font-weight: bold;
      color: #333;
      display: block;
      margin-bottom: 16rpx;
    }
    
    .location {
      display: flex;
      align-items: center;
      
      .location-icon {
        width: 32rpx;
        height: 32rpx;
        margin-right: 8rpx;
      }
      
      .location-text {
        font-size: 26rpx;
        color: #666;
      }
    }
  }
}

.stats-cards {
  display: flex;
  justify-content: space-between;
  margin-bottom: 52rpx;
  
  .card {
    flex: 1;
    margin: 0 10rpx;
    padding: 30rpx 20rpx;
    border-radius: 16rpx;
    color: white;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 160rpx;
    box-sizing: border-box;
    
    &:first-child {
      margin-left: 0;
    }
    &:last-child {
      margin-right: 0;
    }
    
    &.blue { background-color: #2b85e4; }
    &.red { background-color: #f55347; }
    &.orange { background-color: #ffaa4e; }
    
    .label {
      font-size: 24rpx;
      margin-bottom: 10rpx;
      opacity: 0.9;
    }
    
    .value {
      font-size: 32rpx;
      font-weight: bold;
      white-space: nowrap;
    }
  }
}

.action-grid {
  display: flex;
  justify-content: space-between;
  padding: 0 10rpx;
  margin-bottom: 44rpx;
  
  .action-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 25%;
    
    .action-icon {
      width: 76rpx;
      height: 76rpx;
      margin-bottom: 14rpx;
    }
    
    .action-text {
      font-size: 26rpx;
      color: #333;
    }
  }
}

.data-section {
  background-color: white;
  padding: 30rpx 28rpx 10rpx;
  border-radius: 24rpx;
  margin-bottom: 26rpx;
  
  .section-title {
    font-size: 30rpx;
    font-weight: bold;
    margin-bottom: 40rpx;
    color: #333;
  }
  
  .data-grid {
    display: flex;
    flex-wrap: wrap;
    
    .data-item {
      width: 33.33%;
      margin-bottom: 40rpx;
      text-align: center;
      
      .data-value {
        font-size: 34rpx;
        font-weight: bold;
        color: #333;
        display: block;
        margin-bottom: 10rpx;
      }
      
      .data-label {
        font-size: 24rpx;
        color: #999;
      }
    }
  }
}

.notifications {
  .notification-item {
    background-color: white;
    padding: 32rpx 30rpx;
    border-radius: 24rpx;
    margin-bottom: 22rpx;
    display: flex;
    align-items: flex-start;
    
    .notification-icon {
      width: 40rpx;
      height: 40rpx;
      margin-right: 20rpx;
      flex-shrink: 0;
      margin-top: 4rpx;
    }
    
    .notification-content {
      flex: 1;
      
      .notification-title {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
        display: block;
        margin-bottom: 8rpx;
      }
      
      .notification-desc {
        font-size: 26rpx;
        color: #666;
        line-height: 1.4;
      }
    }
  }
}
.work-navbar {
  background-color: #fff;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;

  &-inner {
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &-title {
    font-size: 32rpx;
    line-height: 1;
    font-weight: 600;
    color: #333;
  }
}

.work-navbar-placeholder {
  width: 100%;
}
</style>
