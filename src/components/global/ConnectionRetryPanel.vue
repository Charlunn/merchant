<template>
  <view class="connection-retry-panel" :class="{ 'connection-retry-panel-compact': compact }">
    <!-- Loading 状态：居中转圈 -->
    <view v-if="status === 'loading'" class="connection-retry-loading">
      <view class="connection-retry-spinner"></view>
    </view>

    <!-- Timeout/Error/Empty 状态：简化UI -->
    <view v-else class="connection-retry-content">
      <!-- 提示文字 -->
      <text class="connection-retry-tip">{{ displayTip }}</text>
      <!-- 胶囊按钮 -->
      <view class="connection-retry-primary-btn" @click="handleRetry">
        <text>{{ primaryText }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  // 状态：loading | timeout | error | empty
  status: {
    type: String,
    default: 'loading',
    validator: (value) => ['loading', 'timeout', 'error', 'empty'].includes(value)
  },
  // 提示文案（默认按 status 自动）
  tip: {
    type: String,
    default: ''
  },
  // 胶囊按钮文字
  primaryText: {
    type: String,
    default: '重试'
  },
  // 小尺寸模式
  compact: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['retry']);

// 根据 status 自动生成提示（统一为"连接超时，请重试"）
const displayTip = computed(() => {
  if (props.tip) return props.tip;
  return '连接超时，请重试';
});

// 处理重试点击
const handleRetry = () => {
  emit('retry');
};
</script>

<style lang="scss" scoped>
.connection-retry-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 440rpx;
  padding: 90rpx 32rpx 40rpx;
  width: 100%;
}

.connection-retry-panel-compact {
  min-height: 300rpx;
  padding: 60rpx 32rpx 20rpx;
}

// Loading 状态
.connection-retry-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 220rpx;
}

.connection-retry-spinner {
  width: 40rpx;
  height: 40rpx;
  border: 4rpx solid #f3f3f3;
  border-top: 4rpx solid #1F82EC;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

// Timeout/Error/Empty 状态
.connection-retry-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  gap: 32rpx;
}

.connection-retry-tip {
  font-size: 28rpx;
  color: #969799;
  text-align: center;
}

.connection-retry-primary-btn {
  padding: 0 32rpx;
  height: 56rpx;
  background-color: #1F82EC;
  border-radius: 9999rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  
  text {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
  }
}

// Compact 模式调整
.connection-retry-panel-compact {
  .connection-retry-tip {
    font-size: 26rpx;
  }
  
  .connection-retry-primary-btn {
    padding: 0 24rpx;
    height: 44rpx;
    
    text {
      font-size: 26rpx;
    }
  }
}
</style>
