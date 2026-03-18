<template>
  <view class="message-page">
    <view class="message-navbar" :style="{ paddingTop: `${statusBarHeight}px` }">
      <view class="message-navbar-inner">
        <text class="message-navbar-title">消息</text>
      </view>
    </view>

    <view class="message-list">
      <view
        v-for="item in messageList"
        :key="item.id"
        class="message-item"
        @click="handleItemClick(item)"
      >
        <image :src="item.avatar" class="message-avatar" mode="aspectFill" />
        <view class="message-content">
          <view class="message-row message-row-top">
            <text class="message-title">{{ item.title }}</text>
            <text class="message-time">{{ item.timeText }}</text>
          </view>
          <view class="message-row message-row-bottom">
            <text class="message-preview">{{ item.lastMsg }}</text>
            <view v-if="item.unreadCount > 0" class="message-badge">
              {{ item.unreadCount > 99 ? '99+' : item.unreadCount }}
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { navigateTo } from '@/utils/router'
import { useChatStore } from '@/store/chat'

const statusBarHeight = ref(0)
const chatStore = useChatStore()

const messageList = computed(() =>
  chatStore.conversations.map((item) => ({
    id: item.id,
    type: 'chat',
    avatar: item.avatar || 'https://img.yzcdn.cn/vant/ipad.jpeg',
    title: item.title || '客服',
    lastMsg: item.lastMessage || '',
    timeText: formatTime(item.lastTime),
    unreadCount: Number(item.unreadCount || 0),
    merchantId: item.merchantId || ''
  }))
)

const loadConversations = async () => {
  try {
    await chatStore.fetchConversations()
    chatStore.initSocket()
  } catch (error) {
    console.error('load conversations failed', error)
  }
}

const formatTime = (time) => {
  const ts = Number(time || 0)
  if (!ts) return ''
  const date = new Date(ts)
  const now = new Date()
  const isSameDay = date.toDateString() === now.toDateString()
  if (isSameDay) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return '昨天'
  }
  return `${date.getMonth() + 1}/${date.getDate()}`
}

const handleItemClick = async (item) => {
  if (item.type === 'system') {
    navigateTo('/pages-sub/common/notification/index')
    return
  }

  await chatStore.markRead(item.id).catch(() => {})
  navigateTo('/pages-sub/user/chat/index', {
    conversationId: item.id,
    shopName: item.title,
    shopId: item.id,
    merchantId: item.merchantId
  })
}

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
  loadConversations()
})

onShow(() => {
  loadConversations()
})
</script>

<style lang="scss" scoped>
.message-page {
  min-height: 100vh;
  background-color: #f3f3f3;
}

.message-navbar {
  background-color: #fff;

  &-inner {
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &-title {
    font-size: 32rpx;
    line-height: 1;
    font-weight: 600;
    color: #333;
  }
}

.message-list {
  margin-top: 16rpx;
  background-color: #fff;
}

.message-item {
  position: relative;
  display: flex;
  align-items: center;
  padding: 26rpx 30rpx;
}

.message-item::after {
  content: '';
  position: absolute;
  left: 30rpx;
  right: 30rpx;
  bottom: 0;
  height: 1rpx;
  background-color: #ededed;
}

.message-item:last-child::after {
  display: none;
}

.message-avatar {
  width: 92rpx;
  height: 92rpx;
  border-radius: 16rpx;
  flex-shrink: 0;
  background-color: #e9e9e9;
}

.message-content {
  min-width: 0;
  flex: 1;
  margin-left: 20rpx;
}

.message-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.message-row-top {
  margin-bottom: 8rpx;
}

.message-title {
  min-width: 0;
  flex: 1;
  font-size: 32rpx;
  line-height: 1.1;
  font-weight: 700;
  color: #2f2f2f;
}

.message-time {
  margin-left: 14rpx;
  font-size: 24rpx;
  line-height: 1;
  color: #a3a3a3;
  flex-shrink: 0;
}

.message-preview {
  min-width: 0;
  flex: 1;
  font-size: 28rpx;
  line-height: 1.2;
  color: #a9a9a9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.message-badge {
  min-width: 34rpx;
  height: 34rpx;
  margin-left: 12rpx;
  padding: 0 8rpx;
  border-radius: 999rpx;
  background-color: #ef4444;
  color: #fff;
  font-size: 18rpx;
  line-height: 34rpx;
  text-align: center;
  box-sizing: border-box;
  flex-shrink: 0;
}
</style>
