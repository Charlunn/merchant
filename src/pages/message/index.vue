<template>
  <view class="message-page">
    <!-- 自定义导航栏 -->
    <view class="message-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="message-navbar-inner">
        <view class="message-navbar-placeholder"></view>
        <text class="message-navbar-title">消息</text>
        <view class="message-navbar-placeholder"></view>
      </view>
    </view>
    
    <!-- 四个入口 -->
    <view class="message-tabs">
      <view
        v-for="(tab, index) in tabs"
        :key="index"
        class="message-tab"
        :class="{ 'message-tab-active': activeIndex === index }"
        @click="handleTabClick(index)"
      >
        <image
          :src="activeIndex === index ? tab.iconActive : tab.icon"
          class="message-tab-icon"
          mode="aspectFit"
        />
        <text class="message-tab-text">{{ tab.label }}</text>
      </view>
    </view>
    
    <!-- 会话列表 -->
    <view class="message-list">
      <MessageItem
        v-for="item in messageList"
        :key="item.id"
        :item="item"
        @click="handleItemClick"
      />
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import MessageItem from '@/components/message/MessageItem.vue'
import { navigateTo } from '@/utils/router'

const statusBarHeight = ref(0)
const activeIndex = ref(0)

const tabs = [
  {
    label: '客服',
    type: 'service',
    icon: '/static/message/service.png',
    iconActive: '/static/message/service_active.png'
  },
  {
    label: '系统',
    type: 'system',
    icon: '/static/message/system.png',
    iconActive: '/static/message/system_active.png'
  },
  {
    label: '物流',
    type: 'logistics',
    icon: '/static/message/logistics.png',
    iconActive: '/static/message/logistics_active.png'
  },
  {
    label: '售后',
    type: 'after-sales',
    icon: '/static/message/after-sales.png',
    iconActive: '/static/message/after-sales_active.png'
  }
]

const allMessages = ref([
  {
    id: 'msg_service_001',
    type: 'service',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    title: 'Apple产品影音数码专营店',
    lastMsg: '感谢您的支持和理解,小客服这边会加倍努力...',
    timeText: '16:25',
    unreadCount: 1
  },
  {
    id: 'msg_service_002',
    type: 'service',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    title: 'Apple产品影音数码专营店',
    lastMsg: '感谢您的支持和理解,小客服这边会加倍努力...',
    timeText: '昨天',
    unreadCount: 0
  },
  {
    id: 'msg_system_001',
    type: 'system',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    title: '系统通知',
    lastMsg: '您的订单已发货，请注意查收',
    timeText: '前天',
    unreadCount: 0
  },
  {
    id: 'msg_logistics_001',
    type: 'logistics',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    title: '物流信息',
    lastMsg: '您的包裹正在派送中，预计今天送达',
    timeText: '2026-01-14',
    unreadCount: 0
  },
  {
    id: 'msg_after-sales_001',
    type: 'after-sales',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    title: '售后处理',
    lastMsg: '您的退款申请已通过，请查收',
    timeText: '2026-01-14',
    unreadCount: 0
  }
])

const currentTabType = computed(() => {
  return tabs[activeIndex.value]?.type || 'service'
})

const messageList = computed(() => {
  return allMessages.value.filter(msg => msg.type === currentTabType.value)
})

const handleTabClick = (index) => {
  activeIndex.value = index
}

const handleItemClick = (item) => {
  navigateTo('/pages-sub/chat/index', { 
    conversationId: item.id,
    shopName: item.title || '客服',
    shopId: item.id
  })
}

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})
</script>

<style lang="scss" scoped>
.message-page {
  min-height: 100vh;
  background-color: var(--c-bg-primary, #ffffff);
  display: flex;
  flex-direction: column;
}

.message-navbar {
  width: 100%;
  background-color: var(--c-bg-primary, #ffffff);
  
  &-inner {
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 var(--sp-md, 16px);
    position: relative;
  }
  
  &-title {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    font-size: var(--fs-lg, 18px);
    font-weight: var(--fw-bold, 700);
    color: var(--c-text-primary, #323233);
    white-space: nowrap;
  }
  
  &-placeholder {
    width: 44px;
    flex-shrink: 0;
  }
}

.message-tabs {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: var(--sp-lg, 24px) var(--sp-md, 16px);
  background-color: var(--c-bg-primary, #ffffff);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
  
  .message-tab {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--sp-sm, 8px);
    flex: 1;
    
    &-icon {
      width: 96rpx;
      height: 96rpx;
    }
    
    &-text {
      font-size: var(--fs-sm, 12px);
      color: var(--c-text-secondary, #969799);
      transition: color 0.2s ease;
    }
    
    &-active {
      .message-tab-text {
        color: #ee0a24;
      }
    }
  }
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background-color: var(--c-bg-primary, #ffffff);
}
</style>