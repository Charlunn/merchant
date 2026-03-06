<template>
  <view class="page">
    <!-- Header -->
    <view class="header" :style="{ paddingTop: safeTop + 'px' }">
      <view class="nav-bar">
        <view class="back-btn" @click="handleBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="title">提现记录</text>
      </view>
    </view>

    <!-- Content -->
    <scroll-view scroll-y class="content" :style="{ marginTop: (safeTop + 44) + 'px' }">
      
      <!-- Date Picker -->
      <view class="date-filter-bar">
        <picker mode="date" fields="month" :value="currentDate" @change="handleDateChange">
          <view class="date-filter">
            <text>{{ currentDateFormatted }}</text>
            <text class="arrow">▼</text>
          </view>
        </picker>
      </view>

      <!-- List -->
      <view class="record-list">
        <view class="record-item" v-for="(item, index) in listData" :key="index">
          <image class="item-icon" :src="item.icon" mode="aspectFit" />
          <view class="item-content">
            <view class="item-header">
              <text class="item-title">{{ item.title }}</text>
              <text class="item-amount negative">{{ item.amount }}</text>
            </view>
            <view class="item-footer">
              <text class="item-time">{{ item.time }}</text>
            </view>
          </view>
        </view>
      </view>

    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { navigateBack } from '@/utils/router'

const safeTop = ref(0)
const currentDate = ref('2026-01')

const currentDateFormatted = computed(() => {
  const [year, month] = currentDate.value.split('-')
  return `${year}年${month}月`
})

const handleBack = () => {
  navigateBack()
}

const handleDateChange = (e) => {
  currentDate.value = e.detail.value
}

const listData = ref([
  {
    icon: '/static/wallet/icon-withdraw.png', // Placeholder
    title: '提现-工商银行(6666)',
    amount: '-236.53',
    time: '2026/01/23 10:44:58'
  },
  {
    icon: '/static/wallet/icon-withdraw.png', // Placeholder
    title: '提现-微信',
    amount: '-236.53',
    time: '2026/01/23 10:44:58'
  },
  {
    icon: '/static/wallet/icon-withdraw.png',
    title: '提现-工商银行(6666)',
    amount: '-236.53',
    time: '2026/01/23 10:44:58'
  },
  {
    icon: '/static/wallet/icon-withdraw.png',
    title: '提现-工商银行(6666)',
    amount: '-236.53',
    time: '2026/01/23 10:44:58'
  }
])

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

.content {
  padding: 12px;
  box-sizing: border-box;
}

/* Date Filter */
.date-filter-bar {
  margin-bottom: 12px;
  padding: 0 4px;
}

.date-filter {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #333;
}

.arrow {
  font-size: 10px;
  color: #666;
  margin-left: 4px;
}

/* List */
.record-list {
  background-color: #fff;
  border-radius: 12px;
  padding: 0 16px;
}

.record-item {
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.record-item:last-child {
  border-bottom: none;
}

.item-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 12px;
  background-color: #f0f8ff; /* Fallback */
}

.item-content {
  flex: 1;
}

.item-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.item-title {
  font-size: 15px;
  color: #333;
  font-weight: 500;
}

.item-amount {
  font-size: 18px;
  font-weight: 500;
}

.item-amount.negative {
  color: #3388ff; /* Blue for negative/withdrawal amount as per screenshot */
}

.item-footer {
  display: flex;
  justify-content: space-between;
}

.item-time {
  font-size: 12px;
  color: #999;
}
</style>
