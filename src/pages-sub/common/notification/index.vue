/**
 * 通知详情页
 * 职责：展示通知详情并处理已读与跳转动作
 * 使用者：首页通知区、通知列表入口
 */
<template>
  <view class="notification-detail">
    <OverlayNavBar title="通知详情" :withSpacer="true" />

    <scroll-view scroll-y class="content-area">
      <view v-if="loading" class="status-block">
        <text class="status-text">加载中...</text>
      </view>

      <view v-else-if="notification" class="article">
        <view class="article-header">
          <text class="article-title">{{ notification.title }}</text>
          <text class="article-time">{{ notification.createdAt || notification.timeText }}</text>
        </view>

        <view class="article-summary">
          <text class="summary-label">通知摘要</text>
          <text class="summary-text">{{ notification.content || '暂无摘要' }}</text>
        </view>

        <view class="article-content">
          <text class="section-title">通知详情</text>
          <text class="paragraph">{{ notification.detail || notification.content || '暂无详情内容' }}</text>
        </view>

        <view v-if="notification.actionUrl" class="article-footer">
          <view class="action-button" @click="handleActionClick">前往处理</view>
        </view>
      </view>

      <view v-else class="status-block">
        <text class="status-text">通知不存在或已失效</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useNotificationStore } from '@/store/notification'

// 页面状态
const notificationStore = useNotificationStore()
const loading = ref(false)
const notification = ref(null)

// 数据加载/转换
const loadNotification = async (id) => {
  if (!id) return
  loading.value = true
  try {
    notification.value = await notificationStore.getById(id)
    await notificationStore.markAsRead(id)
  } finally {
    loading.value = false
  }
}

// 事件处理
const handleActionClick = () => {
  if (!notification.value?.actionUrl) return
  uni.navigateTo({
    url: notification.value.actionUrl
  })
}

// 生命周期
onLoad((options) => {
  loadNotification(options?.id)
})
</script>

<style lang="scss" scoped>
.notification-detail {
  min-height: 100vh;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
}

.content-area {
  background-color: #ffffff;
  flex: 1;
}

.status-block {
  padding: 80rpx 32rpx;
  text-align: center;
}

.status-text {
  font-size: 28rpx;
  color: #999;
}

.article {
  padding: 20px 16px 40px;

  &-header {
    margin-bottom: 24px;
  }

  &-title {
    display: block;
    font-size: 20px;
    font-weight: 600;
    color: #323233;
    margin-bottom: 12px;
    line-height: 1.4;
  }

  &-time {
    font-size: 14px;
    color: #969799;
  }

  &-summary {
    padding: 16px;
    background: #f7f8fa;
    border-radius: 12px;
    margin-bottom: 20px;
  }

  &-content {
    font-size: 15px;
    color: #323233;
    line-height: 1.6;
    text-align: justify;
  }

  &-footer {
    margin-top: 24px;
  }
}

.summary-label,
.section-title {
  display: block;
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 16px;
  color: #323233;
}

.summary-text,
.paragraph {
  display: block;
  color: #646566;
  line-height: 1.7;
}

.action-button {
  height: 44px;
  border-radius: 999px;
  background: #2b85e4;
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
