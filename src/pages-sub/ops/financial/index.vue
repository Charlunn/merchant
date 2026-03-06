<template>
  <view class="financial-page">
    <view class="header" :style="{ paddingTop: safeTop + 'px' }">
      <view class="nav-bar">
        <view class="back-btn" @click="handleBack">
          <view class="back-icon"></view>
        </view>
        <text class="title">财务管理</text>
      </view>
    </view>

    <scroll-view
      scroll-y
      class="content"
      :style="{ marginTop: navHeight + 'px', height: `calc(100vh - ${navHeight}px)` }"
    >
      <view class="overview-wrap">
        <view class="balance-card">
          <view class="balance-top">
            <view class="balance-main">
              <view class="balance-label-row">
                <text class="balance-label">账户余额(元)</text>
                <view class="eye-icon">
                  <view class="eye-dot"></view>
                </view>
              </view>
              <text class="balance-value">123456.78</text>
            </view>
            <view class="withdraw-btn" @click="handleWithdraw">提现</view>
          </view>

          <view class="balance-divider"></view>

          <view class="balance-bottom">
            <view class="balance-item">
              <text class="balance-item-label">可提现金额(元)</text>
              <text class="balance-item-value">12345.67</text>
            </view>
            <view class="balance-item">
              <text class="balance-item-label">未退还押金(元)</text>
              <text class="balance-item-value">1234.56</text>
            </view>
          </view>
        </view>

        <view class="quick-actions">
          <view class="quick-action" @click="handleWithdraw">
            <view class="quick-icon quick-icon-withdraw"></view>
            <text class="quick-text">累计提现: ￥12345.67</text>
          </view>
          <view class="quick-action quick-action-right" @click="handleWithdrawRecords">
            <view class="quick-icon quick-icon-record"></view>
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
            <view class="caret"></view>
          </view>
          <view class="toolbar-btn toolbar-btn-right" @click="openFilterSheet">
            <text class="toolbar-text">筛选</text>
            <view class="caret"></view>
          </view>
        </view>

        <view class="record-list">
          <view v-for="item in displayRecords" :key="item.id" class="record-item">
            <view class="record-left">
              <view class="record-icon-box" :class="{ dashed: item.dashed }">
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
    </scroll-view>

    <view v-if="showMonthPicker" class="mask" @click="cancelMonthPicker">
      <view class="month-sheet" @click.stop>
        <view class="month-sheet-header">
          <text class="month-action month-action-cancel" @click="cancelMonthPicker">取消</text>
          <text class="month-action month-action-confirm" @click="confirmMonthPicker">确定</text>
        </view>
        <picker-view class="month-picker" :value="monthPickerValue" indicator-style="height: 54px;" @change="handleMonthPickerChange">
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
            <image class="filter-icon" src="/static/wallet/icon-recharge.png" mode="aspectFit" />
            <text class="filter-text">商品</text>
          </view>
          <view class="filter-option" :class="{ active: filterType === 'deposit' }" @click="toggleFilter('deposit')">
            <image class="filter-icon" src="/static/wallet/icon-product.png" mode="aspectFit" />
            <text class="filter-text">押金</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { navigateBack, navigateTo } from '@/utils/router'

const safeTop = ref(0)
const navHeight = computed(() => safeTop.value + 44)

const activeTab = ref('settled')
const showMonthPicker = ref(false)
const showFilterSheet = ref(false)
const filterType = ref('all')

const years = ref(['2026', '2025', '2024', '2023', '2022'])
const months = ref(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'])

const selectedYear = ref('2026')
const selectedMonth = ref('01')
const monthPickerValue = ref([0, 0])

const monthLabel = computed(() => `${selectedYear.value}年${selectedMonth.value}月`)

const settledRecords = ref([
  {
    id: 1,
    title: '商品名称',
    subtitle: '首期租金',
    amount: '+236.53',
    time: '2026/01/23  10:44',
    status: '',
    category: 'product',
    icon: '/static/wallet/icon-recharge.png',
    dashed: true
  },
  {
    id: 2,
    title: '提现-到工商银行(2164)',
    subtitle: '',
    amount: '+236.53',
    time: '2026/01/23  10:44',
    status: '',
    category: 'withdraw',
    icon: '/static/wallet/icon-withdraw.png',
    dashed: false
  },
  {
    id: 3,
    title: '商品名称押金',
    subtitle: '收取押金',
    amount: '+236.53',
    time: '2026/01/23  10:44',
    status: '',
    category: 'deposit',
    icon: '/static/wallet/icon-product.png',
    dashed: false
  },
  {
    id: 4,
    title: '商品名称',
    subtitle: '首期租金',
    amount: '+236.53',
    time: '2026/01/23  10:44',
    status: '',
    category: 'product',
    icon: '/static/wallet/icon-recharge.png',
    dashed: false
  },
  {
    id: 5,
    title: '商品名称押金',
    subtitle: '收取押金',
    amount: '+236.53',
    time: '2026/01/23  10:44',
    status: '',
    category: 'deposit',
    icon: '/static/wallet/icon-product.png',
    dashed: false
  }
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
    icon: '/static/wallet/icon-recharge.png',
    dashed: false
  },
  {
    id: 12,
    title: '商品名称',
    subtitle: '2期租金',
    amount: '+236.53',
    time: '',
    status: '等待用户支付',
    category: 'product',
    icon: '/static/wallet/icon-recharge.png',
    dashed: false
  },
  {
    id: 13,
    title: '商品名称',
    subtitle: '收取押金',
    amount: '+236.53',
    time: '',
    status: '等待用户支付',
    category: 'deposit',
    icon: '/static/wallet/icon-product.png',
    dashed: false
  },
  {
    id: 14,
    title: '商品名称',
    subtitle: '首期租金',
    amount: '+236.53',
    time: '',
    status: '等待用户支付',
    category: 'product',
    icon: '/static/wallet/icon-recharge.png',
    dashed: false
  }
])

const displayRecords = computed(() => {
  const source = activeTab.value === 'settled' ? settledRecords.value : pendingRecords.value
  if (filterType.value === 'all') return source
  return source.filter((item) => item.category === filterType.value)
})

const handleBack = () => {
  navigateBack()
}

const switchTab = (tab) => {
  activeTab.value = tab
}

const openMonthPicker = () => {
  showFilterSheet.value = false
  monthPickerValue.value = [
    Math.max(0, years.value.indexOf(selectedYear.value)),
    Math.max(0, months.value.indexOf(selectedMonth.value))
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
}

const handleMonthPickerChange = (e) => {
  monthPickerValue.value = e.detail.value
}

const openFilterSheet = () => {
  showMonthPicker.value = false
  showFilterSheet.value = true
}

const closeFilterSheet = () => {
  showFilterSheet.value = false
}

const toggleFilter = (type) => {
  filterType.value = filterType.value === type ? 'all' : type
}

const handleWithdraw = () => {
  navigateTo('/pages-sub/trade/withdraw/index')
}

const handleWithdrawRecords = () => {
  navigateTo('/pages-sub/ops/withdrawal-records/index')
}

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync()
  safeTop.value = systemInfo.safeArea?.top || systemInfo.statusBarHeight || 0
})
</script>

<style lang="scss" scoped>
.financial-page {
  min-height: 100vh;
  background: #f3f5f7;
}

.header {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  background: #ffffff;
  z-index: 100;
}

.nav-bar {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-btn {
  position: absolute;
  left: 4px;
  top: 0;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  width: 10px;
  height: 10px;
  border-left: 2px solid #2f3138;
  border-bottom: 2px solid #2f3138;
  transform: rotate(45deg);
}

.title {
  font-size: 30rpx;
  line-height: 44px;
  color: #2f3138;
  font-weight: 600;
}

.content {
  box-sizing: border-box;
}

.overview-wrap {
  margin: 12px;
  padding: 10px;
  background: #eaf0f6;
  border-radius: 12px;
}

.balance-card {
  border-radius: 20px;
  background: linear-gradient(135deg, #5d7cf6 0%, #4d63e4 100%);
  padding: 18px;
}

.balance-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.balance-main {
  flex: 1;
}

.balance-label-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.balance-label {
  color: rgba(255, 255, 255, 0.78);
  font-size: 14px;
}

.eye-icon {
  width: 17px;
  height: 10px;
  border: 1.5px solid rgba(255, 255, 255, 0.88);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.eye-dot {
  width: 4px;
  height: 4px;
  background: #ffffff;
  border-radius: 50%;
}

.balance-value {
  display: block;
  margin-top: 8px;
  color: #ffffff;
  font-size: 52rpx;
  line-height: 1;
  font-weight: 600;
}

.withdraw-btn {
  min-width: 112px;
  height: 42px;
  border-radius: 24px;
  background: rgba(141, 171, 255, 0.55);
  color: rgba(236, 243, 255, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.balance-divider {
  margin: 18px 0 16px;
  height: 1px;
  background: rgba(255, 255, 255, 0.12);
}

.balance-bottom {
  display: flex;
  justify-content: space-between;
}

.balance-item {
  flex: 1;
}

.balance-item-label {
  display: block;
  color: rgba(255, 255, 255, 0.72);
  font-size: 14px;
}

.balance-item-value {
  display: block;
  margin-top: 6px;
  color: #ffffff;
  font-size: 38rpx;
  font-weight: 600;
}

.quick-actions {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.quick-action {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quick-action-right {
  margin-left: 24px;
}

.quick-icon {
  width: 16px;
  height: 16px;
  border: 1px solid #2e88ff;
  border-radius: 3px;
  position: relative;
  box-sizing: border-box;
}

.quick-icon-withdraw::before {
  content: '¥';
  position: absolute;
  left: 50%;
  top: 49%;
  transform: translate(-50%, -50%);
  font-size: 9px;
  color: #2e88ff;
  font-weight: 600;
}

.quick-icon-withdraw::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 3px;
  width: 8px;
  height: 1px;
  background: #2e88ff;
}

.quick-icon-record::before {
  content: '';
  position: absolute;
  left: 2px;
  right: 2px;
  top: 5px;
  height: 1px;
  background: #2e88ff;
}

.quick-icon-record::after {
  content: '';
  position: absolute;
  width: 6px;
  height: 2px;
  border: 1px solid #2e88ff;
  border-bottom: 0;
  border-radius: 3px 3px 0 0;
  left: 50%;
  top: -4px;
  transform: translateX(-50%);
}

.quick-text {
  color: #197be8;
  font-size: 15px;
  font-weight: 500;
}

.records-wrap {
  margin: 12px;
  margin-top: 0;
  border-radius: 12px;
  background: #ffffff;
  overflow: hidden;
}

.tabs {
  height: 62px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f0f1f3;
}

.tab-item {
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.tab-text {
  font-size: 34rpx;
  color: #333740;
}

.tab-item.active .tab-text {
  color: #2081ee;
  font-weight: 600;
}

.tab-line {
  position: absolute;
  bottom: 10px;
  width: 30px;
  height: 4px;
  border-radius: 3px;
  background: #2081ee;
}

.toolbar {
  height: 50px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
}

.toolbar-btn-right {
  justify-content: flex-end;
}

.toolbar-text {
  font-size: 15px;
  color: #41464f;
}

.caret {
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 7px solid #31343b;
}

.record-list {
  padding: 0 12px;
}

.record-item {
  min-height: 84px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f1f2f4;
  padding: 8px 0;
}

.record-left {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}

.record-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.record-icon-box.dashed {
  border: 1px dashed #cfd3d8;
}

.record-icon {
  width: 32px;
  height: 32px;
}

.record-content {
  margin-left: 10px;
  min-width: 0;
}

.record-title {
  display: block;
  color: #3b3f46;
  font-size: 17px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.record-subtitle {
  display: block;
  margin-top: 4px;
  color: #9ba0a8;
  font-size: 15px;
  min-height: 24px;
}

.record-right {
  margin-left: 10px;
  text-align: right;
  flex-shrink: 0;
}

.record-amount {
  display: block;
  color: #3a3d44;
  font-size: 34rpx;
  font-weight: 500;
}

.record-meta {
  display: block;
  margin-top: 6px;
  color: #9ba0a8;
  font-size: 14px;
}

.empty-state {
  padding: 28px 0;
  text-align: center;
  color: #a0a6ae;
  font-size: 13px;
}

.mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 999;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: flex-end;
}

.month-sheet {
  width: 100%;
  background: #ffffff;
  border-radius: 18px 18px 0 0;
  overflow: hidden;
}

.month-sheet-header {
  height: 52px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.month-action {
  font-size: 16px;
}

.month-action-cancel {
  color: #999999;
}

.month-action-confirm {
  color: #2485ef;
}

.month-picker {
  width: 100%;
  height: 220px;
}

.picker-item {
  height: 54px;
  line-height: 54px;
  text-align: center;
  font-size: 18px;
  color: #333740;
}

.filter-sheet {
  width: 100%;
  min-height: 170px;
  background: #ffffff;
  border-radius: 18px 18px 0 0;
  padding: 12px 14px calc(20px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.filter-sheet-close {
  width: 24px;
  height: 24px;
  margin-left: auto;
  color: #4a4e55;
  font-size: 22px;
  line-height: 24px;
  text-align: center;
}

.filter-options {
  margin-top: 8px;
  display: flex;
  gap: 10px;
}

.filter-option {
  height: 48px;
  min-width: 126px;
  border: 1px solid #eceff2;
  border-radius: 8px;
  padding: 0 14px;
  display: flex;
  align-items: center;
}

.filter-option.active {
  border-color: #2f84ff;
  background: #f2f8ff;
}

.filter-icon {
  width: 30px;
  height: 30px;
  margin-right: 10px;
}

.filter-text {
  color: #3a3e45;
  font-size: 26rpx;
  font-weight: 500;
}
</style>
