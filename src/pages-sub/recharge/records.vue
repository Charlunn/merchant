<template>
  <view class="records-page">
    <!-- 自定义导航栏 -->
    <CustomNavBar :title="activeTabIndex === 0 ? '充值记录' : '余额明细'" backgroundColor="#ffffff" />
    
    <!-- Tab切换 -->
    <view class="records-tabs">
      <view
        class="records-tab"
        :class="{ 'records-tab-active': activeTabIndex === 0 }"
        @click="handleTabClick(0)"
      >
        <text class="records-tab-text">充值记录</text>
      </view>
      <view
        class="records-tab"
        :class="{ 'records-tab-active': activeTabIndex === 1 }"
        @click="handleTabClick(1)"
      >
        <text class="records-tab-text">余额明细</text>
      </view>
    </view>
    
    <!-- 统计信息 -->
    <view class="records-summary">
      <view class="summary-item" v-if="activeTabIndex === 0">
        <text class="summary-label">本月累积充值</text>
        <text class="summary-value">¥{{ formatAmount(monthlyRecharge) }}</text>
      </view>
      <view class="summary-item" v-if="activeTabIndex === 0">
        <text class="summary-label">总充值</text>
        <text class="summary-value">¥{{ formatAmount(totalRecharge) }}</text>
      </view>
      <view class="summary-item" v-if="activeTabIndex === 1">
        <text class="summary-label">总充值</text>
        <text class="summary-value">¥{{ formatAmount(totalRecharge) }}</text>
      </view>
      <view class="summary-item" v-if="activeTabIndex === 1">
        <text class="summary-label">总提现</text>
        <text class="summary-value">¥{{ formatAmount(totalWithdraw) }}</text>
      </view>
    </view>
    
    <!-- 记录列表 -->
    <scroll-view class="records-list" scroll-y>
      <view
        v-for="(item, index) in recordList"
        :key="index"
        class="record-item"
      >
        <view class="record-header">
          <text class="record-date">{{ item.date }}</text>
          <text class="record-status">{{ item.status }}</text>
        </view>
        <view class="record-body">
          <view class="record-content">
            <image
              class="record-icon"
              :src="item.icon"
              mode="aspectFit"
              @error="handleImageError"
            />
            <view class="record-info">
              <text class="record-title">{{ item.title }}</text>
              <text v-if="item.orderNo" class="record-desc">订单号:{{ item.orderNo }}</text>
              <text v-if="item.productName" class="record-desc">{{ item.productName }}</text>
            </view>
          </view>
          <view class="record-right">
            <text
              class="record-amount"
              :class="{ 'record-amount-positive': item.amount > 0, 'record-amount-negative': item.amount < 0 }"
            >
              {{ item.amount > 0 ? '+' : '' }}¥{{ formatAmount(Math.abs(item.amount)) }}
            </text>
            <text class="record-balance">余额:{{ formatAmount(item.balance) }}</text>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-if="recordList.length === 0" class="empty-state">
        <text class="empty-text">暂无记录</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import CustomNavBar from '@/components/common/CustomNavBar.vue'
import { useAuthStore } from '@/store/auth'

const authStore = useAuthStore()

// 从页面参数获取初始tab
const activeTabIndex = ref(0)

// 统计数据
const monthlyRecharge = ref(1688)
const totalRecharge = ref(8888)
const totalWithdraw = ref(8888)

// 记录列表
const recordList = ref([])

// 充值记录数据
const rechargeRecords = ref([
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  }
])

// 余额明细数据
const balanceDetails = ref([
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-recharge.png',
    title: '充值',
    orderNo: '20260123147258',
    status: '已完成',
    amount: 50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-withdraw.png',
    title: '提现到微信',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-withdraw.png',
    title: '提现到工商银行(8888)',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '首期租金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '收取押金',
    productName: '商品名称',
    status: '已完成',
    amount: -50,
    balance: 168.88
  },
  {
    date: '2026-01-23 11:26:26',
    icon: '/static/wallet/icon-product.png',
    title: '退还押金',
    productName: '商品名称',
    status: '已完成',
    amount: 50,
    balance: 168.88
  }
])

// 格式化金额
const formatAmount = (amount) => {
  if (!amount && amount !== 0) return '0.00'
  const num = Number(amount)
  if (isNaN(num)) return '0.00'
  return num.toFixed(2)
}

// 处理图片加载错误
const handleImageError = (e) => {
  // 图片加载失败时，可以设置默认图片或隐藏
  console.warn('Image load error:', e)
}

// Tab切换
const handleTabClick = (index) => {
  activeTabIndex.value = index
  updateRecordList()
}

// 更新记录列表
const updateRecordList = () => {
  if (activeTabIndex.value === 0) {
    recordList.value = rechargeRecords.value
  } else {
    recordList.value = balanceDetails.value
  }
}

onMounted(() => {
  // 获取页面参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage.options || {}
  
  // 根据参数设置初始tab (tab=detail 表示余额明细)
  if (options.tab === 'detail') {
    activeTabIndex.value = 1
  } else {
    activeTabIndex.value = 0
  }
  
  updateRecordList()
})
</script>

<style lang="scss" scoped>
.records-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.records-tabs {
  display: flex;
  background-color: #ffffff;
  border-bottom: none;
}

.records-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx 0;
  position: relative;
  
  &-text {
    font-size: 30rpx;
    color: #666666;
    transition: color 0.3s;
  }
  
  &-active {
    .records-tab-text {
      color: #ff6b35;
      font-weight: 600;
    }
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60rpx;
      height: 4rpx;
      background-color: #ff6b35;
      border-radius: 2rpx;
    }
  }
}

.records-summary {
  display: flex;
  background-color: #ffffff;
  padding: 32rpx;
  margin-bottom: 24rpx;
 
}

.summary-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  
  &:not(:last-child) {
    border-right: 1rpx solid #e5e5e5;
  }
}

.summary-label {
  font-size: 28rpx;
  color: #999999;
  margin-bottom: 16rpx;
}

.summary-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.records-list {
  flex: 1;
  height: calc(100vh - 300rpx);
  background-color: #ffffff;
}

.record-item {
  padding: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
  display: flex;
  flex-direction: column;
  
  &:last-child {
    border-bottom: none;
  }
}

.record-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.record-date {
  font-size: 26rpx;
  color: #999999;
  flex: 1;
}

.record-status {
  font-size: 26rpx;
  color: #999999;
  flex-shrink: 0;
}

.record-body {
  display: flex;
  align-items: flex-end;
  gap: 24rpx;
}

.record-content {
  display: flex;
  align-items: flex-end;
  gap: 24rpx;
  flex: 1;
  min-width: 0;
}

.record-icon {
  width: 68rpx;
  height: 68rpx;
  flex-shrink: 0;
  border-radius: 12rpx;
  background-color: #f5f5f5;
  align-self: flex-start;
}

.record-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  min-width: 0;
}

.record-title {
  font-size: 30rpx;
  color: #333333;
  font-weight: 500;
}

.record-desc {
  font-size: 26rpx;
  color: #999999;
}

.record-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
  flex-shrink: 0;
}

.record-status {
  font-size: 26rpx;
  color: #999999;
}

.record-amount {
  font-size: 32rpx;
  font-weight: 600;
  
  &-positive {
    color: #ff6b35;
  }
  
  &-negative {
    color: #333333;
  }
}

.record-balance {
  font-size: 26rpx;
  color: #999999;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}
</style>
