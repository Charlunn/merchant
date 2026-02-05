/**
 * 我的订单页
 * 职责：订单入口，自定义导航栏 + 租赁/非租赁分类导航
 * 使用者：我的页面「查看全部」等入口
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
        <view v-for="item in orderList" :key="item.id" class="order-card">
          <!-- 1. 店铺头部 -->
          <view class="card-header">
            <text class="shop-name">{{ item.shopName }} ></text>
          </view>
          
          <!-- 2. 商品信息 -->
          <view class="card-body">
            <!-- 左侧：图片 -->
            <image class="goods-image" :src="item.image" mode="aspectFill"></image>
            
            <!-- 中间：商品详情 -->
            <view class="goods-content">
              <text class="goods-title">{{ item.title }}</text>
              <text class="goods-specs">{{ item.specs }}</text>
              
              <view class="goods-tags">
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
              <text class="goods-count">x{{ item.count }}</text>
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
          <view class="card-footer">
             <view class="footer-spacer"></view>
             <view 
                v-for="(btn, bIndex) in item.buttons" 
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
import { onLoad } from '@dcloudio/uni-app'
import { useCountdown } from '@/composables/useCountdown'

const statusBarHeight = ref(0)
const activeMainTab = ref(0)
const activeStatus = ref(0)
const orderList = ref([]) // 1. 用于渲染列表的响应式数据
const isLoading = ref(false) // 加载状态

const mainTabs = [
  { key: 'lease', label: '租赁订单' },
  { key: 'non-lease', label: '非租赁订单' }
]

const statusList = [
  { key: 'all', label: '全部' },
  { key: 'pending_pay', label: '待付款' },
  { key: 'pending_deliver', label: '待发货' },
  { key: 'pending_receive', label: '待收货' },
  { key: 'pending_return', label: '待归还' },
  { key: 'returning', label: '归还中' },
  { key: 'finished', label: '已完成' },
  { key: 'canceled', label: '已取消' },
  { key: 'after_sale', label: '售后/退款' }
]
const dynamicStatusList = computed(() => {
  const currentType = mainTabs[activeMainTab.value].key
  if (currentType === 'non-lease'){
    return statusList.filter(item => item.key !== 'returning' && item.key !== 'pending_return')
  }
  return statusList
})

// 2. MOCK 数据：这里模拟数据库里所有的订单
// 真实开发中，这些数据不存在前端，而是通过接口获取
// 注意：payExpireTime 在模块加载时计算一次，确保同一会话中时间固定
const INITIAL_TIME = Date.now()
const MOCK_DB = [
  { 
    id: 1, 
    type: 'lease', 
    status: 'pending_pay', 
    shopName: 'Apple产品影像数码专营店',
    title: 'Apple/苹果 iPhone 17 Pro Max 256G', 
    image: '/static/icons/iPhoneIcon.png',
    price: 666.66, 
    specs: 'iPhone17 pro; 到期可归还/买断',
    count: 1,
    tags: ['99新', 'iPhone'],
    isCreditFree: true,
    deposit: '6666',
    // 订单自动取消时间（示例：当前时间 + 2小时），实际应从接口获取 payExpireTime
    payExpireTime: INITIAL_TIME + 2 * 60 * 60 * 1000,
    statusDesc: '', // 由倒计时实时更新
    buttons: [
      { text: '联系客服', type: 'default' },
      { text: '取消订单', type: 'default' },
      { text: '去支付', type: 'primary' }
    ]
  },
  { 
    id: 2, 
    type: 'lease', 
    status: 'pending_deliver', 
    shopName: '索尼PlayStation官方旗舰店',
    title: 'Sony PS5 Slim 光驱版', 
    image: '/static/icons/iPhoneIcon.png',
    price: 20.00, 
    specs: '国行光驱版; 双手柄套餐', 
    count: 1,
    tags: ['全新', '极速发货'],
    statusDesc: '预计48小时后发货', // 去掉了重复前缀
    buttons: [
       { text: '催发货', type: 'primary' }
    ]
  },
  { 
    id: 3, 
    type: 'lease', 
    status: 'pending_receive', 
    shopName: '任天堂Switch游戏专营',
    title: 'Nintendo Switch OLED 白色限定版', 
    image: '/static/icons/iPhoneIcon.png',
    price: 15.00, 
    specs: '白色限定; 包含健身环', 
    count: 1,
    tags: ['95新', '免押金'],
    statusDesc: '顺丰快递: SF123456789',
    buttons: [
       { text: '联系商家', type: 'default' },
       { text: '查看物流', type: 'default' },
       { text: '确认收货', type: 'primary' }
    ]
  },
  { 
    id: 4, 
    type: 'lease', 
    status: 'pending_return', 
    shopName: '大疆创新官方旗舰店',
    title: 'DJI Mini 4 Pro 无人机', 
    image: '/static/icons/iPhoneIcon.png',
    price: 80.00, 
    specs: '带屏遥控器套装', 
    count: 1,
    tags: ['全新', '信用免押'],
    statusDesc: '剩余租期 3 天',
    buttons: [
       { text: '申请售后', type: 'default' },
       { text: '去购买', type: 'default' },
       { text: '去归还', type: 'primary' }
    ]
  },
  { 
    id: 5, 
    type: 'lease', 
    status: 'returning', 
    shopName: 'GoPro运动相机租赁',
    title: 'GoPro Hero 12 Black', 
    image: '/static/icons/iPhoneIcon.png',
    price: 25.00, 
    specs: '全能套装; 3块电池', 
    count: 1,
    tags: ['9成新'],
    statusDesc: '等待商家收货检测',
    buttons: [
       { text: '查看物流', type: 'default' },
       { text: '联系客服', type: 'primary' }
    ]
  },
  { 
    id: 6, 
    type: 'non-lease', 
    status: 'finished', 
    shopName: '数码配件官方店',
    title: 'iPhone 15 透明防摔手机壳', 
    image: '/static/icons/iPhoneIcon.png',
    price: 9.90, 
    specs: '透明; 防摔; 硅胶', 
    count: 2,
    tags: ['包邮', '7天无理由'],
    statusDesc: '交易成功，期待您的评价',
    buttons: [
       { text: '再次购买', type: 'default' },
       { text: '评价', type: 'default' }
    ]
  },
  { 
    id: 7, 
    type: 'lease', 
    status: 'canceled', 
    shopName: 'Apple官方租赁店',
    title: 'Apple Watch Ultra 2', 
    image: '/static/icons/iPhoneIcon.png',
    price: 30.00, 
    specs: '海洋表带; 49mm', 
    count: 1,
    tags: ['全新'],
    statusDesc: '订单超时未支付自动取消',
    buttons: [
       { text: '删除订单', type: 'default' },
       { text: '重新下单', type: 'primary' }
    ]
  },
  { 
    id: 8, 
    type: 'lease', 
    status: 'after_sale', 
    shopName: '耳机发烧友之家',
    title: 'AirPods Pro 2 (USB-C)', 
    image: '/static/icons/iPhoneIcon.png',
    price: 18.00, 
    specs: '主动降噪; 空间音频', 
    count: 1,
    tags: ['99新'],
    statusDesc: '退款申请处理中',
    buttons: [
       { text: '查看进度', type: 'primary' }
    ]
  },
  // --- 以下为新增的非租赁订单 ---
  { 
    id: 9, 
    type: 'non-lease', 
    status: 'pending_pay', 
    shopName: '安联保险官方旗舰店',
    title: '手机碎屏无忧险 (1年期)', 
    image: '/static/icons/iPhoneIcon.png',
    price: 199.00, 
    specs: 'iPhone 15 Pro 专用', 
    count: 1,
    tags: ['虚拟商品', '极速理赔'],
    // 订单自动取消时间（示例：当前时间 + 2小时），实际应从接口获取 payExpireTime
    payExpireTime: INITIAL_TIME + 2 * 60 * 60 * 1000,
    statusDesc: '', // 由倒计时实时更新
    buttons: [
       { text: '取消订单', type: 'default' },
       { text: '去支付', type: 'primary' }
    ]
  },
  { 
    id: 10, 
    type: 'non-lease', 
    status: 'pending_deliver', 
    shopName: '摄影器材配件店',
    title: '碳纤维轻量化三脚架', 
    image: '/static/icons/iPhoneIcon.png',
    price: 358.00, 
    specs: '黑色; 承重10kg', 
    count: 1,
    tags: ['包邮', '赠收纳包'],
    statusDesc: '商家正在打包中',
    buttons: [
       { text: '催发货', type: 'primary' }
    ]
  },
  { 
    id: 11, 
    type: 'non-lease', 
    status: 'pending_receive', 
    shopName: 'Switch游戏卡带专营',
    title: '塞尔达传说：王国之泪', 
    image: '/static/icons/iPhoneIcon.png',
    price: 285.00, 
    specs: '港版中文', 
    count: 1,
    tags: ['现货', '全新未拆'],
    statusDesc: '韵达快递: 12345678',
    buttons: [
       { text: '联系商家', type: 'default' },
       { text: '查看物流', type: 'default' },
       { text: '确认收货', type: 'primary' }
    ]
  },
  {
    id: 12,
    type: 'non-lease',
    status: 'after_sale',
    shopName: 'Anker安克官方店',
    title: 'Anker磁吸充电宝 10000mAh',
    image: '/static/icons/iPhoneIcon.png',
    price: 129.00,
    specs: '白色; 20W快充',
    count: 1,
    tags: ['七天无理由'],
    statusDesc: '换货申请已通过',
    buttons: [
      { text: '填写退货物流', type: 'primary' }
    ]
  },
  {
    id: 13,
    type: 'lease',
    status: 'after_sale',
    shopName: 'Apple产品影音数码专营店',
    title: 'Apple/苹果 iPhone 17 Pro 256G',
    image: '/static/icons/iPhoneIcon.png',
    price: 666.66,
    specs: 'iPhone 17 pro;到期可归还',
    count: 1,
    tags: ['官方授权', '在你身边'],
    statusDesc: '请尽快寄回商品',
    buttons: [
      { text: '查看进度', type: 'primary' }
    ]
  },
  {
    id: 14,
    type: 'lease',
    status: 'after_sale',
    shopName: 'Apple产品影音数码专营店',
    title: 'Apple/苹果 iPhone 17 Pro 256G',
    image: '/static/icons/iPhoneIcon.png',
    price: 666.66,
    specs: 'iPhone 17 pro;到期可归还',
    count: 1,
    tags: ['官方授权', '在你身边'],
    statusDesc: '退款已完成',
    buttons: [
      { text: '查看进度', type: 'primary' }
    ]
  }
]

// 接收页面参数
onLoad((options) => {
  // 处理状态参数
  if (options.status) {
    const statusIndex = statusList.findIndex(s => s.key === options.status)
    if (statusIndex !== -1) {
      activeStatus.value = statusIndex
    }
  }
  
  // 处理订单类型参数（lease 或 non-lease）
  if (options.type) {
    const typeIndex = mainTabs.findIndex(t => t.key === options.type)
    if (typeIndex !== -1) {
      activeMainTab.value = typeIndex
    }
  }
  
  // 设置完状态后，延迟加载数据（确保状态已更新）
  setTimeout(() => {
    fetchOrderList()
  }, 0)
})

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
  
  // 如果没有通过 onLoad 加载数据（直接进入页面），则在这里加载
  if (orderList.value.length === 0 && !isLoading.value) {
    fetchOrderList()
  }
})

const getStatusText = (status) => {
  const item = statusList.find(s => s.key === status)
  return item ? item.label : ''
}

const getStatusLabel = (status) => {
  const item = statusList.find(s => s.key === status)
  return item ? item.label : ''
}

const getStatusIcon = (status) => {
  const iconMap = {
    'pending_pay': '/static/mine/order-pending-payment.png',
    'pending_deliver': '/static/mine/order-pending-delivery.png',
    'pending_receive': '/static/mine/order-pending-receipt.png',
    'pending_return': '/static/mine/order-pending-return.png',
    'returning': '/static/mine/order-returning.png',
    'after_sale': '/static/mine/order-after-sales.png',
    'finished': '/static/mine/order-completed.png', // 已完成图标
    // 其他状态如果图标未定义，可以用默认的或者置空
    'canceled': '/static/mine/order-after-sales.png' // 暂时复用
  }
  return iconMap[status] || ''
}

const handleAction = (btn, item) => {
  if (btn.text === '取消订单') {
    uni.showModal({
      title: '提示',
      content: '确认要取消该订单吗？',
      confirmColor: '#ff6b35', // 使用项目主题色
      cancelColor: '#999999',
      success: (res) => {
        if (res.confirm) {
          // 模拟后端取消订单逻辑
          const orderIndex = MOCK_DB.findIndex(o => o.id === item.id)
          if (orderIndex !== -1) {
            MOCK_DB[orderIndex].status = 'canceled'
            MOCK_DB[orderIndex].statusDesc = '订单已取消'
            MOCK_DB[orderIndex].buttons = [
               { text: '删除订单', type: 'default' },
               { text: '重新下单', type: 'primary' }
            ]
            // 重新刷新列表
            fetchOrderList()
            uni.showToast({
              title: '订单已取消',
              icon: 'none'
            })
          }
        }
      }
    })
  } else if (btn.text === '删除订单') {
    uni.showModal({
      title: '提示',
      content: '确认要删除该订单吗？',
      confirmColor: '#ff6b35',
      cancelColor: '#999999',
      success: (res) => {
        if (res.confirm) {
          const orderIndex = MOCK_DB.findIndex(o => o.id === item.id)
          if (orderIndex !== -1) {
            MOCK_DB.splice(orderIndex, 1)
            fetchOrderList()
            uni.showToast({
              title: '订单已删除',
              icon: 'none'
            })
          }
        }
      }
    })
  } else if (btn.text === '去支付') {
    // 跳转到待付款页面，传递 payExpireTime 确保倒计时一致
    const payExpireTime = item.payExpireTime ? String(item.payExpireTime) : ''
    console.log('[order-list] 跳转到待付款页，orderId:', item.id, 'payExpireTime:', payExpireTime, '剩余时间:', payExpireTime ? Math.floor((Number(payExpireTime) - Date.now()) / 1000) : 'N/A', '秒')
    navigateTo(`/pages-sub/trade/order/pending-pay?orderId=${item.id}${payExpireTime ? `&payExpireTime=${payExpireTime}` : ''}`)
  } else if (btn.text === '查看物流') {
    // 根据订单状态判断跳转到哪个页面
    if (item.status === 'pending_receive') {
      // 待收货状态，跳转到待收货页面
      navigateTo(`/pages-sub/trade/order/pending-receive?orderId=${item.id}`)
    } else if (item.status === 'returning') {
      // 归还中状态，跳转到归还中页面
      navigateTo(`/pages-sub/trade/order/returning?orderId=${item.id}`)
    }
  } else if (btn.text === '去归还') {
    // 跳转到待归还页面
    navigateTo(`/pages-sub/trade/order/pending-return?orderId=${item.id}`)
  } else if (btn.text === '查看进度') {
    // 跳转到售后页面
    navigateTo(`/pages-sub/trade/order/after-sale?orderId=${item.id}`)
  } else if (btn.text === '确认收货') {
    uni.showModal({
      title: '提示',
      content: '确认要收货吗？',
      confirmColor: '#ff6b35', // 使用项目主题色
      cancelColor: '#999999',
      success: (res) => {
        if (res.confirm) {
          // 模拟后端确认收货逻辑
          const orderIndex = MOCK_DB.findIndex(o => o.id === item.id)
          if (orderIndex !== -1) {
            MOCK_DB[orderIndex].status = 'finished'
            MOCK_DB[orderIndex].statusDesc = '交易成功，期待您的评价'
            MOCK_DB[orderIndex].buttons = [
               { text: '再次购买', type: 'default' },
               { text: '评价', type: 'default' }
            ]
            // 重新刷新列表
            fetchOrderList()
            uni.showToast({
              title: '收货成功',
              icon: 'none'
            })
          }
        }
      }
    })
  } else {
    // 其他按钮点击处理
    console.log('点击了按钮:', btn.text, '订单ID:', item.id)
  }
}

const handleBack = () => {
  navigateBack()
}

const handleMainTabChange = (index) => {
  activeMainTab.value = index
  activeStatus.value = 0 // 切换大分类时，重置状态为“全部”
  fetchOrderList() // 重新请求数据
}

const handleStatusChange = (index) => {
  activeStatus.value = index
  fetchOrderList() // 重新请求数据
}

// 倒计时实例映射：orderId -> countdown instance
const countdownMap = ref(new Map())

// 为待付款订单创建倒计时
const setupCountdownForOrder = (order) => {
  if (order.status !== 'pending_pay' || !order.payExpireTime) {
    return
  }

  // 如果已有倒计时实例，先清理
  if (countdownMap.value.has(order.id)) {
    const oldCountdown = countdownMap.value.get(order.id)
    oldCountdown.stop()
    countdownMap.value.delete(order.id)
  }

  // 创建新的倒计时实例
  const countdown = useCountdown({
    targetTime: order.payExpireTime,
    autoStart: true
  })

  // 监听倒计时变化，更新订单的 statusDesc
  // 使用 watchEffect 确保响应式更新
  watch(() => [countdown.remainTime.value, countdown.isVisible.value], ([newTime, isVisible]) => {
    const orderItem = orderList.value.find(o => o.id === order.id)
    if (orderItem) {
      if (isVisible && newTime) {
        // 格式与详情页保持一致：使用相同的 remainTime 格式
        orderItem.statusDesc = `等待付款${newTime}`
      } else {
        orderItem.statusDesc = '订单已超时'
      }
    }
  }, { immediate: true })

  // 立即手动更新一次，确保倒计时文字立即显示
  nextTick(() => {
    const orderItem = orderList.value.find(o => o.id === order.id)
    if (orderItem && countdown.isVisible.value && countdown.remainTime.value) {
      orderItem.statusDesc = `等待付款${countdown.remainTime.value}`
    }
  })

  countdownMap.value.set(order.id, countdown)
}

// 清理所有倒计时
const cleanupCountdowns = () => {
  countdownMap.value.forEach((countdown) => {
    countdown.stop()
  })
  countdownMap.value.clear()
}

// 3. 核心逻辑：模拟后端接口查询
// 后续对接后端时，只需要把这里的 filter 逻辑换成 uni.request 即可
const fetchOrderList = () => {
  isLoading.value = true
  // 模拟网络延迟
  setTimeout(() => {
    const currentType = mainTabs[activeMainTab.value].key
    const currentStatus = dynamicStatusList.value[activeStatus.value].key

    // 筛选逻辑
    const result = MOCK_DB.filter(item => {
      // 1. 先筛选类型 (lease / non-lease)
      const typeMatch = item.type === currentType
      
      // 2. 再筛选状态 (如果选的是 all，则忽略状态筛选，否则必须匹配状态)
      const statusMatch = currentStatus === 'all' || item.status === currentStatus
      
      return typeMatch && statusMatch
    })

    // 清理旧的倒计时
    cleanupCountdowns()

    // 为待付款订单设置倒计时
    result.forEach(order => {
      if (order.status === 'pending_pay' && order.payExpireTime) {
        setupCountdownForOrder(order)
      }
    })

    orderList.value = result
    isLoading.value = false
    
    // console.log(`查询条件: 类型=${currentType}, 状态=${currentStatus}, 结果数量=${result.length}`)
  }, 300)
}

// 组件卸载时清理倒计时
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
  // border-bottom: 1px solid var(--c-border-light, #f2f3f5);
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
      color: #ff6b35;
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
      background-color: #ff6b35;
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
      color: #ff6b35;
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
  color: #999;
}

.card-body {
  display: flex;
  align-items: flex-start;
  padding: 12px;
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
  background: linear-gradient(90deg, #ff8f1f 0%, #ff6b35 100%);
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
  height: 18px;
  line-height: 18px;
  border-radius: 9px;
  background-color: #fff0eb;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:first-child {
    background-color: #fff0eb;
    .tag-text { color: #ff6b35; }
  }
}

.tag-text {
  font-size: 10px;
  color: #ff6b35;
  line-height: 1;
}

.status-bar {
  margin-top: 12px;
  padding: 10px 12px;
  background-color: #f7f8fa;
  border-radius: 6px;
  display: flex;
  align-items: center;

  .status-icon-box {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      margin-right: 8px;
      /* height: 20px; 移除显式高度 */
      
      .status-icon-img {
        width: 16px;
        height: 16px;
        display: block; /* 防止图片底部有空隙 */
      }
    }
    
    .status-label-box {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      margin-right: 12px;
      /* height: 20px; 移除显式高度 */
      
      .status-label {
        font-size: 14px;
        font-weight: 500;
        color: #323233;
        line-height: 1; /* 使用 1 倍行高 */
      }
    }

  .status-desc-box {
    flex: 1;
    display: flex;
    justify-content: flex-start;
    align-items: center;

    .status-desc-text {
      font-size: 13px;
      color: #969799;
    }
  }
}

.card-footer {
  margin-top: 30rpx;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.footer-spacer {
  flex: 1;
}

.action-btn {
  padding: 6px 16px;
  border: 1px solid #EEEEEE;
  border-radius: 10rpx;
  font-family: PingFang SC;
  font-weight: 500;
  font-size: 26rpx;
  color: #999999  ; /* 让文字颜色变成深灰色 */
  margin-left: 8px;
  background: #FFFFFF;;
  
  &.primary-btn {
    color: #fff;
    background-color: #ff6b35;
    border-color: #ff6b35;
  }
}
</style>
