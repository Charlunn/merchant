<template>
  <view class="page">
    <view class="header" :style="{ paddingTop: `${safeTop}px` }">
      <view class="nav-bar">
        <view class="back-btn" @click="handleBack">
          <text class="back-icon">&lt;</text>
        </view>
        <text class="title">提现记录</text>
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ marginTop: `${safeTop + navHeight}px` }">
      <view class="date-filter-bar">
        <picker mode="date" fields="month" :value="currentDate" @change="handleDateChange">
          <view class="date-filter">
            <text class="date-text">{{ currentDateFormatted }}</text>
            <image class="date-arrow" src="/static/merchant/common/arrow-down.png" mode="aspectFit" />
          </view>
        </picker>
      </view>

      <view class="record-list">
        <view class="record-item" v-for="(item, index) in listData" :key="index">
          <image class="item-icon" :src="item.icon" mode="aspectFit" />
          <view class="item-content">
            <view class="item-header">
              <text class="item-title">{{ item.title }}</text>
              <text class="item-amount">{{ item.amount }}</text>
            </view>
            <view class="item-footer">
              <text class="item-time">{{ item.time }}</text>
            </view>
          </view>
        </view>
      </view>
      <view class="bottom-space" />
    </scroll-view>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { navigateBack } from '@/utils/router'

const safeTop = ref(0)
const navHeight = 88
const currentDate = ref('2026-01')

const currentDateFormatted = computed(() => {
  const [year, month] = currentDate.value.split('-')
  return `${year}年${month}月`
})

const handleBack = () => {
  navigateBack()
}

const handleDateChange = e => {
  currentDate.value = e.detail.value
}

const listData = ref([
  {
    icon: '/static/merchant/financial/item-withdraw.png',
    title: '提现-工商银行(6666)',
    amount: '-236.53',
    time: '2026/01/23 10:44:58',
  },
  {
    icon: '/static/merchant/financial/item-withdraw.png',
    title: '提现-微信',
    amount: '-236.53',
    time: '2026/01/23 10:44:58',
  },
  {
    icon: '/static/merchant/financial/item-withdraw.png',
    title: '提现-工商银行(6666)',
    amount: '-236.53',
    time: '2026/01/23 10:44:58',
  },
  {
    icon: '/static/merchant/financial/item-withdraw.png',
    title: '提现-工商银行(6666)',
    amount: '-236.53',
    time: '2026/01/23 10:44:58',
  },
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
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.back-btn {
  position: absolute;
  left: 0;
  top: 0;
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 34rpx;
  color: #333;
  font-weight: 300;
  line-height: 1;
}

.title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.content {
  padding: 20rpx;
  box-sizing: border-box;
}

.date-filter-bar {
  margin-bottom: 18rpx;
  padding: 0 6rpx;
}

.date-filter {
  display: inline-flex;
  align-items: center;
}

.date-text {
  font-size: 32rpx;
  color: #333;
}

.date-arrow {
  width: 16rpx;
  height: 10rpx;
  margin-left: 8rpx;
}

.record-list {
  background-color: #fff;
  border-radius: 20rpx;
  padding: 0 20rpx;
}

.record-item {
  display: flex;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.record-item:last-child {
  border-bottom: none;
}

.item-icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 32rpx;
  margin-right: 16rpx;
  background-color: #f0f8ff;
}

.item-content {
  flex: 1;
}

.item-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4rpx;
}

.item-title {
  font-size: 32rpx;
  color: #333;
  font-weight: 500;
}

.item-amount {
  font-size: 36rpx;
  font-weight: 500;
  color: #1F82EC;
}

.item-time {
  font-size: 24rpx;
  color: #999;
}

.bottom-space {
  height: 30rpx;
}
</style>
