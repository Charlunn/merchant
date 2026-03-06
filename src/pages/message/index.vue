<template>
  <view class="message-page">
    <view class="message-navbar" :style="{ paddingTop: `${statusBarHeight}px` }">
      <view class="message-navbar-inner">
        <text class="message-navbar-title">消息</text>
      </view>
    </view>

    <view class="message-top-gap"></view>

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
import { ref, onMounted } from 'vue'
import { navigateTo } from '@/utils/router'

const statusBarHeight = ref(0)

const messageList = ref([
  {
    id: 'msg_system_001',
    type: 'system',
    avatar: '/static/message/system_active.png',
    title: '系统通知',
    lastMsg: '您有一条新的租赁订单请前往后台处理',
    timeText: '16:25',
    unreadCount: 1
  },
  {
    id: 'msg_user_001',
    type: 'chat',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    title: '用户名',
    lastMsg: '请问我的订单什么时候发货?',
    timeText: '16:25',
    unreadCount: 1
  },
  {
    id: 'msg_user_002',
    type: 'chat',
    avatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
    title: '用户名',
    lastMsg: '请问我的押金什么时候退还?',
    timeText: '昨天',
    unreadCount: 0
  }
])

const handleItemClick = (item) => {
  if (item.type === 'system') {
    navigateTo('/pages-sub/common/notification/index')
    return
  }

  item.unreadCount = 0
  navigateTo('/pages-sub/user/chat/index', {
    conversationId: item.id,
    shopName: item.title,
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
  background-color: #f6f6f6;
}

.message-navbar {
  background-color: #ffffff;

  &-inner {
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &-title {
    font-size: 40rpx;
    line-height: 48rpx;
    font-weight: 600;
    color: #333333;
  }
}

.message-top-gap {
  height: 16rpx;
  background-color: #f3f3f3;
}

.message-list {
  background-color: #ffffff;
}

.message-item {
  position: relative;
  display: flex;
  align-items: center;
  padding: 28rpx 34rpx 26rpx;
}

.message-item::after {
  content: '';
  position: absolute;
  left: 34rpx;
  right: 34rpx;
  bottom: 0;
  height: 1px;
  background-color: #ededed;
}

.message-item:last-child::after {
  display: none;
}

.message-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
  background-color: #e9e9e9;
}

.message-content {
  min-width: 0;
  flex: 1;
  margin-left: 22rpx;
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
  font-size: 38rpx;
  line-height: 44rpx;
  font-weight: 700;
  color: #2f2f2f;
}

.message-time {
  margin-left: 16rpx;
  font-size: 28rpx;
  line-height: 38rpx;
  color: #a3a3a3;
  flex-shrink: 0;
}

.message-preview {
  min-width: 0;
  flex: 1;
  font-size: 30rpx;
  line-height: 40rpx;
  color: #a9a9a9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.message-badge {
  min-width: 34rpx;
  height: 34rpx;
  margin-left: 14rpx;
  padding: 0 8rpx;
  border-radius: 999rpx;
  background-color: #ef4444;
  color: #ffffff;
  font-size: 20rpx;
  line-height: 34rpx;
  text-align: center;
  box-sizing: border-box;
  flex-shrink: 0;
}
</style>
