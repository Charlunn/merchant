<template>
  <view class="rental-period-select-page">
    <!-- 导航栏 -->
    <view class="rental-period-navbar" :style="{ paddingTop: (statusBarHeight || 0) + 10 + 'px' }">
      <view class="rental-period-navbar-back" @click="handleBack">
        <text class="rental-period-navbar-back-icon">‹</text>
      </view>
      <text class="rental-period-navbar-title">租期选择</text>
    </view>

    <!-- 内容区域 -->
    <view class="rental-period-content">
      <!-- 标题 -->
      <view class="rental-period-header">
        <text class="rental-period-header-title">
          {{ pageMode === 'period' ? (selectStage === 'start' ? '选择起租日' : '选择到期日') : '选择起租日' }}
        </text>
        <text v-if="pageMode !== 'period' || selectStage === 'start'" class="rental-period-header-hint">
          提示:至低起租日为{{ minStartDate }},请确认您的选择!
        </text>
        <text v-if="pageMode === 'period' && selectStage === 'end'" class="rental-period-header-hint">
          提示:请选择到期日，到期日必须晚于起租日!
        </text>
      </view>

      <!-- 日历区域 -->
      <view class="rental-period-calendar">
        <!-- 月份切换 -->
        <view class="rental-period-month-header">
          <view class="rental-period-month-nav" @click="handlePrevMonth">
            <text class="rental-period-month-nav-icon">‹</text>
          </view>
          <text class="rental-period-month-text">{{ currentMonthText }}</text>
          <view class="rental-period-month-nav" @click="handleNextMonth">
            <text class="rental-period-month-nav-icon">›</text>
          </view>
        </view>

        <!-- 星期标题 -->
        <view class="rental-period-weekdays">
          <view
            v-for="(day, index) in weekdays"
            :key="index"
            class="rental-period-weekday"
          >
            <text class="rental-period-weekday-text">{{ day }}</text>
          </view>
        </view>

        <!-- 日历网格 -->
        <view class="rental-period-calendar-grid">
          <!-- 上个月的日期（灰色） -->
          <view
            v-for="day in prevMonthDays"
            :key="`prev-${day}`"
            class="rental-period-day rental-period-day-disabled"
          >
            <text class="rental-period-day-text">{{ day }}</text>
          </view>

          <!-- 当前月的日期 -->
          <view
            v-for="day in currentMonthDays"
            :key="`current-${day.date}`"
            class="rental-period-day"
            :class="{
              'rental-period-day-today': day.isToday && !day.isSelected && !day.isInRange,
              'rental-period-day-logistics': day.isLogistics && !day.isSelected && !day.isInRange,
              'rental-period-day-signed': day.isSigned && !day.isSelected && !day.isInRange,
              'rental-period-day-selected': day.isConfirmedStartDate || day.isConfirmedEndDate || day.isTempStartDate || day.isTempEndDate,
              'rental-period-day-in-range': day.isInRange,
              'rental-period-day-disabled': day.isDisabled
            }"
            @click="handleDayClick(day)"
          >
            <text class="rental-period-day-text">{{ day.date }}</text>
            <text v-if="day.isToday && !day.isSelected && !day.isInRange" class="rental-period-day-label">今天</text>
            <text v-if="day.isLogistics && !day.isSelected && !day.isInRange" class="rental-period-day-label">物流</text>
            <text v-if="day.isSigned && !day.isSelected && !day.isInRange" class="rental-period-day-label">签收</text>
            <text v-if="day.isStartDate" class="rental-period-day-label">起租日</text>
            <text v-if="day.isEndDate" class="rental-period-day-label">到期日</text>
          </view>

          <!-- 下个月的日期 -->
          <view
            v-for="day in nextMonthDays"
            :key="`next-${day.date}`"
            class="rental-period-day"
              :class="{
                'rental-period-day-selected': day.isConfirmedStartDate || day.isConfirmedEndDate || day.isTempStartDate || day.isTempEndDate,
                'rental-period-day-in-range': day.isInRange,
                'rental-period-day-disabled': day.isDisabled
              }"
            @click="handleDayClick(day)"
          >
            <text class="rental-period-day-text">{{ day.date }}</text>
            <text v-if="day.isStartDate" class="rental-period-day-label">起租日</text>
            <text v-if="day.isEndDate" class="rental-period-day-label">到期日</text>
          </view>
        </view>

        <!-- 分隔线提示 -->
        <view v-if="pageMode !== 'period' || selectStage === 'start'" class="rental-period-divider">
          <text class="rental-period-divider-text">
            —————仅支持一个月内的起租时间—————
          </text>
        </view>
        <view v-if="pageMode === 'period' && selectStage === 'end'" class="rental-period-divider">
          <text class="rental-period-divider-text">
            —————请选择到期日（不受一个月限制）—————
          </text>
        </view>
      </view>

      <!-- 租期信息卡片 -->
      <view class="rental-period-info-card">
        <view class="rental-period-info-row">
          <text class="rental-period-info-label">预估租期:</text>
          <text class="rental-period-info-value">共{{ rentDays }}天</text>
        </view>
        <view class="rental-period-price-row">
          <text class="rental-period-price-origin">¥{{ dailyPrice }}/天</text>
          <text class="rental-period-price-current">¥{{ discountedPrice }}/天</text>
        </view>
        <text class="rental-period-note">
          快递运输期不计入租期,实际起租日为快递签收后第二天~
        </text>
        <view class="rental-period-date-row">
          <view class="rental-period-date-item">
            <text class="rental-period-date-label">预计租用起租日</text>
            <view class="rental-period-date-inputs">
              <view class="rental-period-date-input">{{ selectedStartYear }}</view>
              <view class="rental-period-date-input">{{ selectedStartMonth }}</view>
              <view class="rental-period-date-input">{{ selectedStartDay }}</view>
            </view>
          </view>
          <view class="rental-period-date-arrow">→</view>
          <view class="rental-period-date-item">
            <text class="rental-period-date-label">预计租用到期日</text>
            <view class="rental-period-date-input rental-period-date-input-full">
              {{ selectedEndDate }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部确认按钮 -->
    <view class="rental-period-footer">
      <!-- 自选租期模式：显示完成按钮 -->
      <template v-if="pageMode === 'period'">
        <view v-if="confirmedStartDate && confirmedEndDate" class="rental-period-confirm-btn" @click="handleFinalConfirm">
          <text class="rental-period-confirm-btn-text">完成</text>
        </view>
      </template>
      <!-- 选择起租日期模式：直接确认 -->
      <template v-else>
        <view class="rental-period-confirm-btn" @click="handleConfirm">
          <text class="rental-period-confirm-btn-text">确认</text>
        </view>
      </template>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { navigateBack } from '@/utils/router'
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { countRent } from '@/services/product'

// 状态栏高度
const statusBarHeight = useStatusBarHeight()

// 页面模式：'period' 选择租期天数，'date' 选择起租日期
const pageMode = ref('date')

// 星期标题
const weekdays = ['日', '一', '二', '三', '四', '五', '六']

// 当前显示的月份
const currentMonth = ref(new Date())
const selectedDate = ref(null) // 临时选中的起租日期（未确认）
const confirmedStartDate = ref(null) // 已确认的起租日期
const selectedEndDateValue = ref(null) // 临时选中的到期日期（未确认）
const confirmedEndDate = ref(null) // 已确认的到期日期
const selectStage = ref('start') // 选择阶段：'start' 选择起租日，'end' 选择到期日
const rentDays = ref(365) // 租期天数（从外部传入或默认值）
const selectedRentDays = ref('365') // 选中的租期天数
const customRentDays = ref('') // 自定义租期天数
const minDays = ref(0)
const maxDays = ref(0)

// 租期天数选项
const periodDayOptions = [
  { label: '90天', value: '90' },
  { label: '180天', value: '180' },
  { label: '365天', value: '365' },
  { label: '400天', value: '400' },
  { label: '500天', value: '500' },
  { label: '1000天', value: '1000' }
]

// 最低起租日期（从外部传入，默认为今天+4天）
const minStartDate = ref('')
const minStartDateObj = ref(null)

// 价格信息
const dailyPrice = ref('17.48')
const discountedPrice = ref('16.66')
const totalRentAmount = ref('')
const firstPeriodRent = ref('')
const expiryPurchase = ref('')
const rentPerPeriod = ref('')
const spuId = ref(null)
const leasePlanId = ref(null)
const buyNum = ref(1)
const depositAmount = ref(0)

// 当前月份文本
const currentMonthText = computed(() => {
  const year = currentMonth.value.getFullYear()
  const month = String(currentMonth.value.getMonth() + 1).padStart(2, '0')
  return `${year}.${month}`
})

// 选中的起租日期（年、月、日）
const selectedStartYear = computed(() => {
  const date = confirmedStartDate.value || selectedDate.value
  if (!date) return '2026'
  return String(date.getFullYear())
})

const selectedStartMonth = computed(() => {
  const date = confirmedStartDate.value || selectedDate.value
  if (!date) return '02'
  return String(date.getMonth() + 1).padStart(2, '0')
})

const selectedStartDay = computed(() => {
  const date = confirmedStartDate.value || selectedDate.value
  if (!date) return '06'
  return String(date.getDate()).padStart(2, '0')
})

// 预计到期日期
const selectedEndDate = computed(() => {
  // 如果已确认了到期日，使用已确认的
  if (confirmedEndDate.value) {
    return formatDate(confirmedEndDate.value)
  }
  // 如果临时选择了到期日（自选租期模式），使用临时选择的
  if (pageMode.value === 'period' && selectedEndDateValue.value) {
    return formatDate(selectedEndDateValue.value)
  }
  // 否则根据起租日和租期天数计算
  const startDate = confirmedStartDate.value || selectedDate.value
  if (!startDate) return '2027-02-05'
  const endDate = new Date(startDate)
  endDate.setDate(endDate.getDate() + rentDays.value)
  return formatDate(endDate)
})

// 验证租期是否有效（最低7天）
const isValidRentPeriod = computed(() => {
  if (!confirmedStartDate.value || !selectedEndDateValue.value) {
    return false
  }
  const diffTime = selectedEndDateValue.value.getTime() - confirmedStartDate.value.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  const min = Number(minDays.value || 0) || 0
  const max = Number(maxDays.value || 0) || 0
  if (max > 0) {
    return diffDays >= Math.max(min, 1) && diffDays <= max
  }
  return diffDays >= Math.max(min, 1)
})

// 获取月份的第一天是星期几
const getFirstDayOfMonth = (date) => {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1)
  return firstDay.getDay()
}

// 获取月份的天数
const getDaysInMonth = (date) => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

// 判断日期是否是今天
const isToday = (date) => {
  const today = new Date()
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  )
}

// 判断日期是否被禁用（小于最低起租日期）
const isDateDisabled = (date) => {
  if (!minStartDateObj.value) return false
  const dateStr = formatDate(date)
  const minStr = formatDate(minStartDateObj.value)
  return dateStr < minStr
}

// 格式化日期为 YYYY-MM-DD
const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 上个月的日期（用于填充）
const prevMonthDays = computed(() => {
  const firstDay = getFirstDayOfMonth(currentMonth.value)
  const prevMonth = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() - 1, 0)
  const daysInPrevMonth = prevMonth.getDate()
  const days = []
  for (let i = firstDay - 1; i >= 0; i--) {
    days.push(daysInPrevMonth - i)
  }
  return days
})

// 当前月的日期
const currentMonthDays = computed(() => {
  const daysInMonth = getDaysInMonth(currentMonth.value)
  const days = []
  const today = new Date()
  
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth(), i)
    const dateStr = formatDate(date)
    
    // 判断是否是今天
    const isTodayDate = isToday(date)
    
    // 判断是否是物流日（今天+2天）
    const logisticsDate = new Date(today)
    logisticsDate.setDate(logisticsDate.getDate() + 2)
    const isLogistics = formatDate(date) === formatDate(logisticsDate)
    
    // 判断是否是签收日（今天+3天）
    const signedDate = new Date(today)
    signedDate.setDate(signedDate.getDate() + 3)
    const isSigned = formatDate(date) === formatDate(signedDate)
    
    // 判断是否是已确认的起租日
    const isConfirmedStartDate = confirmedStartDate.value && formatDate(date) === formatDate(confirmedStartDate.value)
    
    // 判断是否是已确认的到期日
    const isConfirmedEndDate = confirmedEndDate.value && formatDate(date) === formatDate(confirmedEndDate.value)
    
    // 判断是否是临时选中的起租日
    const isTempStartDate = selectedDate.value && formatDate(date) === formatDate(selectedDate.value) && !isConfirmedStartDate
    
    // 判断是否是临时选中的到期日
    const isTempEndDate = selectedEndDateValue.value && formatDate(date) === formatDate(selectedEndDateValue.value) && !isConfirmedEndDate
    
    // 判断是否在起租日和到期日之间（已确认的，不包括起租日和到期日本身）
    const isInRange = confirmedStartDate.value && confirmedEndDate.value && 
      date > confirmedStartDate.value && date < confirmedEndDate.value
    
    // 判断是否被选中（已确认或临时选中）
    const isSelected = isConfirmedStartDate || isConfirmedEndDate || isTempStartDate || isTempEndDate
    
    // 判断是否是起租日（用于显示标签）
    const isStartDate = isConfirmedStartDate || isTempStartDate
    
    // 判断是否是到期日（用于显示标签）
    const isEndDate = isConfirmedEndDate || isTempEndDate
    
    // 判断是否被禁用
    let isDisabled = false
    if (pageMode.value === 'period' && selectStage.value === 'end') {
      // 选择到期日时，只禁用小于已确认起租日的日期
      const startDate = confirmedStartDate.value || selectedDate.value
      if (startDate && date < startDate) {
        isDisabled = true
      }
    } else {
      // 选择起租日时，使用原有逻辑
      isDisabled = isDateDisabled(date)
    }
    
    days.push({
      date: i,
      fullDate: date,
      dateStr: dateStr,
      isToday: isTodayDate,
      isLogistics: isLogistics,
      isSigned: isSigned,
      isSelected: isSelected,
      isConfirmedStartDate: isConfirmedStartDate,
      isConfirmedEndDate: isConfirmedEndDate,
      isTempStartDate: isTempStartDate,
      isTempEndDate: isTempEndDate,
      isInRange: isInRange,
      isStartDate: isStartDate,
      isEndDate: isEndDate,
      isDisabled: isDisabled
    })
  }
  
  return days
})

// 下个月的日期（用于填充）
const nextMonthDays = computed(() => {
  const firstDay = getFirstDayOfMonth(currentMonth.value)
  const daysInMonth = getDaysInMonth(currentMonth.value)
  const usedCells = firstDay + daysInMonth
  const remainingCells = Math.ceil(usedCells / 7) * 7 - usedCells // 补齐到整行
  const days = []
  const nextMonth = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() + 1, 1)
  
  for (let i = 1; i <= remainingCells && i <= 14; i++) { // 最多显示14天
    const date = new Date(nextMonth)
    date.setDate(i)
    const dateStr = formatDate(date)
    
    // 判断是否是已确认的起租日
    const isConfirmedStartDate = confirmedStartDate.value && formatDate(date) === formatDate(confirmedStartDate.value)
    
    // 判断是否是已确认的到期日
    const isConfirmedEndDate = confirmedEndDate.value && formatDate(date) === formatDate(confirmedEndDate.value)
    
    // 判断是否是临时选中的起租日
    const isTempStartDate = selectedDate.value && formatDate(date) === formatDate(selectedDate.value) && !isConfirmedStartDate
    
    // 判断是否是临时选中的到期日
    const isTempEndDate = selectedEndDateValue.value && formatDate(date) === formatDate(selectedEndDateValue.value) && !isConfirmedEndDate
    
    // 判断是否在起租日和到期日之间（已确认的，不包括起租日和到期日本身）
    const isInRange = confirmedStartDate.value && confirmedEndDate.value && 
      date > confirmedStartDate.value && date < confirmedEndDate.value
    
    // 判断是否被选中（已确认或临时选中）
    const isSelected = isConfirmedStartDate || isConfirmedEndDate || isTempStartDate || isTempEndDate
    
    // 判断是否是起租日（用于显示标签）
    const isStartDate = isConfirmedStartDate || isTempStartDate
    
    // 判断是否是到期日（用于显示标签）
    const isEndDate = isConfirmedEndDate || isTempEndDate
    
    // 判断是否被禁用
    let isDisabled = false
    if (pageMode.value === 'period' && selectStage.value === 'end') {
      // 选择到期日时，只禁用小于已确认起租日的日期
      const startDate = confirmedStartDate.value || selectedDate.value
      if (startDate && date < startDate) {
        isDisabled = true
      }
    } else {
      // 选择起租日时，下个月的日期都禁用
      isDisabled = true
    }
    
    days.push({
      date: i,
      fullDate: date,
      dateStr: dateStr,
      isSelected: isSelected,
      isConfirmedStartDate: isConfirmedStartDate,
      isConfirmedEndDate: isConfirmedEndDate,
      isTempStartDate: isTempStartDate,
      isTempEndDate: isTempEndDate,
      isInRange: isInRange,
      isStartDate: isStartDate,
      isEndDate: isEndDate,
      isDisabled: isDisabled
    })
  }
  return days
})

// 点击日期
const handleDayClick = (day) => {
  if (day.isDisabled) {
    if (pageMode.value === 'period' && selectStage.value === 'end') {
      uni.showToast({
        title: '到期日不能早于起租日',
        icon: 'none',
        duration: 2000
      })
    } else {
      uni.showToast({
        title: `起租日不能早于${minStartDate.value}`,
        icon: 'none',
        duration: 2000
      })
    }
    return
  }
  
  if (pageMode.value === 'period') {
    // 自选租期模式
    // 如果点击的是已确认的起租日，则取消起租日
    if (confirmedStartDate.value && formatDate(day.fullDate) === formatDate(confirmedStartDate.value)) {
      // 必须先取消到期日才能取消起租日
      if (confirmedEndDate.value) {
        uni.showToast({
          title: '请先取消到期日',
          icon: 'none',
          duration: 2000
        })
        return
      }
      confirmedStartDate.value = null
      selectedDate.value = null
      selectStage.value = 'start'
      return
    }
    
    // 如果点击的是已确认的到期日，则取消到期日
    if (confirmedEndDate.value && formatDate(day.fullDate) === formatDate(confirmedEndDate.value)) {
      confirmedEndDate.value = null
      selectedEndDateValue.value = null
      rentDays.value = 365 // 重置为默认值
      return
    }
    
    if (!confirmedStartDate.value) {
      // 第一次点击：确认起租日
      confirmedStartDate.value = day.fullDate
      selectedDate.value = day.fullDate
      selectStage.value = 'end' // 切换到选择到期日阶段
      // 切换到起租日所在月份
      currentMonth.value = new Date(day.fullDate.getFullYear(), day.fullDate.getMonth(), 1)
    } else if (!confirmedEndDate.value) {
      // 第二次点击：确认到期日
      if (day.fullDate <= confirmedStartDate.value) {
        uni.showToast({
          title: '到期日必须晚于起租日',
          icon: 'none',
          duration: 2000
        })
        return
      }
      confirmedEndDate.value = day.fullDate
      selectedEndDateValue.value = day.fullDate
      // 计算租期天数
      const diffTime = day.fullDate.getTime() - confirmedStartDate.value.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      const min = Number(minDays.value || 0) || 0
      const max = Number(maxDays.value || 0) || 0
      if (diffDays < Math.max(min, 1) || (max > 0 && diffDays > max)) {
        uni.showToast({
          title: `租期需在${min || 1}-${max || '∞'}天`,
          icon: 'none',
          duration: 2000
        })
        confirmedEndDate.value = null
        selectedEndDateValue.value = null
        return
      }
      rentDays.value = diffDays
    }
  } else {
    // 选择起租日期模式
    selectedDate.value = day.fullDate
  }
}

// 上一个月
const handlePrevMonth = () => {
  const newDate = new Date(currentMonth.value)
  newDate.setMonth(newDate.getMonth() - 1)
  currentMonth.value = newDate
}

// 下一个月
const handleNextMonth = () => {
  const newDate = new Date(currentMonth.value)
  newDate.setMonth(newDate.getMonth() + 1)
  currentMonth.value = newDate
}

// 选择租期天数
const handleRentDaysSelect = (value) => {
  const v = parseInt(value)
  const min = Number(minDays.value || 0) || 0
  const max = Number(maxDays.value || 0) || 0
  if ((min > 0 && v < min) || (max > 0 && v > max)) {
    uni.showToast({
      title: `租期需在${min || 1}-${max || '∞'}天`,
      icon: 'none'
    })
    return
  }
  selectedRentDays.value = value
  customRentDays.value = '' // 清空自定义输入
  rentDays.value = v
  fetchRentCalc()
}

// 自定义租期天数输入
const handleCustomRentDaysInput = (e) => {
  const value = e.detail.value
  if (value) {
    const days = parseInt(value)
    if (!isNaN(days) && days > 0) {
      const min = Number(minDays.value || 0) || 0
      const max = Number(maxDays.value || 0) || 0
      if ((min > 0 && days < min) || (max > 0 && days > max)) {
        uni.showToast({
          title: `租期需在${min || 1}-${max || '∞'}天`,
          icon: 'none'
        })
        return
      }
      selectedRentDays.value = '' // 清空预设选择
      rentDays.value = days
      fetchRentCalc()
    }
  }
}

// 返回
const handleBack = () => {
  navigateBack()
}

// 取消起租日
const handleCancelStartDate = () => {
  // 必须先取消到期日才能取消起租日
  if (confirmedEndDate.value) {
    uni.showToast({
      title: '请先取消到期日',
      icon: 'none'
    })
    return
  }
  confirmedStartDate.value = null
  selectedDate.value = null
  selectStage.value = 'start'
}

// 取消到期日
const handleCancelEndDate = () => {
  confirmedEndDate.value = null
  selectedEndDateValue.value = null
  rentDays.value = 365 // 重置为默认值
}

// 最终确认
const handleFinalConfirm = () => {
  // 返回起租日、到期日和租期天数
  const result = {
    startDate: formatDate(confirmedStartDate.value),
    endDate: formatDate(confirmedEndDate.value),
    rentDays: rentDays.value
  }
  
  // 通过事件传递结果
  uni.$emit('rentalPeriodSelected', result)
  
  navigateBack()
}

// 确认（选择起租日期模式）
const handleConfirm = () => {
  // 选择起租日期模式
  if (!selectedDate.value) {
    uni.showToast({
      title: '请选择起租日期',
      icon: 'none'
    })
    return
  }
  
  // 返回选择结果
  const result = {
    startDate: formatDate(selectedDate.value),
    rentDays: rentDays.value,
    endDate: selectedEndDate.value
  }
  
  // 通过事件或存储传递结果
  uni.$emit('rentalPeriodSelected', result)
  
  navigateBack()
}
const fetchRentCalc = async () => {
  if (!spuId.value || !leasePlanId.value || !rentDays.value || buyNum.value <= 0) return
  try {
    const resp = await countRent({
      id: Number(spuId.value),
      leasePlanId: Number(leasePlanId.value),
      rentDate: Number(rentDays.value),
      buyNum: Number(buyNum.value),
      deposit: Number(depositAmount.value || 0)
    })
    const d = resp?.data || null
    if (d) {
      totalRentAmount.value = d.totalRentAmount || ''
      firstPeriodRent.value = d.firstPeriodRent || ''
      expiryPurchase.value = d.expiryPurchase || ''
      rentPerPeriod.value = d.rentPerPeriod || ''
      const days = Number(rentDays.value) || 1
      if (d.totalRentAmount) {
        const pr = parseFloat(d.totalRentAmount)
        if (!isNaN(pr) && days > 0) {
          dailyPrice.value = (pr / days).toFixed(2)
        }
      }
      if (d.rentPerPeriod) {
        discountedPrice.value = String(d.rentPerPeriod)
      }
    }
  } catch (_) {}
}

onLoad((options) => {
  // 接收参数，判断页面模式
  if (options.mode === 'period') {
    pageMode.value = 'period'
    selectStage.value = 'start' // 初始化为选择起租日阶段
    // 如果有传入的租期天数，保存为默认值
    if (options.rentDays) {
      const days = parseInt(options.rentDays) || 365
      rentDays.value = days
      selectedRentDays.value = String(days)
      // 检查是否在预设选项中
      const exists = periodDayOptions.some(opt => opt.value === String(days))
      if (!exists) {
        customRentDays.value = String(days)
        selectedRentDays.value = ''
      }
    }
    if (options.spuId) spuId.value = options.spuId
    if (options.leasePlanId) leasePlanId.value = options.leasePlanId
    if (options.buyNum) buyNum.value = parseInt(options.buyNum) || 1
    if (options.deposit) depositAmount.value = Number(options.deposit) || 0
    if (options.minDays) minDays.value = parseInt(options.minDays) || 0
    if (options.maxDays) maxDays.value = parseInt(options.maxDays) || 0
    // 计算最低起租日期（今天+4天，即物流+签收+1天）
    const today = new Date()
    const minDate = new Date(today)
    minDate.setDate(minDate.getDate() + 4)
    minStartDateObj.value = minDate
    minStartDate.value = formatDate(minDate)
    if (options.baseDailyRent) {
      const v = Number(options.baseDailyRent)
      if (!isNaN(v)) {
        dailyPrice.value = v.toFixed(2)
        discountedPrice.value = v.toFixed(2)
      }
    }
    fetchRentCalc()
    return // 选择租期模式不需要初始化其他日期相关逻辑
  }
  
  // 选择起租日期模式
  pageMode.value = 'date'
  
  // 接收参数
  if (options.rentDays) {
    rentDays.value = parseInt(options.rentDays) || 365
  }
  if (options.minDays) minDays.value = parseInt(options.minDays) || 0
  if (options.maxDays) maxDays.value = parseInt(options.maxDays) || 0
  if (options.spuId) spuId.value = options.spuId
  if (options.leasePlanId) leasePlanId.value = options.leasePlanId
  if (options.buyNum) buyNum.value = parseInt(options.buyNum) || 1
  if (options.deposit) depositAmount.value = Number(options.deposit) || 0
  
  // 计算最低起租日期（今天+4天，即物流+签收+1天）
  const today = new Date()
  const minDate = new Date(today)
  minDate.setDate(minDate.getDate() + 4)
  minStartDateObj.value = minDate
  minStartDate.value = formatDate(minDate)
  if (options.baseDailyRent) {
    const v = Number(options.baseDailyRent)
    if (!isNaN(v)) {
      dailyPrice.value = v.toFixed(2)
      discountedPrice.value = v.toFixed(2)
    }
  }
  
  // 处理传入的起租日期
  if (options.startDate) {
    const dateStr = options.startDate.replace(/\./g, '-')
    const date = new Date(dateStr)
    if (!isNaN(date.getTime()) && !isDateDisabled(date)) {
      selectedDate.value = date
      currentMonth.value = new Date(date.getFullYear(), date.getMonth(), 1)
    }
  }
  
  // 如果没有传入起租日期或传入的日期无效，默认选择最低起租日期
  if (!selectedDate.value) {
    selectedDate.value = new Date(minDate)
    currentMonth.value = new Date(minDate.getFullYear(), minDate.getMonth(), 1)
  }
  fetchRentCalc()
})
</script>

<style lang="scss" scoped>
.rental-period-select-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: calc(100rpx + env(safe-area-inset-bottom));
}

.rental-period-navbar {
  display: flex;
  align-items: center;
  padding: 0 32rpx;
  padding-top: 0;
  padding-bottom: 20rpx;
  min-height: 88rpx;
  background-color: #ffffff;
  border-bottom: 1rpx solid #f0f0f0;
  position: relative;
}

.rental-period-navbar-back {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  left: 32rpx;
  z-index: 1;
}

.rental-period-navbar-back-icon {
  font-size: 50rpx;
  color: #333333;
  font-weight: 300;
  line-height: 1;
}

.rental-period-navbar-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
  flex: 1;
  text-align: center;
}

.rental-period-content {
  padding: 32rpx;
}

.rental-period-header {
  margin-bottom: 32rpx;
}

.rental-period-header-title {
  display: block;
  font-size: 40rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 16rpx;
  text-align: center;
}

.rental-period-header-hint {
  display: block;
  font-size: 24rpx;
  color: #ff6b35;
  line-height: 1.5;
  text-align: center;
}

.rental-period-days-selector {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 32rpx;
}

.rental-period-days-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  margin-bottom: 32rpx;
}

.rental-period-day-btn {
  flex: 0 0 auto;
  padding: 16rpx 32rpx;
  background-color: #ffffff;
  border: 2rpx solid #ebedf0;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 120rpx;
}

.rental-period-day-btn-active {
  background-color: #ff6b35;
  border-color: #ff6b35;
}

.rental-period-day-btn-text {
  font-size: 28rpx;
  color: #323233;
}

.rental-period-day-btn-active .rental-period-day-btn-text {
  color: #ffffff;
}

.rental-period-custom-input {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background-color: #f7f8fa;
  border-radius: 8rpx;
}

.rental-period-custom-input-label {
  font-size: 28rpx;
  color: #323233;
  margin-right: 16rpx;
  flex-shrink: 0;
}

.rental-period-custom-input-field {
  flex: 1;
  font-size: 28rpx;
  color: #323233;
  background-color: #ffffff;
  border: 2rpx solid #ebedf0;
  border-radius: 8rpx;
  padding: 16rpx 20rpx;
}

.rental-period-calendar {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 32rpx;
}

.rental-period-month-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32rpx;
}

.rental-period-month-nav {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.rental-period-month-nav-icon {
  font-size: 40rpx;
  color: #333333;
  font-weight: 300;
}

.rental-period-month-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.rental-period-weekdays {
  display: flex;
  margin-bottom: 16rpx;
}

.rental-period-weekday {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64rpx;
}

.rental-period-weekday-text {
  font-size: 28rpx;
  color: #969799;
}

.rental-period-calendar-grid {
  display: flex;
  flex-wrap: wrap;
}

.rental-period-day {
  width: calc(100% / 7);
  height: 120rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: pointer;
  margin-bottom: 8rpx;
}

.rental-period-day-text {
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 4rpx;
}

.rental-period-day-label {
  font-size: 20rpx;
  color: #ffffff;
  position: absolute;
  bottom: 8rpx;
}

.rental-period-day-disabled {
  .rental-period-day-text {
    color: #c8c9cc;
  }
}

.rental-period-day-today {
  .rental-period-day-text {
    color: #333333;
    font-weight: 600;
  }
  .rental-period-day-label {
    color: #969799;
  }
}

.rental-period-day-logistics {
  .rental-period-day-text {
    color: #333333;
  }
  .rental-period-day-label {
    color: #969799;
  }
}

.rental-period-day-signed {
  .rental-period-day-text {
    color: #333333;
  }
  .rental-period-day-label {
    color: #969799;
  }
}

.rental-period-day-selected {
  background-color: #ff6b35;
  border-radius: 8rpx;
  
  .rental-period-day-text {
    color: #ffffff;
    font-weight: 600;
  }
  .rental-period-day-label {
    color: #ffffff;
    font-size: 20rpx;
  }
}

.rental-period-day-today .rental-period-day-label {
  font-size: 20rpx;
  color: #969799;
}

.rental-period-day-logistics .rental-period-day-label {
  font-size: 20rpx;
  color: #969799;
}

.rental-period-day-signed .rental-period-day-label {
  font-size: 20rpx;
  color: #969799;
}

.rental-period-day-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  
  .rental-period-day-text {
    color: #c8c9cc;
  }
}

.rental-period-divider {
  margin-top: 32rpx;
  text-align: center;
}

.rental-period-divider-text {
  font-size: 24rpx;
  color: #c8c9cc;
}

.rental-period-info-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
}

.rental-period-info-row {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.rental-period-info-label {
  font-size: 28rpx;
  color: #333333;
  margin-right: 8rpx;
}

.rental-period-info-value {
  font-size: 28rpx;
  color: #333333;
  font-weight: 600;
}

.rental-period-price-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.rental-period-price-origin {
  font-size: 24rpx;
  color: #969799;
  text-decoration: line-through;
}

.rental-period-price-current {
  font-size: 32rpx;
  color: #ee0a24;
  font-weight: 600;
}

.rental-period-note {
  display: block;
  font-size: 24rpx;
  color: #969799;
  line-height: 1.5;
  margin-bottom: 32rpx;
}

.rental-period-date-row {
  display: flex;
  align-items: flex-end;
  gap: 16rpx;
}

.rental-period-date-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.rental-period-date-label {
  font-size: 24rpx;
  color: #969799;
}

.rental-period-date-inputs {
  display: flex;
  gap: 8rpx;
}

.rental-period-date-input {
  flex: 1;
  height: 64rpx;
  background-color: #f7f8fa;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  color: #333333;
  
  &-full {
    flex: none;
    padding: 0 24rpx;
  }
}

.rental-period-date-arrow {
  font-size: 32rpx;
  color: #ff6b35;
  margin-bottom: 12rpx;
}

.rental-period-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  border-top: 1rpx solid #f0f0f0;
  z-index: 100;
}

.rental-period-footer-buttons {
  display: flex;
  gap: 20rpx;
  align-items: center;
}

.rental-period-confirm-btn {
  flex: 1;
  height: 88rpx;
  background-color: #ff6b35;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rental-period-confirm-btn-disabled {
  background-color: #ebedf0;
  pointer-events: none;
  
  .rental-period-confirm-btn-text {
    color: #c8c9cc;
  }
}

.rental-period-confirm-btn-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
}

.rental-period-cancel-btn {
  padding: 0 32rpx;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 44rpx;
  text-align: center;
  background-color: #f7f8fa;
  border: 2rpx solid #ebedf0;
}

.rental-period-cancel-btn-text {
  font-size: 32rpx;
  color: #323233;
  font-weight: 500;
}

.rental-period-day-in-range {
  background-color: #ffe5d9;
  border-radius: 8rpx;
  
  .rental-period-day-text {
    color: #ff6b35;
    font-weight: 500;
  }
}
</style>
