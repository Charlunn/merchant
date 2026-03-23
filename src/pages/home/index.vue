/**
 * 首页
 * 职责：展示商家工作台数据与通知摘要，并提供核心业务入口
 * 使用者：商家
 */
<template>
  <view class="work-navbar" :style="{ paddingTop: `${statusBarHeight}px` }">
    <view class="work-navbar-inner">
      <text class="work-navbar-title">工作台</text>
    </view>
  </view>
  <view class="work-navbar-placeholder" :style="{ height: `calc(${statusBarHeight}px + 88rpx)` }" />

  <view class="r-home-page">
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

    <view class="data-section">
      <view class="section-title">店铺数据</view>
      <view class="data-grid">
        <view v-for="item in dataMetrics" :key="item.key" class="data-item">
          <text class="data-value">{{ item.value }}</text>
          <text class="data-label">{{ item.label }}</text>
        </view>
      </view>
    </view>

    <view class="notifications">
      <view class="notifications-header">
        <view class="notifications-title-wrap">
          <text class="notifications-title">通知消息</text>
          <text v-if="unreadCount > 0" class="notifications-badge">{{ unreadCount }}</text>
        </view>
        <text class="notifications-meta">{{ notificationMetaText }}</text>
      </view>

      <view v-if="notificationLoading" class="notifications-status">
        <text class="notifications-status-text">通知加载中...</text>
      </view>

      <view v-else-if="homeNotifications.length === 0" class="notifications-empty">
        <text class="notifications-empty-title">暂无待处理通知</text>
        <text class="notifications-empty-desc">后续接入接口后，新的通知会动态出现在这里。</text>
      </view>

      <view
        v-for="item in homeNotifications"
        :key="item.id"
        class="notification-item"
        :class="{ 'notification-item-read': item.isRead }"
      >
        <view class="notification-main" @click="handleNotificationClick(item)">
          <image class="notification-icon" src="/static/merchant/common/notice-dot.png" mode="aspectFit" />
          <view class="notification-content">
            <view class="notification-title-row">
              <text class="notification-title">{{ item.title }}</text>
              <text class="notification-time">{{ item.timeText }}</text>
            </view>
            <text class="notification-desc">{{ item.content }}</text>
          </view>
        </view>

        <view class="notification-actions">
          <text
            v-if="!item.isRead"
            class="notification-action notification-action-primary"
            @click.stop="handleNotificationRead(item)"
          >
            已读
          </text>
          <text class="notification-action" @click.stop="handleNotificationDismiss(item)">关闭</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useAuthStore } from '@/store/auth'
import { useNotificationStore } from '@/store/notification'
import { fetchWorkbenchData, normalizeWorkbenchData } from '@/services/workbench'

const statusBarHeight = ref(0)

// 页面状态
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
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

const dataMetrics = computed(() => ([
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
]))

const homeNotifications = computed(() => notificationStore.homeItems)
const unreadCount = computed(() => notificationStore.unreadCount)
const notificationLoading = computed(() => notificationStore.loading)
const notificationMetaText = computed(() => {
  if (notificationLoading.value) return '同步中'
  if (unreadCount.value > 0) return `${unreadCount.value} 条未读`
  if (homeNotifications.value.length > 0) return `展示 ${homeNotifications.value.length} 条`
  return '已清空'
})

// 数据加载/转换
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

const loadNotifications = async () => {
  if (!authStore.isLoggedIn) {
    notificationStore.clear()
    return
  }

  try {
    await notificationStore.refresh()
  } catch (error) {
    console.error('[home] load notifications failed', error)
  }
}

// 事件处理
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
        title: `跳转失败: ${err.errMsg || '未知错误'}`,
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

const handleNotificationRead = async (item) => {
  await notificationStore.markAsRead(item.id)
}

const handleNotificationDismiss = async (item) => {
  await notificationStore.dismiss(item.id)
}

const handleNotificationClick = async (item) => {
  await notificationStore.markAsRead(item.id)

  if (item.actionUrl) {
    uni.navigateTo({
      url: item.actionUrl,
      fail: () => {
        uni.navigateTo({
          url: `/pages-sub/common/notification/index?id=${encodeURIComponent(item.id)}`
        })
      }
    })
    return
  }

  uni.navigateTo({
    url: `/pages-sub/common/notification/index?id=${encodeURIComponent(item.id)}`
  })
}

// 生命周期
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
  loadNotifications()
})
</script>

<style lang="scss" scoped>
.r-home-page {
  padding: 30rpx;
  background-color: #f3f3f3;
  min-height: 100vh;
  padding-bottom: 140rpx;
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

    &.blue {
      background-color: #2b85e4;
    }

    &.red {
      background-color: #f55347;
    }

    &.orange {
      background-color: #ffaa4e;
    }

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
  background-color: #ffffff;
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
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;

  &-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &-title-wrap {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &-title {
    font-size: 30rpx;
    font-weight: 700;
    color: #333;
  }

  &-badge {
    min-width: 36rpx;
    height: 36rpx;
    padding: 0 10rpx;
    border-radius: 999rpx;
    background: #f55347;
    color: #ffffff;
    font-size: 22rpx;
    line-height: 36rpx;
    text-align: center;
    box-sizing: border-box;
  }

  &-meta {
    font-size: 22rpx;
    color: #999;
  }

  &-status,
  &-empty {
    padding: 36rpx 0 12rpx;
    text-align: center;
  }

  &-status-text,
  &-empty-title {
    display: block;
    font-size: 26rpx;
    color: #333;
  }

  &-empty-desc {
    display: block;
    margin-top: 10rpx;
    font-size: 24rpx;
    color: #999;
    line-height: 1.5;
  }
}

.notification-item {
  padding: 26rpx 0;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  &-read {
    .notification-title,
    .notification-desc,
    .notification-time {
      color: #999;
    }
  }
}

.notification-main {
  display: flex;
  align-items: flex-start;
}

.notification-icon {
  width: 40rpx;
  height: 40rpx;
  margin-right: 20rpx;
  flex-shrink: 0;
  margin-top: 4rpx;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 8rpx;
}

.notification-title {
  flex: 1;
  font-size: 28rpx;
  font-weight: 700;
  color: #333;
}

.notification-time {
  flex-shrink: 0;
  font-size: 22rpx;
  color: #999;
}

.notification-desc {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

.notification-actions {
  margin-top: 18rpx;
  display: flex;
  justify-content: flex-end;
  gap: 18rpx;
}

.notification-action {
  font-size: 24rpx;
  color: #666;
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
  background: #f5f5f5;

  &-primary {
    background: rgba(43, 133, 228, 0.12);
    color: #2b85e4;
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
