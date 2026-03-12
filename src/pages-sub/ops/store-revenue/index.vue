<template>
  <view class="page">
    <OverlayNavBar title="店铺营收" :withSpacer="true" />

    <view class="content">
      <view class="section">
        <view class="section-header">
          <text class="section-title">营收数据概览</text>
          <view class="picker-trigger" @click="openOverviewPicker">
            <text class="picker-text">{{ overviewRanges[overviewRangeIndex].label }}</text>
            <image class="picker-arrow" src="/static/merchant/common/arrow-down.png" mode="aspectFit" />
          </view>
        </view>

        <view class="data-grid">
          <view class="data-item" v-for="item in overviewMetrics" :key="item.key">
            <text class="label">{{ item.label }}</text>
            <text class="value">{{ item.value }}</text>
            <view class="trend" :class="item.trendType">
              <text>较昨日</text>
              <text class="trend-icon">{{ item.trendType === 'up' ? '↑' : '↓' }}</text>
              <text>{{ item.trendValue }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="section chart-section">
        <view class="section-header">
          <text class="section-title">店铺成交额</text>
          <view class="picker-trigger" @click="openYearPicker">
            <text class="picker-text">{{ yearRanges[yearRangeIndex] }}年</text>
            <image class="picker-arrow" src="/static/merchant/common/arrow-down.png" mode="aspectFit" />
          </view>
        </view>

        <view class="chart-container">
          <view class="chart-bars">
            <view
              class="bar-item"
              v-for="(item, idx) in chartSeries"
              :key="item.month"
              @click="selectedBarIndex = idx"
            >
              <view v-if="selectedBarIndex === idx" class="bar-badge">¥{{ selectedRevenueAmount }}</view>
              <view class="bar" :class="{ active: selectedBarIndex === idx }" :style="{ height: `${item.height}%` }"></view>
              <text class="bar-label" :class="{ active: selectedBarIndex === idx }">{{ item.month }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="list-section">
        <view class="list-item">
          <text class="list-label">已退还押金</text>
          <text class="list-value">¥123456.00</text>
        </view>
        <view class="list-item">
          <text class="list-label">未退还押金</text>
          <text class="list-value">¥123456.00</text>
        </view>
      </view>
      <view class="bottom-space" />
    </view>

    <view v-if="showOverviewPicker" class="mask" @click="cancelOverviewPicker">
      <view class="sheet" @click.stop>
        <view class="sheet-header">
          <text class="sheet-action cancel" @click="cancelOverviewPicker">取消</text>
          <text class="sheet-title">营收数据时间</text>
          <text class="sheet-action confirm" @click="confirmOverviewPicker">确定</text>
        </view>
        <picker-view class="sheet-picker" :value="[tempOverviewIndex]" indicator-style="height: 84rpx" @change="handleOverviewPickerChange">
          <picker-view-column>
            <view v-for="item in overviewRanges" :key="item.value" class="sheet-item">{{ item.label }}</view>
          </picker-view-column>
        </picker-view>
      </view>
    </view>

    <view v-if="showYearPicker" class="mask" @click="cancelYearPicker">
      <view class="sheet" @click.stop>
        <view class="sheet-header">
          <text class="sheet-action cancel" @click="cancelYearPicker">取消</text>
          <text class="sheet-title">营收数据时间</text>
          <text class="sheet-action confirm" @click="confirmYearPicker">确定</text>
        </view>
        <picker-view class="sheet-picker" :value="[tempYearIndex]" indicator-style="height: 84rpx" @change="handleYearPickerChange">
          <picker-view-column>
            <view v-for="(year, idx) in yearRanges" :key="`${year}-${idx}`" class="sheet-item">{{ year }}年</view>
          </picker-view-column>
        </picker-view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'

const overviewRanges = ref([
  { label: '昨天', value: 'yesterday' },
  { label: '近7天', value: '7days' },
  { label: '近30天', value: '30days' },
  { label: '近60天', value: '60days' },
  { label: '近90天', value: '90days' },
])
const overviewRangeIndex = ref(1)

const currentYear = new Date().getFullYear()
const yearRanges = ref([currentYear, currentYear - 1, currentYear - 2, currentYear - 3, currentYear - 4])
const yearRangeIndex = ref(0)

const showOverviewPicker = ref(false)
const showYearPicker = ref(false)
const tempOverviewIndex = ref(overviewRangeIndex.value)
const tempYearIndex = ref(yearRangeIndex.value)

const selectedBarIndex = ref(3)
const selectedRevenueAmount = ref('123456.56')

const monthlyRevenue = ref([60, 40, 50, 80, 40, 60, 40, 45, 60, 50, 70, 70])

const chartSeries = computed(() => {
  const max = Math.max(...monthlyRevenue.value)
  return monthlyRevenue.value.map((value, idx) => ({
    month: String(idx + 1).padStart(2, '0'),
    value,
    height: Math.max(20, Math.round((value / max) * 100)),
  }))
})

const overviewMetrics = ref([
  { key: 'amount', label: '成交金额', value: '¥12345.56', trendType: 'up', trendValue: '1234.11' },
  { key: 'visitor', label: '访问人数', value: '123456', trendType: 'down', trendValue: '1234.11' },
  { key: 'buyer', label: '成交人数', value: '123456', trendType: 'down', trendValue: '1234.11' },
  { key: 'unit', label: '客单价', value: '¥12345.56', trendType: 'up', trendValue: '1234.11' },
  { key: 'refund', label: '退款金额', value: '¥123', trendType: 'down', trendValue: '1234.11' },
  { key: 'deposit', label: '退还押金', value: '¥1234', trendType: 'down', trendValue: '1234.11' },
])

const openOverviewPicker = () => {
  tempOverviewIndex.value = overviewRangeIndex.value
  showOverviewPicker.value = true
}

const cancelOverviewPicker = () => {
  showOverviewPicker.value = false
}

const handleOverviewPickerChange = e => {
  tempOverviewIndex.value = e.detail.value[0]
}

const confirmOverviewPicker = () => {
  overviewRangeIndex.value = tempOverviewIndex.value
  showOverviewPicker.value = false
}

const openYearPicker = () => {
  tempYearIndex.value = yearRangeIndex.value
  showYearPicker.value = true
}

const cancelYearPicker = () => {
  showYearPicker.value = false
}

const handleYearPickerChange = e => {
  tempYearIndex.value = e.detail.value[0]
}

const confirmYearPicker = () => {
  yearRangeIndex.value = tempYearIndex.value
  showYearPicker.value = false
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f6f7;
}

.content {
  padding: 12rpx;
  box-sizing: border-box;
}

.section {
  background-color: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 14rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #333;
}

.picker-trigger {
  display: flex;
  align-items: center;
}

.picker-text {
  font-size: 28rpx;
  color: #333;
}

.picker-arrow {
  width: 16rpx;
  height: 10rpx;
  margin-left: 8rpx;
}

.data-grid {
  display: flex;
  flex-wrap: wrap;
}

.data-item {
  width: 33.33%;
  margin-bottom: 20rpx;
}

.label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 10rpx;
  display: block;
  white-space: nowrap;
}

.value {
  font-size: 38rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 6rpx;
  display: block;
}

.trend {
  display: flex;
  align-items: center;
  font-size: 22rpx;
  color: #999;
}

.trend-icon {
  margin: 0 4rpx;
  font-size: 22rpx;
}

.trend.up .trend-icon,
.trend.up :last-child {
  color: #1bb134;
}

.trend.down .trend-icon,
.trend.down :last-child {
  color: #d21f1f;
}

.chart-section {
  padding-bottom: 16rpx;
}

.chart-container {
  width: 100%;
  padding-top: 34rpx;
  overflow: hidden;
}

.chart-bars {
  height: 360rpx;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.bar-item {
  width: 46rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  position: relative;
  height: 100%;
}

.bar {
  width: 12rpx;
  border-radius: 10rpx;
  background: #5ca6f5;
  transition: all 0.2s;
}

.bar.active {
  background: #1F82EC;
}

.bar-badge {
  position: absolute;
  top: 10rpx;
  left: 50%;
  transform: translateX(-50%);
  min-width: 150rpx;
  text-align: center;
  padding: 6rpx 10rpx;
  border-radius: 8rpx;
  background: #e6f1fb;
  font-size: 28rpx;
  color: #1F82EC;
  white-space: nowrap;
}

.bar-label {
  margin-top: 12rpx;
  font-size: 30rpx;
  color: #333;
}

.bar-label.active {
  color: #fff;
  background: #1F82EC;
  border-radius: 20rpx;
  padding: 0 10rpx;
}

.list-section {
  background-color: #fff;
  padding: 0 22rpx;
  border-radius: 12rpx;
}

.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 88rpx;
  border-bottom: 1rpx solid #eee;
}

.list-item:last-child {
  border-bottom: none;
}

.list-label {
  font-size: 32rpx;
  color: #333;
}

.list-value {
  font-size: 34rpx;
  color: #333;
  font-weight: 500;
}

.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.sheet {
  width: 100%;
  background: #fff;
  border-radius: 28rpx 28rpx 0 0;
  overflow: hidden;
}

.sheet-header {
  height: 92rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.sheet-title {
  font-size: 32rpx;
  color: #333;
  font-weight: 600;
}

.sheet-action {
  font-size: 30rpx;
}

.sheet-action.cancel {
  color: #999;
}

.sheet-action.confirm {
  color: #1F82EC;
}

.sheet-picker {
  width: 100%;
  height: 420rpx;
}

.sheet-item {
  height: 84rpx;
  line-height: 84rpx;
  text-align: center;
  font-size: 32rpx;
  color: #333;
}

.bottom-space {
  height: 20rpx;
}
</style>
