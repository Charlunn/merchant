/**
 * 售后详情页
 * 职责：展示售后订单详情，支持查看进度
 * 使用者：订单列表页「查看进度」按钮
 */
<template>
  <view class="after-sale-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="售后" :withSpacer="true">
      <template #left>
        <image 
          class="order-nav-icon" 
          src="/static/mine/order-after-sales.png" 
          mode="aspectFit"
        />
      </template>
    </OverlayNavBar>

    <!-- 内容区域 -->
    <view class="order-content">
      <!-- 三段步骤条 -->
      <view class="after-sale-steps">
        <view class="after-sale-steps__row">
          <!-- dot 0 -->
          <view class="after-sale-steps__dot" :class="{ 
            'after-sale-steps__dot--completed': currentStepIndex > 0,
            'after-sale-steps__dot--active': currentStepIndex === 0 
          }"></view>
          <!-- seg 0 -->
          <view class="after-sale-steps__seg" :class="{ 'after-sale-steps__seg--active': currentStepIndex >= 1 }"></view>
          <!-- dot 1 -->
          <view class="after-sale-steps__dot" :class="{ 
            'after-sale-steps__dot--completed': currentStepIndex > 1,
            'after-sale-steps__dot--active': currentStepIndex === 1 
          }"></view>
          <!-- seg 1 -->
          <view class="after-sale-steps__seg" :class="{ 'after-sale-steps__seg--active': currentStepIndex >= 2 }"></view>
          <!-- dot 2 -->
          <view class="after-sale-steps__dot" :class="{ 
            'after-sale-steps__dot--active': currentStepIndex === 2 
          }"></view>
        </view>
        <view class="after-sale-steps__labels">
          <view
            v-for="(step, index) in steps"
            :key="index"
            class="after-sale-steps__label"
            :class="{ 
              'after-sale-steps__label--completed': currentStepIndex > index,
              'after-sale-steps__label--active': currentStepIndex === index 
            }"
          >
            {{ step.title }}
          </view>
        </view>
      </view>

      <!-- 状态说明卡 -->
      <view class="after-sale-status-card">
        <text class="after-sale-status-title">{{ statusTitle || '等待商家确认' }}</text>
        <text class="after-sale-status-desc">{{ statusDesc || '请耐心等待商家处理,若商家超时未处理,系统将自动退款给您。' }}</text>
      </view>

      <!-- 退货信息盒子（仅在寄回商品步骤显示） -->
      <view v-if="currentStepIndex === 1" class="return-info-box">
        <!-- 退货方式选择 -->
        <view class="return-method-selector">
          <view class="return-method-item" :class="{ 'active': selectedReturnMethod === 'pickup' }" @click="selectedReturnMethod = 'pickup'">
            <text class="return-method-title">上门取件</text>
            <text class="return-method-desc">1小时上门</text>
          </view>
          <view class="return-method-item" :class="{ 'active': selectedReturnMethod === 'station' }" @click="selectedReturnMethod = 'station'">
            <text class="return-method-title">驿站自寄</text>
            <text class="return-method-desc">免费包装</text>
          </view>
          <view class="return-method-item" :class="{ 'active': selectedReturnMethod === 'self' }" @click="selectedReturnMethod = 'self'">
            <text class="return-method-title">自行寄回</text>
            <text class="return-method-desc">需填写单号</text>
          </view>
        </view>
        
        <!-- 退货详情信息 -->
        <view class="return-detail-info">
          <!-- 上门时间选择（仅上门取件模式显示） -->
          <view v-if="selectedReturnMethod === 'pickup'" class="return-detail-item">
            <text class="return-detail-label">上门时间</text>
            <view class="address-wrapper">
              <view class="address-row" @click="showTimePickerDialog">
                <text class="address-text">{{ selectedTimeSlot || '1小时上门' }}</text>
                <text class="return-detail-arrow">›</text>
              </view>
            </view>
          </view>
          
          <!-- 站点选择（仅驿站自寄模式显示） -->
          <view v-if="selectedReturnMethod === 'station'" class="return-detail-item">
            <text class="return-detail-label">选择站点</text>
            <view class="address-wrapper">
              <view class="address-row">
                <text class="address-text">{{ selectedStation }}</text>
                <text class="return-detail-arrow">›</text>
              </view>
            </view>
          </view>
          
          <!-- 时间选择弹窗 -->
          <view v-if="showTimePicker" class="time-picker-overlay" @click="closeTimePicker">
            <view class="time-picker-dialog" @click.stop>
              <view class="time-picker-header">
                <text class="time-picker-title">选择上门时间</text>
                <text class="time-picker-close" @click="closeTimePicker">×</text>
              </view>
              <view class="time-picker-content">
                <view class="date-time-container">
                  <!-- 左侧日期选项 -->
                  <view class="date-sidebar">
                    <view 
                      v-for="(date, index) in dateOptions" 
                      :key="index"
                      class="date-item"
                      :class="{ 'active': selectedDateIndex === index }"
                      @click="selectDate(index)"
                    >
                      <text class="date-text">{{ date.label }}</text>
                    </view>
                  </view>
                  <!-- 右侧时间选项 -->
                  <view class="time-content">
                    <view 
                      v-for="(time, index) in timeOptions" 
                      :key="index"
                      class="time-item"
                      :class="{ 'active': selectedTimeIndex === index }"
                      @click="selectTime(index)"
                    >
                      <text class="time-text">{{ time.label }}</text>
                    </view>
                  </view>
                </view>
              </view>
              <view class="time-picker-footer">
                <view class="time-picker-btn cancel-btn" @click="closeTimePicker">取消</view>
                <view class="time-picker-btn confirm-btn" @click="confirmTimeSelection">确定</view>
              </view>
            </view>
          </view>
          
          <view class="return-detail-item address-item">
            <text class="return-detail-label">我的地址</text>
            <view class="address-wrapper">
              <view class="address-row">
                <text class="address-text">{{ myAddress.address }}</text>
                <text class="return-detail-arrow">›</text>
              </view>
              <view class="contact-row">
                <text class="address-contact my-contact">{{ myAddress.contact }} {{ myAddress.phone }}</text>
              </view>
            </view>
          </view>
          <view class="return-detail-item address-item">
            <text class="return-detail-label">商家地址</text>
            <view class="address-wrapper">
              <view class="address-row">
                <text class="address-text disabled-text">{{ merchantAddress.address }}</text>
              </view>
              <view class="contact-row">
                <text class="address-contact disabled-text">{{ merchantAddress.contact }} {{ merchantAddress.phone }}</text>
              </view>
            </view>
          </view>
          <view v-if="selectedReturnMethod !== 'self'" class="return-detail-item">
            <text class="return-detail-label">预估运费</text>
            <view class="address-wrapper">
              <view class="address-row">
                <text class="address-text disabled-text">{{ merchantAddress.estimatedFreight }}</text>
              </view>
            </view>
          </view>
        </view>
        
        <!-- 预约上门按钮（仅在上门取件和驿站自寄模式显示） -->
        <view v-if="selectedReturnMethod !== 'self'" class="return-action-btn" @click="handleReturnAction">
          <text class="return-action-btn-text">{{ selectedReturnMethod === 'pickup' ? '预约上门' : '提交' }}</text>
        </view>
        
        <!-- 自行寄回物流单号输入（仅在自行寄回模式显示） -->
        <view v-if="selectedReturnMethod === 'self'" class="return-logistics-input">
          <text class="return-logistics-label">物流单号</text>
          <view class="return-logistics-input-wrapper">
            <input type="text" v-model="logisticsInfo.trackingNumber" placeholder="请输入物流单号" class="return-logistics-input-field" />
            <view class="return-logistics-btn" @click="handleSubmitLogistics">提交</view>
          </view>
        </view>
      </view>

      <!-- 店铺商品卡 + 退款信息明细 -->
      <view class="after-sale-product-card">
        <!-- 店铺行 -->
        <view class="after-sale-shop-row" @click="handleShopClick">
          <view class="after-sale-shop-name-wrapper">
            <text class="after-sale-shop-name">{{ shopName || 'Apple产品影音数码专营店' }}</text>
            <text class="after-sale-shop-arrow">›</text>
          </view>
        </view>

        <!-- 商品行 -->
        <view class="after-sale-product-row">
          <image class="after-sale-product-image" :src="item.image || '/static/icons/iPhoneIcon.png'" mode="aspectFill" />
          <view class="after-sale-product-content">
            <view class="after-sale-product-title-row">
              <text class="after-sale-product-title">{{ item.title || 'Apple/苹果 iPhone 17 Por 256G' }}</text>
            </view>
            <text class="after-sale-product-subtitle">{{ item.subTitle || 'iPhone 17 por;到期可归还' }}</text>
            <view class="after-sale-product-tags" v-if="item.tags && item.tags.length > 0">
              <view v-for="(tag, index) in item.tags" :key="index" class="after-sale-product-tag">
                <text class="after-sale-product-tag-text">{{ tag }}</text>
              </view>
            </view>
          </view>
          <view class="after-sale-product-right">
            <text class="after-sale-product-qty">x{{ item.qty || 1 }}</text>
          </view>
        </view>

        <!-- 分隔线 -->
        <view class="after-sale-divider"></view>

        <!-- 退款信息明细 -->
        <view class="after-sale-refund-info">
          <view class="after-sale-refund-item">
            <text class="after-sale-refund-label">退租金额</text>
            <text class="after-sale-refund-value after-sale-refund-value--amount">¥{{ refundInfo.rentAmount || '666.66' }}</text>
          </view>
          <view class="after-sale-refund-item">
            <text class="after-sale-refund-label">退还押金</text>
            <text class="after-sale-refund-value after-sale-refund-value--amount">¥{{ refundInfo.depositAmount || '0' }}</text>
          </view>
          <view class="after-sale-refund-item">
            <text class="after-sale-refund-label">退租原因</text>
            <text class="after-sale-refund-value">{{ refundInfo.reason || '手机开不起机' }}</text>
          </view>
          <view class="after-sale-refund-item">
            <text class="after-sale-refund-label">申请时间</text>
            <text class="after-sale-refund-value">{{ refundInfo.applyTime || '2026-01-16 09:45:45' }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部固定操作栏 -->
    <view class="after-sale-bottom-bar">
      <view class="after-sale-bottom-btn after-sale-bottom-btn-default" @click="handleContactMerchant">
        <text class="after-sale-bottom-btn-text">联系商家</text>
      </view>
      <view class="after-sale-bottom-btn after-sale-bottom-btn-primary" @click="handleCancelAfterSale">
        <text class="after-sale-bottom-btn-text">撤销售后</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { onLoad } from '@dcloudio/uni-app'

// 导航栏已由 OverlayNavBar 组件处理

const orderId = ref('')

// 步骤数据
const steps = [
  { title: '商家处理' },
  { title: '寄回商品' },
  { title: '退款结果' }
]

// 当前步骤索引（0: 商家处理, 1: 寄回商品, 2: 退款结果）
const currentStepIndex = ref(0)

// 状态信息（后续从接口获取）
const statusTitle = ref('等待商家确认')
const statusDesc = ref('请耐心等待商家处理,若商家超时未处理,系统将自动退款给您。')

// 店铺和商品信息（后续从接口获取）
const shopName = ref('Apple产品影音数码专营店')
const item = ref({
  image: '/static/icons/iPhoneIcon.png',
  title: 'Apple/苹果 iPhone 17 Por 256G',
  subTitle: 'iPhone 17 por;到期可归还',
  tags: ['官方授权', '在你身边'],
  qty: 1
})

// 退款信息（后续从接口获取）
const refundInfo = ref({
  rentAmount: '666.66',
  depositAmount: '0',
  reason: '手机开不起机',
  applyTime: '2026-01-16 09:45:45'
})

// 退货信息动态数据
const selectedReturnMethod = ref('pickup') // pickup: 上门取件, station: 驿站自寄, self: 自行寄回

// 我的地址信息
const myAddress = ref({
  address: '上海市浦东新区花园石桥路28弄（陆家嘴金融中心）',
  contact: '马云',
  phone: '14725883699'
})

// 商家地址信息
const merchantAddress = ref({
  address: '上海市浦东新区花园石桥路28弄（陆家嘴金融中心）',
  contact: '马云',
  phone: '14725883699',
  estimatedFreight: '¥ 15'
})

// 物流信息
const logisticsInfo = ref({
  trackingNumber: ''
})

// 时间选择相关数据
const showTimePicker = ref(false)
const selectedTimeSlot = ref('')
const selectedDateIndex = ref(0)
const selectedTimeIndex = ref(0)
const dateOptions = ref([])
const timeOptions = ref([])

// 站点选择相关数据
const selectedStation = ref('菜鸟驿站（九气台站点）')

// 生成日期选项
const generateDateOptions = () => {
  const options = []
  const today = new Date()
  
  // 今天
  options.push({
    label: '今天',
    value: formatDate(today)
  })
  
  // 明天
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  options.push({
    label: `明天 ${formatDate(tomorrow, 'MM-DD')}`,
    value: formatDate(tomorrow)
  })
  
  // 后天
  const dayAfterTomorrow = new Date(today)
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2)
  options.push({
    label: `后天 ${formatDate(dayAfterTomorrow, 'MM-DD')}`,
    value: formatDate(dayAfterTomorrow)
  })
  
  dateOptions.value = options
}

// 生成时间选项
const generateTimeOptions = (dateIndex) => {
  const options = []
  const today = new Date()
  const isToday = dateIndex === 0
  
  let startHour = 8
  let endHour = 19
  
  if (isToday) {
    // 今天从当前时间开始，第一个选项为1小时内
    const currentHour = today.getHours()
    const currentMinute = today.getMinutes()
    
    if (currentHour >= endHour) {
      // 今天已过结束时间，从明天开始
      options.push({
        label: '明天 8:00-9:00',
        value: 'tomorrow_8'
      })
    } else if (currentHour >= startHour - 1) {
      // 添加1小时内选项
      options.push({
        label: '1小时内',
        value: 'within_1h'
      })
      
      // 从当前小时+1开始
      startHour = currentHour + 1
    }
  }
  
  // 生成每小时时间段
  for (let hour = startHour; hour < endHour; hour++) {
    options.push({
      label: `${hour}:00-${hour + 1}:00`,
      value: `${hour}`
    })
  }
  
  timeOptions.value = options
}

// 格式化日期
const formatDate = (date, format = 'YYYY-MM-DD') => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
}

// 显示时间选择弹窗
const showTimePickerDialog = () => {
  generateDateOptions()
  generateTimeOptions(0)
  showTimePicker.value = true
}

// 关闭时间选择弹窗
const closeTimePicker = () => {
  showTimePicker.value = false
}

// 选择日期
const selectDate = (index) => {
  selectedDateIndex.value = index
  selectedTimeIndex.value = 0
  generateTimeOptions(index)
}

// 选择时间
const selectTime = (index) => {
  selectedTimeIndex.value = index
}

// 确认时间选择
const confirmTimeSelection = () => {
  if (dateOptions.value.length > selectedDateIndex.value && timeOptions.value.length > selectedTimeIndex.value) {
    const selectedDate = dateOptions.value[selectedDateIndex.value]
    const selectedTime = timeOptions.value[selectedTimeIndex.value]
    selectedTimeSlot.value = `${selectedDate.label} ${selectedTime.label}`
  }
  closeTimePicker()
}



// 点击店铺
const handleShopClick = () => {
  // TODO: 跳转到店铺详情页
}

// 联系商家
const handleContactMerchant = () => {
  // TODO: 跳转到商家聊天页面或拨打电话
}

// 撤销售后
const handleCancelAfterSale = () => {
  // TODO: 弹窗确认撤销售后
  uni.showModal({
    title: '提示',
    content: '确认要撤销售后申请吗？',
    confirmColor: '#ff6b35',
    cancelColor: '#999999',
    success: (res) => {
      if (res.confirm) {
        // TODO: 调用撤销售后接口
      }
    }
  })
}

// 处理退货操作
const handleReturnAction = () => {
  if (selectedReturnMethod.value === 'pickup') {
    uni.showModal({
      title: '预约上门',
      content: '确认预约上门取件吗？',
      confirmColor: '#ff6b35',
      cancelColor: '#999999',
      success: (res) => {
        if (res.confirm) {
          // TODO: 调用预约上门接口
          uni.showToast({
            title: '预约成功',
            icon: 'success'
          })
        }
      }
    })
  } else if (selectedReturnMethod.value === 'station') {
    uni.showToast({
      title: '请前往附近驿站寄件',
      icon: 'none'
    })
  }
}

// 提交物流单号
const handleSubmitLogistics = () => {
  if (!logisticsInfo.value.trackingNumber) {
    uni.showToast({
      title: '请输入物流单号',
      icon: 'none'
    })
    return
  }
  
  uni.showModal({
    title: '提交物流信息',
    content: '确认提交物流单号吗？',
    confirmColor: '#ff6b35',
    cancelColor: '#999999',
    success: (res) => {
      if (res.confirm) {
        // TODO: 调用提交物流信息接口
        uni.showToast({
          title: '提交成功',
          icon: 'success'
        })
      }
    }
  })
}

onLoad((options) => {
  if (options.orderId) {
    orderId.value = options.orderId
    // 根据订单ID设置不同的售后状态
    const orderStatusMap = {
      '13': {
        currentStepIndex: 1,
        statusTitle: '寄回商品',
        statusDesc: '请尽快寄回商品，商家收到后将进行检测'
      },
      '14': {
        currentStepIndex: 2,
        statusTitle: '退款成功',
        statusDesc: '退款已成功到账，感谢您的使用'
      }
    }
    
    if (orderStatusMap[options.orderId]) {
      const status = orderStatusMap[options.orderId]
      currentStepIndex.value = status.currentStepIndex
      updateStatusCardContent(status.currentStepIndex)
    }
  }
})

// 根据步骤更新状态卡内容
const updateStatusCardContent = (stepIndex) => {
  const statusMap = {
    0: {
      title: '等待商家确认',
      desc: '请耐心等待商家处理,若商家超时未处理,系统将自动退款给您。'
    },
    1: {
      title: '寄回商品',
      desc: '请选择退货方式并尽快寄回商品，商家收到后将进行检测'
    },
    2: {
      title: '退款成功',
      desc: '退款已成功到账，感谢您的使用'
    }
  }
  
  if (statusMap[stepIndex]) {
    statusTitle.value = statusMap[stepIndex].title
    statusDesc.value = statusMap[stepIndex].desc
  }
}
</script>

<style lang="scss" scoped>
.order-nav-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.after-sale-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f7f8fa);
  display: flex;
  flex-direction: column;
}

// 导航栏已由 OverlayNavBar 组件提供，此处样式已移除

.order-content {
  flex: 1;
  padding: var(--sp-md, 16px);
  padding-bottom: calc(var(--sp-md, 16px) + 60px + env(safe-area-inset-bottom, 0px));
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: var(--sp-md, 16px);
}

/* 退货信息盒子样式 */
.return-info-box {
  background-color:#ffffff;
  border-radius: var(--radius-md, 8px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
  overflow: hidden;
}

/* 退货方式选择器 */
.return-method-selector {
  display: flex;
  padding:  16px;
  margin: 16px;
  background: #F9F9F9;
  border-radius: 20rpx;
  gap: var(--sp-sm, 8px);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
}

.return-method-item {
  flex: 1;
  padding: var(--sp-sm, 8px);
  border: 1px solid var(--c-border, #ebedf0);
  border-radius: var(--radius-md, 8px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  
  &.active {
    // border-color: #ff6b35;
    background-color: #ffffff;
  }
}

.return-method-title {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
  margin-bottom: var(--sp-xs, 4px);
  
  .return-method-item.active & {
    color: #ff6b35;
  }
}

.return-method-desc {
  font-size: var(--fs-xs, 12px);
  color: var(--c-text-secondary, #969799);
  
  .return-method-item.active & {
    color: #ff6b35;
  }
}

/* 退货详情信息 */
.return-detail-info {
  padding: var(--sp-md, 16px);
}

.return-detail-item {
  display: flex;
  align-items: flex-start;
  padding: var(--sp-xs, 4px) 0;
  margin-bottom: var(--sp-md, 16px);
  width: 100%;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.return-detail-label {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-secondary, #969799);
  flex-shrink: 0;
  width: 80px;
}

.return-detail-value {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  flex: 1;
  margin-left: var(--sp-md, 16px);
  min-width: 0;
  
  text {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: var(--fs-base, 14px);
    color: var(--c-text-primary, #323233);
  }
  
  &.price {
    text {
      color: #ff6b35;
      font-weight: var(--fw-medium, 500);
    }
  }
}

.return-detail-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  margin-left: var(--sp-xs, 4px);
  flex-shrink: 0;
}

/* 地址项目样式 */
.address-item {
  display: flex;
  align-items: flex-start;
  padding: var(--sp-xs, 4px) 0;
  width: 100%;
}

.address-wrapper {
  flex: 1;
  margin-left: var(--sp-md, 16px);
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.address-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-xs, 4px);
  min-width: 0;
}

.address-text {
  flex: 1;
  min-width: 0;
  font-family: PingFang SC;
  font-weight: 500;
  font-size: 26rpx;
  color: #333333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: right;
}

.contact-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
}

.address-contact {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 我的联系方式样式 - 正常颜色 */
.my-contact {
  font-family: PingFang SC;
  font-weight: 500;
  font-size: 26rpx;
  color: #333333;
}

/* 不可选文本样式 */
.disabled-text {
  color: var(--c-text-tertiary, #c8c9cc);
}

/* 移除商家地址和预估运费的箭头 */
.address-item:last-child .return-detail-arrow {
  display: none;
}

/* 时间选择弹窗样式 */
.time-picker-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.time-picker-dialog {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-lg, 12px) var(--radius-lg, 12px) 0 0;
  width: 100%;
  max-height: 80vh;
  overflow: hidden;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.time-picker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--sp-md, 16px);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
}

.time-picker-title {
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
}

.time-picker-close {
  font-size: 24px;
  color: var(--c-text-secondary, #969799);
  cursor: pointer;
  line-height: 1;
}

.time-picker-content {
  padding: 0;
  height: 300px;
}

.date-time-container {
  display: flex;
  height: 100%;
}

/* 左侧日期侧边栏 */
.date-sidebar {
  width: 80px;
  border-right: 1px solid var(--c-border-light, #f2f3f5);
  display: flex;
  flex-direction: column;
  background-color: #f7f8fa;
}

.date-item {
  flex: 0.2;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  
  &.active {
    background-color: var(--c-bg-primary, #ffffff);
  }
  
  &.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 60%;
    background-color: #ff6b35;
    border-radius: 0 2px 2px 0;
  }
}

.date-text {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-secondary, #969799);
  
  .date-item.active & {
    color: #ff6b35;
    font-weight: var(--fw-medium, 500);
  }
}

/* 右侧时间内容区 */
.time-content {
  flex: 1;
  padding: var(--sp-md, 16px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: var(--sp-sm, 8px);
}

.time-item {
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  border: 1px solid var(--c-border, #ebedf0);
  border-radius: var(--radius-md, 8px);
  cursor: pointer;
  transition: all 0.3s;
  
  &.active {
    border-color: #ff6b35;
    background-color: #ffffff;
  }
}

.time-text {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
  
  .time-item.active & {
    color: #ff6b35;
    font-weight: var(--fw-medium, 500);
  }
}

.time-picker-footer {
  display: flex;
  border-top: 1px solid var(--c-border-light, #f2f3f5);
}

.time-picker-btn {
  flex: 1;
  padding: var(--sp-md, 16px);
  text-align: center;
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-medium, 500);
  cursor: pointer;
  transition: opacity 0.2s;
  
  &:active {
    opacity: 0.7;
  }
}

.cancel-btn {
  color: var(--c-text-secondary, #969799);
  border-right: 1px solid var(--c-border-light, #f2f3f5);
}

.confirm-btn {
  color: #ff6b35;
  font-weight: var(--fw-bold, 700);
}

/* 预约上门按钮 */
.return-action-btn {
  margin: 0 var(--sp-md, 16px) var(--sp-md, 16px);
  height: 44px;
  background-color: #ff6b35;
  border-radius: var(--radius-md, 8px);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: opacity 0.2s;
  
  &:active {
    opacity: 0.7;
  }
}

.return-action-btn-text {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: #ffffff;
}

/* 物流单号输入 */
.return-logistics-input {
  padding: var(--sp-md, 16px);
  border-top: 1px solid var(--c-border-light, #f2f3f5);
}

.return-logistics-label {
  font-size: var(--fs-sm, 14px);
  color: var(--c-text-secondary, #969799);
  display: block;
  margin-bottom: var(--sp-xs, 4px);
}

.return-logistics-input-wrapper {
  display: flex;
  gap: var(--sp-sm, 8px);
}

.return-logistics-input-field {
  flex: 1;
  height: 40px;
  padding: 0 var(--sp-sm, 12px);
  border: 1px solid var(--c-border, #ebedf0);
  border-radius: var(--radius-md, 8px);
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
  background-color: var(--c-bg-primary, #ffffff);
}

.return-logistics-btn {
  padding: 0 var(--sp-md, 16px);
  background-color: #ff6b35;
  border: 1px solid #ff6b35;
  border-radius: var(--radius-md, 8px);
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  cursor: pointer;
  transition: opacity 0.2s;
  
  &:active {
    opacity: 0.7;
  }
}

.after-sale-steps {
  padding: 18rpx 28rpx 10rpx;
  background-color: #ffffff;
  border-radius: var(--radius-md, 8px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
  margin-bottom: var(--sp-md, 16px);
}

.after-sale-steps__row {
  display: flex;
  align-items: center;
  height: 20rpx;
  padding: 0 var(--sp-sm, 8px);
}

.after-sale-steps__dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 999rpx;
  background: #ffffff;
  border: 2rpx solid #e5e5e5;
  flex-shrink: 0;
}

.after-sale-steps__dot--active {
  background: #ff6b35;
  border-color: #ff6b35;
}

.after-sale-steps__dot--completed {
  background: #ffffff;
  border-color: #ff6b35;
}

.after-sale-steps__seg {
  flex: 1;
  height: 2rpx;
  border-radius: 999rpx;
  background: #e5e5e5;
  margin: 0 20rpx;
}

.after-sale-steps__seg--active {
  background: #ff6b35;
}

.after-sale-steps__labels {
  margin-top: 16rpx;
  display: flex;
  justify-content: space-between;
  padding: 0 var(--sp-sm, 8px);
}

.after-sale-steps__label {
  text-align: center;
  font-size: 24rpx;
  color: #999999;
}

.after-sale-steps__label--active {
  color: #000000;
  font-weight: 600;
}

.after-sale-steps__label--completed {
  color: #000000;
  font-weight: 500;
}

.after-sale-status-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.after-sale-status-title {
  font-size: var(--fs-base, 16px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  display: block;
  margin-bottom: var(--sp-sm, 8px);
  line-height: 1.5;
}

.after-sale-status-desc {
  font-size: var(--fs-sm, 14px);
  color: var(--c-text-secondary, #969799);
  display: block;
  line-height: 1.6;
}

.after-sale-product-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05));
}

.after-sale-shop-row {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-md, 16px);
  cursor: pointer;
}

.after-sale-shop-name-wrapper {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
}

.after-sale-shop-name {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-semibold, 600);
  color: var(--c-text-primary, #323233);
}

.after-sale-shop-arrow {
  font-size: 18px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.after-sale-product-row {
  display: flex;
  gap: var(--sp-md, 12px);
  align-items: flex-start;
  margin-bottom: var(--sp-md, 16px);
}

.after-sale-product-image {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-md, 8px);
  flex-shrink: 0;
  background-color: var(--c-bg-secondary, #f7f8fa);
}

.after-sale-product-content {
  flex: 1;
  min-width: 0;
}

.after-sale-product-title-row {
  display: flex;
  justify-content: space-between;
  gap: var(--sp-sm, 8px);
  align-items: flex-start;
  margin-bottom: var(--sp-xs, 4px);
}

.after-sale-product-title {
  flex: 1;
  min-width: 0;
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: var(--c-text-primary, #323233);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
}

.after-sale-product-subtitle {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  margin-bottom: var(--sp-xs, 4px);
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.after-sale-product-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-xs, 6px);
  margin-top: var(--sp-xs, 4px);
}

.after-sale-product-tag {
  padding: 2px 6px;
  border-radius: 4px;
  background-color: rgba(0, 122, 255, 0.1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.after-sale-product-tag-text {
  font-size: 10px;
  color: #007AFF;
  line-height: 1.2;
}

.after-sale-product-right {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: flex-start;
}

.after-sale-product-qty {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  margin-top: var(--sp-xs, 4px);
}

.after-sale-divider {
  height: 1px;
  background-color: var(--c-border-light, #f2f3f5);
  margin: var(--sp-md, 16px) 0;
}

.after-sale-refund-info {
  display: flex;
  flex-direction: column;
  gap: var(--sp-sm, 12px);
}

.after-sale-refund-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.after-sale-refund-label {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  flex-shrink: 0;
}

.after-sale-refund-value {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
  text-align: right;
  flex: 1;
  margin-left: var(--sp-md, 16px);
}

.after-sale-refund-value--amount {
  color: var(--c-text-primary, #323233);
  font-weight: var(--fw-medium, 500);
}

.after-sale-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: var(--sp-sm, 8px);
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  padding-bottom: calc(var(--sp-sm, 8px) + env(safe-area-inset-bottom, 0px));
  background-color: var(--c-bg-primary, #ffffff);
  border-top: 1px solid var(--c-border-light, #f2f3f5);
  z-index: 100;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
}

.after-sale-bottom-btn {
  flex: 1;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md, 8px);
  transition: opacity 0.2s;
  
  &:active {
    opacity: 0.7;
  }
}

.after-sale-bottom-btn-default {
  border: 1px solid var(--c-border, #ebedf0);
  background-color: var(--c-bg-primary, #ffffff);
}

.after-sale-bottom-btn-primary {
  background-color: #ff6b35;
  border: 1px solid #ff6b35;
}

.after-sale-bottom-btn-text {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
}

.after-sale-bottom-btn-default .after-sale-bottom-btn-text {
  color: var(--c-text-primary, #323233);
}

.after-sale-bottom-btn-primary .after-sale-bottom-btn-text {
  color: #ffffff;
}
</style>
