<template>
  <view class="page">
    <!-- Header -->
    <view class="header" :style="{ paddingTop: safeTop + 'px' }">
      <view class="nav-bar">
        <view class="back-btn" @click="handleBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="title">店铺营收</text>
      </view>
    </view>

    <!-- Content -->
    <scroll-view scroll-y class="content" :style="{ marginTop: (safeTop + 44) + 'px' }">
      
      <!-- Overview Section -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">营收数据概览</text>
          <picker 
            mode="selector" 
            :range="overviewRanges" 
            range-key="label" 
            :value="overviewRangeIndex" 
            @change="handleOverviewRangeChange"
          >
            <view class="picker-wrapper">
              <text class="picker-text">{{ overviewRanges[overviewRangeIndex].label }}</text>
              <text class="picker-arrow">▼</text>
            </view>
          </picker>
        </view>

        <view class="data-grid">
          <!-- Row 1 -->
          <view class="data-item">
            <text class="label">成交金额</text>
            <text class="value">¥ 12345.56</text>
            <view class="trend up">
              <text>较昨日</text>
              <text class="trend-icon">↑</text>
              <text>1234.11</text>
            </view>
          </view>
          <view class="data-item">
            <text class="label">访问人数</text>
            <text class="value">123456</text>
            <view class="trend down">
              <text>较昨日</text>
              <text class="trend-icon">↓</text>
              <text>1234.11</text>
            </view>
          </view>
          <view class="data-item">
            <text class="label">成交人数</text>
            <text class="value">123456</text>
            <view class="trend down">
              <text>较昨日</text>
              <text class="trend-icon">↓</text>
              <text>1234.11</text>
            </view>
          </view>

          <!-- Row 2 -->
          <view class="data-item">
            <text class="label">客单价</text>
            <text class="value">¥ 12345.56</text>
            <view class="trend up">
              <text>较昨日</text>
              <text class="trend-icon">↑</text>
              <text>1234.11</text>
            </view>
          </view>
          <view class="data-item">
            <text class="label">退款金额</text>
            <text class="value">¥ 123</text>
            <view class="trend down">
              <text>较昨日</text>
              <text class="trend-icon">↓</text>
              <text>1234.11</text>
            </view>
          </view>
          <view class="data-item">
            <text class="label">退还押金</text>
            <text class="value">¥ 1234</text>
            <view class="trend down">
              <text>较昨日</text>
              <text class="trend-icon">↓</text>
              <text>1234.11</text>
            </view>
          </view>
        </view>
      </view>

      <!-- Chart Section -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">店铺成交额</text>
          <picker 
            mode="selector" 
            :range="yearRanges" 
            :value="yearRangeIndex" 
            @change="handleYearRangeChange"
          >
            <view class="picker-wrapper">
              <text class="picker-text">{{ yearRanges[yearRangeIndex] }}年</text>
              <text class="picker-arrow">▼</text>
            </view>
          </picker>
        </view>
        
        <view class="chart-container">
          <qiun-data-charts 
            type="column"
            :opts="chartOpts"
            :chartData="chartData"
            :canvas2d="true"
            canvasId="revenueChart"
          />
          <!-- <view style="height: 200px; display: flex; align-items: center; justify-content: center; background-color: #f0f0f0;">
            <text>Chart Temporarily Disabled</text>
          </view> -->
        </view>
      </view>

      <!-- Bottom List -->
      <view class="list-section">
        <view class="list-item">
          <text class="list-label">已退还押金</text>
          <text class="list-value">¥ 123456.00</text>
        </view>
        <view class="list-item">
          <text class="list-label">未退还押金</text>
          <text class="list-value">¥ 123456.00</text>
        </view>
      </view>

    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { navigateBack } from '@/utils/router'

const safeTop = ref(0)

// Overview Picker Data
const overviewRanges = ref([
  { label: '昨天', value: 'yesterday' },
  { label: '近7天', value: '7days' },
  { label: '近30天', value: '30days' },
  { label: '近60天', value: '60days' },
  { label: '近90天', value: '90days' }
])
const overviewRangeIndex = ref(1) // Default to "近7天"

const handleOverviewRangeChange = (e) => {
  overviewRangeIndex.value = e.detail.value
  // TODO: Fetch data for new range
}

// Chart Picker Data
const currentYear = new Date().getFullYear()
const yearRanges = ref([
  currentYear,
  currentYear - 1,
  currentYear - 2,
  currentYear - 3,
  currentYear - 4
])
const yearRangeIndex = ref(0) // Default to current year

const handleYearRangeChange = (e) => {
  yearRangeIndex.value = e.detail.value
  // TODO: Fetch chart data for new year
}

// Chart Data
const chartData = ref({
  categories: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"],
  series: [
    {
      name: "成交额",
      data: [60, 40, 50, 80, 40, 60, 40, 45, 60, 50, 70, 70],
      textColor: '#666666',
      textSize: 12,
      format: 'yAxisDemo1',
      itemStyle: {
        color: (params) => {
          // Highlight the 4th bar (index 3)
          return params.dataIndex === 3 ? '#1890ff' : '#40a9ff'; 
        }
      }
    }
  ]
})

// Chart Options
const chartOpts = ref({
  color: ["#1890ff"],
  padding: [15, 15, 0, 5],
  enableScroll: false,
  legend: { show: false },
  xAxis: {
    disableGrid: true,
    axisLine: false,
    labelCount: 12, // Show all labels
    fontSize: 12
  },
  yAxis: {
    disabled: true, // Hide Y axis as per screenshot
    disableGrid: true,
    data: [{
      min: 0
    }]
  },
  extra: {
    column: {
      type: "group",
      width: 10, // Thin bars
      activeBgColor: "#000000",
      activeBgOpacity: 0.08,
      linearType: "custom",
      seriesGap: 5,
      categoryGap: 2,
      labelPosition: "outside"
    },
    tooltip: {
        showBox: true,
        bgColor: '#e6f7ff',
        fontColor: '#1890ff',
        borderRadius: 4,
        borderWidth: 0,
        bgOpacity: 0.9,
        formatter: (item, category, index, opts) => {
            return '¥' + item.data
        }
    },
    markLine: {
      type: 'dash',
      dashLength: 5,
      data: []
    }
  }
})

const handleBack = () => {
  navigateBack()
}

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
  border-bottom: 1rpx solid #eee;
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
  font-size: 32px;
  color: #333;
  font-weight: 300;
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

.section {
  background-color: #fff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.picker-wrapper {
  display: flex;
  align-items: center;
}

.picker-text {
  font-size: 14px;
  color: #666;
}

.picker-arrow {
  font-size: 12px;
  color: #999;
  margin-left: 4px;
}

/* Data Grid */
.data-grid {
  display: flex;
  flex-wrap: wrap;
}

.data-item {
  width: 33.33%;
  margin-bottom: 20px;
}

.label {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
  display: block;
  white-space: nowrap; /* Prevent wrapping */
}

.value {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
  display: block;
}

.trend {
  display: flex;
  align-items: center;
  font-size: 10px;
  color: #999;
}

.trend-icon {
  margin: 0 2px;
  font-size: 12px;
}

.trend.up {
  color: #999;
}

.trend.up .trend-icon, .trend.up :last-child {
  color: #52c41a; /* Green for up */
}

.trend.down {
  color: #999;
}

.trend.down .trend-icon, .trend.down :last-child {
  color: #ff4d4f; /* Red for down */
}

/* Chart */
.chart-container {
  width: 100%;
  height: 200px;
}

/* Bottom List */
.list-section {
  background-color: #fff;
  padding: 0 16px;
}

.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 50px;
  border-bottom: 1rpx solid #eee;
}

.list-item:last-child {
  border-bottom: none;
}

.list-label {
  font-size: 14px;
  color: #666;
}

.list-value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}
</style>
