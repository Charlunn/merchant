<template>
  <view class="financial-page">
    <OverlayNavBar title="财务管理" :withSpacer="true" />

    <view class="content">
      <view class="overview-wrap">
        <view class="balance-card">
          <view class="balance-top">
            <view class="balance-main">
              <view class="balance-label-row">
                <text class="balance-label">账户余额(元)</text>
                <image class="eye-icon" src="/static/merchant/financial/eye-visible.png" mode="aspectFit" />
              </view>
              <text class="balance-value">{{ formatMoney(financialData.balance) }}</text>
            </view>
            <view class="withdraw-btn" @click="handleWithdraw">提现</view>
          </view>

          <view class="balance-divider"></view>

          <view class="balance-bottom">
            <view class="balance-item">
              <text class="balance-item-label">可提现金额(元)</text>
              <text class="balance-item-value">{{ formatMoney(financialData.balance) }}</text>
            </view>
            <view class="balance-item">
              <text class="balance-item-label">未退还押金(元)</text>
              <text class="balance-item-value">{{ formatMoney(financialData.totalRefundDepositReturn) }}</text>
            </view>
          </view>
        </view>

        <view class="quick-actions">
          <view class="quick-action" @click="handleWithdraw">
            <image class="quick-icon" src="/static/merchant/financial/total-withdrawn.png" mode="aspectFit" />
            <text class="quick-text">累计收入: ¥{{ formatMoney(financialData.totalAmount) }}</text>
          </view>
          <view class="quick-action" @click="handleWithdrawRecords">
            <image class="quick-icon" src="/static/merchant/financial/withdraw-record.png" mode="aspectFit" />
            <text class="quick-text">提现记录</text>
          </view>
        </view>
      </view>

      <view class="records-wrap">
        <view class="tabs">
          <view class="tab-item" :class="{ active: activeTab === 'settled' }" @click="switchTab('settled')">
            <text class="tab-text">已结算</text>
            <view v-if="activeTab === 'settled'" class="tab-line"></view>
          </view>
          <view class="tab-item" :class="{ active: activeTab === 'pending' }" @click="switchTab('pending')">
            <text class="tab-text">待结算</text>
            <view v-if="activeTab === 'pending'" class="tab-line"></view>
          </view>
        </view>

        <view class="toolbar">
          <view class="toolbar-btn" @click="openMonthPicker">
            <text class="toolbar-text">{{ monthLabel }}</text>
            <image class="toolbar-arrow" src="/static/merchant/common/arrow-down.png" mode="aspectFit" />
          </view>
          <view class="toolbar-btn" @click="openFilterSheet">
            <text class="toolbar-text">筛选</text>
            <image class="toolbar-arrow" src="/static/merchant/common/arrow-down.png" mode="aspectFit" />
          </view>
        </view>

        <view class="record-list">
          <view v-for="item in displayRecords" :key="item.id" class="record-item">
            <view class="record-left">
              <view class="record-icon-box">
                <image class="record-icon" :src="item.icon" mode="aspectFit" />
              </view>
              <view class="record-content">
                <text class="record-title">{{ item.title }}</text>
                <text class="record-subtitle">{{ item.subtitle }}</text>
              </view>
            </view>
            <view class="record-right">
              <text class="record-amount">{{ item.amount }}</text>
              <text class="record-meta">{{ activeTab === 'pending' ? item.status : item.time }}</text>
            </view>
          </view>
          <view v-if="!displayRecords.length" class="empty-state">暂无数据</view>
        </view>
      </view>
      <view class="bottom-space" />
    </view>

    <view v-if="showMonthPicker" class="mask" @click="cancelMonthPicker">
      <view class="month-sheet" @click.stop>
        <view class="month-sheet-header">
          <text class="month-action month-action-cancel" @click="cancelMonthPicker">取消</text>
          <text class="month-title">营收数据时间</text>
          <text class="month-action month-action-confirm" @click="confirmMonthPicker">确定</text>
        </view>
        <picker-view class="month-picker" :value="monthPickerValue" indicator-style="height: 86rpx" @change="handleMonthPickerChange">
          <picker-view-column>
            <view v-for="year in years" :key="year" class="picker-item">{{ year }}年</view>
          </picker-view-column>
          <picker-view-column>
            <view v-for="month in months" :key="month" class="picker-item">{{ month }}月</view>
          </picker-view-column>
        </picker-view>
      </view>
    </view>

    <view v-if="showFilterSheet" class="mask" @click="closeFilterSheet">
      <view class="filter-sheet" @click.stop>
        <view class="filter-sheet-close" @click="closeFilterSheet">×</view>
        <view class="filter-options">
          <view class="filter-option" :class="{ active: filterType === 'product' }" @click="toggleFilter('product')">
            <image class="filter-icon" src="/static/merchant/financial/item-product.png" mode="aspectFit" />
            <text class="filter-text">商品</text>
          </view>
          <view class="filter-option" :class="{ active: filterType === 'deposit' }" @click="toggleFilter('deposit')">
            <image class="filter-icon" src="/static/merchant/financial/item-deposit.png" mode="aspectFit" />
            <text class="filter-text">押金</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { navigateTo } from '@/utils/router'
import { useAuthStore } from '@/store/auth'
import { fetchWorkbenchData, getMonthRange, normalizeWorkbenchData } from '@/services/workbench'

const authStore = useAuthStore()
const activeTab = ref('settled')
const showMonthPicker = ref(false)
const showFilterSheet = ref(false)
const filterType = ref('all')

const now = new Date()
const currentYear = now.getFullYear()
const currentMonth = now.getMonth() + 1
const years = ref([currentYear, currentYear - 1, currentYear - 2, currentYear - 3, currentYear - 4].map(String))
const months = ref(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'])

const selectedYear = ref(String(currentYear))
const selectedMonth = ref(String(currentMonth).padStart(2, '0'))
const monthPickerValue = ref([
  0,
  Math.max(0, months.value.indexOf(selectedMonth.value))
])

const financialData = ref(normalizeWorkbenchData())

const monthLabel = computed(() => `${selectedYear.value}年${selectedMonth.value}月`)

const formatMoney = (value) => {
  const num = Number(value)
  return Number.isFinite(num) ? num.toFixed(2) : '0.00'
}

const loadFinancialData = async ({ silent = true } = {}) => {
  if (!authStore.isLoggedIn) {
    financialData.value = normalizeWorkbenchData()
    return
  }

  try {
    const params = getMonthRange(selectedYear.value, selectedMonth.value)
    financialData.value = await fetchWorkbenchData(params)
  } catch (error) {
    console.error('[financial] load data failed', error)
    if (!silent) {
      uni.showToast({
        title: error?.message || '加载财务数据失败',
        icon: 'none'
      })
    }
  }
}

const settledRecords = ref([
  {
    id: 1,
    title: '商品名称',
    subtitle: '首期租金',
    amount: '+236.53',
    time: '2026/01/23 10:44',
    status: '',
    category: 'product',
    icon: '/static/merchant/financial/item-product.png',
  },
  {
    id: 2,
    title: '提现-到工商银行(2164)',
    subtitle: '',
    amount: '+236.53',
    time: '2026/01/23 10:44',
    status: '',
    category: 'withdraw',
    icon: '/static/merchant/financial/item-withdraw.png',
  },
  {
    id: 3,
    title: '商品名称押金',
    subtitle: '收取押金',
    amount: '+236.53',
    time: '2026/01/23 10:44',
    status: '',
    category: 'deposit',
    icon: '/static/merchant/financial/item-deposit.png',
  },
  {
    id: 4,
    title: '商品名称',
    subtitle: '首期租金',
    amount: '+236.53',
    time: '2026/01/23 10:44',
    status: '',
    category: 'product',
    icon: '/static/merchant/financial/item-product.png',
  },
])

const pendingRecords = ref([
  {
    id: 11,
    title: '商品名称',
    subtitle: '首期租金',
    amount: '+236.53',
    time: '',
    status: '等待用户支付',
    category: 'product',
    icon: '/static/merchant/financial/item-product.png',
  },
  {
    id: 12,
    title: '商品名称',
    subtitle: '2期租金',
    amount: '+236.53',
    time: '',
    status: '等待用户支付',
    category: 'product',
    icon: '/static/merchant/financial/item-product.png',
  },
  {
    id: 13,
    title: '商品名称',
    subtitle: '收取押金',
    amount: '+236.53',
    time: '',
    status: '等待用户支付',
    category: 'deposit',
    icon: '/static/merchant/financial/item-deposit.png',
  },
  {
    id: 14,
    title: '商品名称',
    subtitle: '首期租金',
    amount: '+236.53',
    time: '',
    status: '等待用户支付',
    category: 'product',
    icon: '/static/merchant/financial/item-product.png',
  },
])

const displayRecords = computed(() => {
  const source = activeTab.value === 'settled' ? settledRecords.value : pendingRecords.value
  if (filterType.value === 'all') return source
  return source.filter(item => item.category === filterType.value)
})

const switchTab = tab => {
  activeTab.value = tab
}

const openMonthPicker = () => {
  showFilterSheet.value = false
  monthPickerValue.value = [
    Math.max(0, years.value.indexOf(selectedYear.value)),
    Math.max(0, months.value.indexOf(selectedMonth.value)),
  ]
  showMonthPicker.value = true
}

const cancelMonthPicker = () => {
  showMonthPicker.value = false
}

const confirmMonthPicker = () => {
  selectedYear.value = years.value[monthPickerValue.value[0]] || years.value[0]
  selectedMonth.value = months.value[monthPickerValue.value[1]] || months.value[0]
  showMonthPicker.value = false
  loadFinancialData({ silent: false })
}

const handleMonthPickerChange = e => {
  monthPickerValue.value = e.detail.value
}

const openFilterSheet = () => {
  showMonthPicker.value = false
  showFilterSheet.value = true
}

const closeFilterSheet = () => {
  showFilterSheet.value = false
}

const toggleFilter = type => {
  filterType.value = filterType.value === type ? 'all' : type
}

const handleWithdraw = () => {
  navigateTo('/pages-sub/trade/withdraw/index')
}

const handleWithdrawRecords = () => {
  navigateTo('/pages-sub/ops/withdrawal-records/index')
}

onShow(() => {
  if (!authStore.isLoggedIn) {
    uni.showToast({
      title: '请先登录',
      icon: 'none'
    })
    uni.redirectTo({
      url: `/pages-sub/user/auth/index?redirect=${encodeURIComponent('/pages-sub/ops/financial/index')}`
    })
    return
  }
  loadFinancialData()
})
</script>

<style lang="scss" scoped>
.financial-page {
  min-height: 100vh;
  background-color: #f5f6f7;
}

.content {
  padding: 0 20rpx 20rpx;
  box-sizing: border-box;
}

.overview-wrap {
  margin-top: 16rpx;
}

.balance-card {
  border-radius: 28rpx;
  padding: 24rpx 28rpx;
  background: linear-gradient(90deg, #617fe6 0%, #4b61df 100%);
  color: #fff;
}

.balance-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.balance-label-row {
  display: flex;
  align-items: center;
}

.balance-label {
  font-size: 26rpx;
  opacity: 0.95;
}

.eye-icon {
  width: 30rpx;
  height: 18rpx;
  margin-left: 10rpx;
}

.balance-value {
  display: block;
  margin-top: 10rpx;
  font-size: 56rpx;
  line-height: 1;
  font-weight: 600;
}

.withdraw-btn {
  width: 168rpx;
  height: 70rpx;
  border-radius: 35rpx;
  background: rgba(171, 194, 255, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34rpx;
}

.balance-divider {
  height: 1rpx;
  margin: 24rpx 0 18rpx;
  background: rgba(255, 255, 255, 0.2);
}

.balance-bottom {
  display: flex;
}

.balance-item {
  flex: 1;
}

.balance-item-label {
  display: block;
  font-size: 24rpx;
  opacity: 0.95;
}

.balance-item-value {
  display: block;
  margin-top: 10rpx;
  font-size: 48rpx;
  line-height: 1;
  font-weight: 600;
}

.quick-actions {
  margin-top: 2rpx;
  border-radius: 0 0 20rpx 20rpx;
  background: #e9f0f7;
  display: flex;
  align-items: center;
  height: 82rpx;
}

.quick-action {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-icon {
  width: 36rpx;
  height: 36rpx;
  margin-right: 8rpx;
}

.quick-text {
  font-size: 30rpx;
  color: #1F82EC;
}

.records-wrap {
  margin-top: 18rpx;
  border-radius: 20rpx;
  background: #fff;
  overflow: hidden;
}

.tabs {
  height: 92rpx;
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
  font-size: 36rpx;
  color: #333;
}

.tab-item.active .tab-text {
  color: #1F82EC;
  font-weight: 600;
}

.tab-line {
  position: absolute;
  bottom: 10rpx;
  width: 48rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: #1F82EC;
}

.toolbar {
  height: 82rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20rpx;
  border-bottom: 1rpx solid #f1f1f1;
}

.toolbar-btn {
  display: flex;
  align-items: center;
}

.toolbar-text {
  font-size: 32rpx;
  color: #333;
}

.toolbar-arrow {
  width: 18rpx;
  height: 10rpx;
  margin-left: 10rpx;
}

.record-list {
  padding: 0 20rpx;
}

.record-item {
  min-height: 132rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #f0f0f0;
  padding: 18rpx 0;
}

.record-item:last-child {
  border-bottom: none;
}

.record-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.record-icon-box {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background: #eef5fc;
  display: flex;
  align-items: center;
  justify-content: center;
}

.record-icon {
  width: 40rpx;
  height: 40rpx;
}

.record-content {
  margin-left: 12rpx;
  min-width: 0;
}

.record-title {
  display: block;
  font-size: 32rpx;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.record-subtitle {
  display: block;
  margin-top: 6rpx;
  font-size: 26rpx;
  color: #a5a5a5;
}

.record-right {
  margin-left: 12rpx;
  text-align: right;
}

.record-amount {
  display: block;
  font-size: 40rpx;
  color: #333;
}

.record-meta {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #a4a4a4;
}

.empty-state {
  padding: 80rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: #999;
}

.bottom-space {
  height: 30rpx;
}

.mask {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: flex-end;
}

.month-sheet,
.filter-sheet {
  width: 100%;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
}

.month-sheet-header {
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30rpx;
  border-bottom: 1rpx solid #efefef;
}

.month-action {
  font-size: 26rpx;
}

.month-action-cancel {
  color: #999;
}

.month-action-confirm {
  color: #1F82EC;
}

.month-title {
  font-size: 28rpx;
  color: #333;
  font-weight: 600;
}

.month-picker {
  height: 360rpx;
}

.picker-item {
  height: 86rpx;
  line-height: 86rpx;
  text-align: center;
  font-size: 28rpx;
  color: #333;
}

.filter-sheet {
  position: relative;
  padding: 30rpx 24rpx 36rpx;
}

.filter-sheet-close {
  position: absolute;
  right: 24rpx;
  top: 20rpx;
  width: 44rpx;
  height: 44rpx;
  border: 1rpx solid #4d4d4d;
  border-radius: 50%;
  color: #4d4d4d;
  font-size: 26rpx;
  line-height: 40rpx;
  text-align: center;
}

.filter-options {
  margin-top: 54rpx;
  display: flex;
  gap: 16rpx;
}

.filter-option {
  flex: 1;
  height: 84rpx;
  border: 1rpx solid #e2e2e2;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.filter-option.active {
  border-color: #1F82EC;
  background: #f3f8ff;
}

.filter-icon {
  width: 40rpx;
  height: 40rpx;
  margin-right: 8rpx;
}

.filter-text {
  font-size: 28rpx;
  color: #333;
}
</style>
