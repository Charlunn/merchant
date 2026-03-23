/**
 * 订单总览页
 * 职责：按订单类型和状态展示订单列表，并提供订单操作入口
 * 使用者：商家订单入口页
 */
<template>
  <view class="order-page">
    <!-- 自定义导航栏 -->
    <view class="order-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="order-navbar-inner">
        <view class="order-navbar-back" @click="handleBack">
          <text class="order-navbar-back-icon">‹</text>
        </view>
        <text class="order-navbar-title">我的订单</text>
        <view class="order-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 两个分类导航 -->
    <view class="order-tabs">
      <view
        v-for="(tab, index) in mainTabs"
        :key="tab.key"
        class="order-tab"
        :class="{ 'order-tab-active': activeMainTab === index }"
        @click="handleMainTabChange(index)"
      >
        <text class="order-tab-text">{{ tab.label }}</text>
      </view>
    </view>
    <view class="order-status-content">
      <scroll-view class="order-status-scroll" scroll-x :show-scrollbar="false">
        <view class="order-status-list">
          <view
            v-for="(status, index) in dynamicStatusList"
            :key="status.key"
            class="order-status-item"
            :class="{ 'order-status-item-active': activeStatus === index }"
            @click="handleStatusChange(index)"
          >
            <text class="order-status-text">{{ status.label }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 内容占位 -->
    <view class="order-content">
      <view v-if="isLoading" class="loading-state">加载中...</view>
      
      <view v-else-if="orderList.length > 0" class="order-list">
        <view v-for="item in orderList" :key="item.id" class="order-card" @click="handleToDetail(item)">
          <!-- 1. 店铺头部 -->
          <view class="card-header">
            <text class="shop-name">{{ item.shopName }} ></text>
            <text class="order-status-text-right">{{ getStatusLabel(item.status) }}</text>
          </view>
          
          <!-- 2. 商品信息 -->
          <view class="card-body">
            <!-- 左侧：图片 -->
            <image class="goods-image" :src="item.goodsImage" mode="aspectFill"></image>
            
            <!-- 中间：商品详情 -->
            <view class="goods-content">
              <text class="goods-title">{{ item.goodsName }}</text>
              <text class="goods-specs">{{ item.goodsSpec }}</text>
              
              <view class="goods-tags">
                <!-- 这里假设后端返回 tags 数组，如果没有则不显示 -->
                <view v-for="(tag, tIndex) in item.tags" :key="tIndex" class="tag-item">
                  <text class="tag-text">{{ tag }}</text>
                </view>
              </view>

              <!-- 信用免押与押金行 -->
              <view class="deposit-row" v-if="item.isCreditFree || item.deposit">
                <view class="credit-tag" v-if="item.isCreditFree">
                  <text class="credit-text">信用免押</text>
                </view>
                <text class="deposit-text" v-if="item.deposit">商品押金 ¥ {{ item.deposit }}</text>
              </view>
            </view>
            
            <!-- 右侧：价格与数量 -->
            <view class="goods-price-box">
              <view class="price-row">
                <text class="price-symbol">¥ </text>
                <text class="price-num">{{ item.price }}</text>
              </view>
              <text class="goods-count">x{{ item.quantity }}</text>
            </view>
          </view>

          <!-- 3. 状态提示条 -->
          <view class="status-bar" v-if="item.statusDesc">
             <!-- 1. 图标盒子 -->
             <view class="status-icon-box">
                <image 
                  class="status-icon-img" 
                  :src="getStatusIcon(item.status)"
                  mode="aspectFit"
                ></image>
             </view>
             <!-- 2. 状态文字盒子 -->
             <view class="status-label-box">
                <text class="status-label">{{ getStatusLabel(item.status) }}</text>
             </view>
             <!-- 3. 详细描述盒子 -->
             <view class="status-desc-box">
                <text class="status-desc-text">{{ item.statusDesc }}</text>
             </view>
          </view>


          <!-- 4. 底部按钮 -->
          <view class="card-footer" v-if="getButtons(item).length > 0">
             <view class="footer-spacer"></view>
             <view 
                v-for="(btn, bIndex) in getButtons(item)" 
                :key="bIndex" 
                class="action-btn"
                :class="{ 'primary-btn': btn.type === 'primary' }"
                @click.stop="handleAction(btn, item)"
              >
                {{ btn.text }}
             </view>
          </view>
        </view>
      </view>

      <view v-else class="empty-state">
        <text class="order-placeholder">暂无数据</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, computed, watch, onUnmounted, nextTick } from 'vue'
import { navigateBack, navigateTo } from '@/utils/router'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useCountdown } from '@/composables/useCountdown'
import { getOrderList, cancelOrder } from '@/services/order'

// 页面状态
const statusBarHeight = ref(0)
const activeMainTab = ref(0)
const activeStatus = ref(0)
const orderList = ref([]) // 用于渲染列表的响应式数据
const isLoading = ref(false) // 加载状态
const page = ref(1)
const pageSize = ref(20)
const hasMore = ref(true)

// 1=租赁订单, 2=非租赁订单
const mainTabs = [
  { key: 1, label: '租赁订单' },
  { key: 2, label: '非租赁订单' }
]

// 状态定义
// 0待支付,1已支付,2已发货, 3运输中,4已收货,5租赁中 6已寄回7,验收中,8,待结算 9已完成,10已取消,11售后/退款,12已逾期
const statusList = [
  { key: null, label: '全部' },
  { key: 0, label: '待付款' },
  { key: 1, label: '待发货' }, // 1=已支付，暂归为待发货
  { key: 2, label: '待收货' }, // 2=已发货，3=运输中
  { key: 5, label: '待归还' }, // 5=租赁中
  { key: 6, label: '归还中' }, // 6=已寄回，7=验收中，8=待结算
  { key: 9, label: '已完成' },
  { key: 10, label: '已取消' },
  { key: 11, label: '售后/退款' }
]

const dynamicStatusList = computed(() => {
  const currentType = mainTabs[activeMainTab.value].key
  if (currentType === 2){ // 非租赁
    return statusList.filter(item => item.key !== 5 && item.key !== 6)
  }
  return statusList
})

// 倒计时实例映射：orderId -> countdown instance
const countdownMap = ref(new Map())

// 生命周期
onLoad((options) => {
  // 处理状态参数
  if (options.status) {
    let statusKey = parseInt(options.status)
    
    // 兼容旧的字符串参数
    if (isNaN(statusKey)) {
      const legacyMap = {
        'pending_pay': 0,
        'pending_deliver': 1,
        'pending_receive': 2,
        'pending_return': 5,
        'returning': 6,
        'finished': 9,
        'canceled': 10,
        'after_sale': 11
      }
      if (options.status in legacyMap) {
        statusKey = legacyMap[options.status]
      }
    }

    const statusIndex = statusList.findIndex(s => s.key === statusKey)
    if (statusIndex !== -1) {
      activeStatus.value = statusIndex
    }
  }
  
  // 处理订单类型参数
  if (options.type) {
    let typeKey = parseInt(options.type)
    // 兼容旧字符串 (lease/non-lease)
    if (isNaN(typeKey)) {
        if (options.type === 'lease') typeKey = 1
        if (options.type === 'non-lease') typeKey = 2
    }
    
    const typeIndex = mainTabs.findIndex(t => t.key === typeKey)
    if (typeIndex !== -1) {
      activeMainTab.value = typeIndex
    }
  }
})

onShow(() => {
  // 每次显示页面时刷新列表，确保状态最新
  page.value = 1
  fetchOrderList()
})

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})

// 数据加载/转换
// 获取状态文案
const getStatusLabel = (status) => {
  const map = {
    0: '待付款',
    1: '已支付',
    2: '已发货',
    3: '运输中',
    4: '已收货',
    5: '租赁中',
    6: '已寄回',
    7: '验收中',
    8: '待结算',
    9: '已完成',
    10: '已取消',
    11: '售后/退款',
    12: '已逾期'
  }
  return map[status] || '未知状态'
}

// 获取状态图标
const getStatusIcon = (status) => {
  // 映射到现有的图标资源
  const iconMap = {
    0: '/static/mine/order-pending-payment.png',
    1: '/static/mine/order-pending-delivery.png',
    2: '/static/mine/order-pending-receipt.png',
    3: '/static/mine/order-pending-receipt.png',
    4: '/static/mine/order-completed.png', // 已收货
    5: '/static/mine/order-pending-return.png', // 租赁中 -> 待归还
    6: '/static/mine/order-returning.png',
    7: '/static/mine/order-returning.png',
    8: '/static/mine/order-returning.png',
    9: '/static/mine/order-completed.png',
    10: '/static/mine/order-after-sales.png', // 已取消暂用
    11: '/static/mine/order-after-sales.png',
    12: '/static/order/icon-warning.png'
  }
  return iconMap[status] || ''
}

// 获取按钮列表
const getButtons = (item) => {
  const status = item.status
  const type = item.type // 1=租赁, 2=非租赁
  const btns = []

  if (status === 0) {
    btns.push({ text: '关闭订单', type: 'default' })
    btns.push({ text: '联系客户', type: 'primary' })
  } else if (status === 1) {
    btns.push({ text: '联系客户', type: 'default' })
    btns.push({ text: '安排发货', type: 'primary' })
  } else if (status === 2 || status === 3) {
    btns.push({ text: '查看物流', type: 'default' })
    btns.push({ text: '联系客户', type: 'primary' })
  } else if (status === 5) {
    if (type === 1) {
      btns.push({ text: '归还提醒', type: 'default' })
      btns.push({ text: '联系客户', type: 'primary' })
    }
  } else if (status === 6 || status === 7 || status === 8) {
    btns.push({ text: '查看进度', type: 'primary' })
  } else if (status === 9) {
    btns.push({ text: '删除订单', type: 'default' })
  } else if (status === 10) {
    btns.push({ text: '删除订单', type: 'default' })
  } else if (status === 11) {
    btns.push({ text: '查看进度', type: 'primary' })
  } else if (status === 12) {
    btns.push({ text: '联系客户', type: 'default' })
    btns.push({ text: '处理逾期', type: 'primary' })
  }

  return btns
}

const resolveDetailRoute = (item) => {
  const orderId = item?.id
  if (!orderId) {
    return '/pages-sub/trade/order/detail'
  }

  if (item.status === 0) {
    const payExpireTime = item.payExpireTime ? `&payExpireTime=${encodeURIComponent(String(item.payExpireTime))}` : ''
    return `/pages-sub/trade/order/pending-pay?orderId=${orderId}${payExpireTime}`
  }

  if (item.status === 2 || item.status === 3) {
    return `/pages-sub/trade/order/pending-receive?orderId=${orderId}`
  }

  if (item.status === 5) {
    return `/pages-sub/trade/order/pending-return?orderId=${orderId}`
  }

  if (item.status === 6 || item.status === 7 || item.status === 8) {
    return `/pages-sub/trade/order/returning?orderId=${orderId}`
  }

  if (item.status === 11) {
    return `/pages-sub/trade/order/after-sale?orderId=${orderId}`
  }

  let scene = 'completed'
  if (item.status === 12) {
    scene = 'abnormal'
  } else if (item.status === 10) {
    scene = 'canceled'
  }

  return `/pages-sub/trade/order/detail?orderId=${orderId}&scene=${scene}`
}

const handleToDetail = (item) => {
  navigateTo(resolveDetailRoute(item))
}

const handleAction = async (btn, item) => {
  if (btn.text === '关闭订单' || btn.text === '取消订单') {
    uni.showModal({
      title: '提示',
      content: '确认要关闭该订单吗？',
      confirmColor: '#1F82EC',
      success: async (res) => {
        if (res.confirm) {
          try {
            await cancelOrder(item.id)
            uni.showToast({ title: '订单已关闭', icon: 'none' })
            fetchOrderList()
          } catch (e) {
            // error handled by request
          }
        }
      }
    })
  } else if (btn.text === '删除订单') {
    uni.showModal({
      title: '提示',
      content: '确认要删除该订单吗？',
      confirmColor: '#1F82EC',
      success: (res) => {
        if (res.confirm) {
          uni.showToast({ title: '订单已删除', icon: 'none' })
        }
      }
    })
  } else if (btn.text === '联系客户') {
    navigateTo('/pages-sub/user/chat/index', { orderId: item.id })
  } else if (btn.text === '安排发货') {
    uni.showToast({ title: '待接入发货能力', icon: 'none' })
  } else if (btn.text === '查看物流') {
    if (item.status === 2 || item.status === 3) {
      navigateTo(`/pages-sub/trade/order/pending-receive?orderId=${item.id}`)
    } else if (item.status === 6 || item.status === 7 || item.status === 8) {
      navigateTo(`/pages-sub/trade/order/returning?orderId=${item.id}`)
    }
  } else if (btn.text === '归还提醒') {
    uni.showToast({ title: '已提醒客户尽快归还', icon: 'none' })
  } else if (btn.text === '查看进度') {
    navigateTo(resolveDetailRoute(item))
  } else if (btn.text === '处理逾期') {
    navigateTo(`/pages-sub/trade/order/detail?orderId=${item.id}&scene=abnormal`)
  } else if (btn.text === '确认收货') {
    uni.showToast({ title: '商家侧不可执行该操作', icon: 'none' })
  }
}

// 事件处理
const handleBack = () => {
  navigateBack()
}

const handleMainTabChange = (index) => {
  activeMainTab.value = index
  activeStatus.value = 0 // 重置为全部
  page.value = 1
  fetchOrderList()
}

const handleStatusChange = (index) => {
  activeStatus.value = index
  page.value = 1
  fetchOrderList()
}

// 倒计时设置
const setupCountdownForOrder = (order) => {
  if (order.status !== 0 || !order.payExpireTime) {
    return
  }

  if (countdownMap.value.has(order.id)) {
    const oldCountdown = countdownMap.value.get(order.id)
    oldCountdown.stop()
    countdownMap.value.delete(order.id)
  }

  const countdown = useCountdown({
    targetTime: order.payExpireTime,
    autoStart: true
  })

  watch(() => [countdown.remainTime.value, countdown.isVisible.value], ([newTime, isVisible]) => {
    const orderItem = orderList.value.find(o => o.id === order.id)
    if (orderItem) {
      if (isVisible && newTime) {
        orderItem.statusDesc = `等待付款${newTime}`
      } else {
        orderItem.statusDesc = '订单已超时'
      }
    }
  }, { immediate: true })

  nextTick(() => {
    const orderItem = orderList.value.find(o => o.id === order.id)
    if (orderItem && countdown.isVisible.value && countdown.remainTime.value) {
      orderItem.statusDesc = `等待付款${countdown.remainTime.value}`
    }
  })

  countdownMap.value.set(order.id, countdown)
}

const cleanupCountdowns = () => {
  countdownMap.value.forEach((countdown) => {
    countdown.stop()
  })
  countdownMap.value.clear()
}

const fetchOrderList = async () => {
  isLoading.value = true
  try {
    const type = mainTabs[activeMainTab.value].key
    const statusObj = dynamicStatusList.value[activeStatus.value]
    const status = statusObj ? statusObj.key : null

    const params = {
      type,
      page: page.value,
      pageSize: pageSize.value
    }
    if (status !== null) {
      params.status = status
    }

    const res = await getOrderList(params)
    console.log('orderList', res.data)
    
    // 假设后端返回结构: { records: [], total: 0 } 或直接 []
    // 需要根据实际 API 调整
    const list =
      res?.data?.records ||
      res?.data?.rows ||
      res?.data?.list ||
      res?.records ||
      res?.rows ||
      res?.list ||
      res?.data ||
      []

    console.log('orderList', list)

    cleanupCountdowns()

    const formattedList = list.map(item => {
        // 数据映射
        return {
            id: item.orderId || item.id, // 优先使用 orderId
             shopName: item.merchantName || item.shopName,
             goodsName: item.goodsName || item.title,
             goodsImage: item.mainImage || item.image,
             goodsSpec: item.goodsSpec || item.specs, // 如果后端没有 specs 字段，可能需要拼接
             price: item.totalPrice || item.firstPeriodRent || item.price, // 优先使用总价，其次首期租金
             quantity: item.buyNum || item.quantity || item.count,
             status: item.status,
             type: item.type || (item.creditDeposit === 1 ? 1 : 2), // 如果 type 为空，尝试根据 creditDeposit 判断(1为租赁)
             payExpireTime: item.payExpireTime, // 后端数据暂无此字段，可能需要从 createTime 计算或后端补充
             statusDesc: '', // 初始为空
             tags: item.tagName ? item.tagName.split(',').map(t => t.trim()) : (item.tags || []),
             isCreditFree: item.creditDeposit === 1, // 1 表示免押
             deposit: item.deposit
         }
    })

    if (page.value === 1) {
        orderList.value = formattedList
    } else {
        orderList.value = [...orderList.value, ...formattedList]
    }
    
    // 初始化倒计时
    orderList.value.forEach(order => {
        if (order.status === 0 && order.payExpireTime) {
            setupCountdownForOrder(order)
        }
    })

  } catch (error) {
    console.error('Fetch order list error:', error)
    // uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    isLoading.value = false
  }
}

onUnmounted(() => {
  cleanupCountdowns()
})
</script>

<style lang="scss" scoped>
.order-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f7f8fa);
  display: flex;
  flex-direction: column;
}

.order-navbar {
  width: 100%;
  background-color: var(--c-bg-primary, #ffffff);
  z-index: 100;
}

.order-navbar-inner {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-md, 16px);
  position: relative;
}

.order-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.order-navbar-back-icon {
  font-size: 36px;
  color: var(--c-text-primary, #323233);
  line-height: 1;
  font-weight: 300;
}

.order-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  white-space: nowrap;
}

.order-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

.order-tabs {
  display: flex;
  background-color: var(--c-bg-primary, #ffffff);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
  padding: 0 var(--sp-md, 16px);
}

.order-tab {
  flex: 1;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  &-text {
    font-size: var(--fs-base, 14px);
    color: var(--c-text-secondary, #969799);
    font-weight: 500;
  }

  &-active {
    .order-tab-text {
      color: #1F82EC;
      font-weight: var(--fw-bold, 700);
    }

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 24px;
      height: 3px;
      background-color: #1F82EC;
      border-radius: 2px;
    }
  }
}

.order-content {
  flex: 1;
  padding: var(--sp-md, 16px);
}
.order-status-content {
  background-color: var(--c-bg-primary, #ffffff);
  padding: 8px 0 12px;
}

.order-status-scroll {
  width: 100%;
  white-space: nowrap;
  
  /* 隐藏滚动条 */
  :deep(::-webkit-scrollbar) {
    display: none;
    width: 0 !important;
    height: 0 !important;
    -webkit-appearance: none;
    background: transparent;
  }
}

.order-status-list {
  display: flex;
  padding: 0 12px;
}

.order-status-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  margin-right: 8px;
  border-radius: 10px;
  background-color: #f5f5f5;
  flex-shrink: 0;

  &:last-child {
    margin-right: 0;
  }

  &-active {
    background-color: #fff0eb;
    .order-status-text {
      color: #1F82EC;
      font-weight: 500;
    }
  }
}

.order-status-text {
  font-size: 13px;
  color: var(--c-text-secondary, #666);
}

.order-placeholder {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-secondary, #969799);
  text-align: center;
  display: block;
  padding: var(--sp-xl, 32px) 0;
}

.loading-state, .empty-state {
  text-align: center;
  padding: 30px;
  color: #999;
}

.order-card {
  background-color: #ffffff;
  border-radius: 12px;
  margin-bottom: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.shop-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  font-weight: bold;  
}

.order-status-text-right {
  font-size: 14px;
  color: #1F82EC;
}

.card-body {
  display: flex;
  align-items: flex-start;
  padding: 12px 0;
}

.goods-image {
  width: 80px;
  height: 80px;
  border-radius: 6px;
  background-color: #f5f5f5;
  margin-right: 12px;
  flex-shrink: 0;
}

.goods-content {
  flex: 1;
  min-width: 0; /* 关键：防止子元素溢出撑开容器 */
  display: flex;
  flex-direction: column;
  margin-right: 12px;
}

.goods-title {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.goods-specs {
  font-size: 12px;
  color: #999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 2px;
}

.goods-price-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0; /* 防止价格被挤压 */
}

.price-row {
  display: flex;
  align-items: baseline;
  margin-bottom: 4px;
}

.price-symbol {
  font-size: 12px;
  color: #333;
}

.price-num {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.goods-count {
  font-size: 12px;
  color: #999;
}

.goods-tags {
  display: flex;
  flex-wrap: wrap;
  margin-top: 2px;
}

.deposit-row {
  display: flex;
  align-items: center;
  margin-top: 2px;
}

.credit-tag {
  background: linear-gradient(90deg, #ff8f1f 0%, #1F82EC 100%);
  border-radius: 4px;
  padding: 1px 4px;
  margin-right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.credit-text {
  font-size: 10px;
  color: #fff;
  line-height: 1.2;
}

.deposit-text {
  font-size: 12px;
  color: #969799;
}

.tag-item {
  margin-right: 4px;
  margin-bottom: 4px;
  padding: 0 6px;
  background-color: #f7f8fa;
  border-radius: 4px;
}

.tag-text {
  font-size: 10px;
  color: #666;
}

.status-bar {
  display: flex;
  align-items: center;
  background-color: #f7f8fa;
  border-radius: 8px;
  padding: 8px 12px;
  margin-top: 8px;
}

.status-icon-box {
  width: 20px;
  height: 20px;
  margin-right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-icon-img {
  width: 100%;
  height: 100%;
}

.status-label-box {
  margin-right: 8px;
}

.status-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.status-desc-box {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-desc-text {
  font-size: 12px;
  color: #666;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f2f3f5;
}

.footer-spacer {
  flex: 1;
}

.action-btn {
  padding: 6px 16px;
  border-radius: 16px;
  border: 1px solid #dcdee0;
  font-size: 13px;
  color: #333;
  margin-left: 8px;
  background-color: #fff;
  
  &.primary-btn {
    border-color: #1F82EC;
    color: #1F82EC;
    background-color: #fff;
  }
  
  &:active {
    opacity: 0.8;
  }
}
</style>
