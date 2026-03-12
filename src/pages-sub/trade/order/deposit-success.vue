<template>
  <view class="success-page">
    <OverlayNavBar title="退还押金" :withSpacer="true" />

    <view class="success-main">
      <image class="success-icon" src="/static/icons/confirm.png" mode="aspectFit" />
      <text class="success-title">成功退还押金</text>
      <text class="success-desc">预计1~3个工作日原路返还到客户账户</text>
      <view class="ok-btn" @click="goBack">我知道了</view>
    </view>
  </view>
</template>

<script setup>
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'

const goBack = () => {
  uni.navigateBack({ delta: 1 })
}
</script>

<style lang="scss" scoped>
.success-page {
  min-height: 100vh;
  background: #f3f3f3;
}

.success-main {
  margin-top: 120rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.success-icon {
  width: 120rpx;
  height: 120rpx;
}

.success-title {
  margin-top: 34rpx;
  font-size: 36rpx;
  color: #333;
  font-weight: 600;
}

.success-desc {
  margin-top: 14rpx;
  font-size: 26rpx;
  color: #9c9c9c;
}

.ok-btn {
  margin-top: 72rpx;
  width: 240rpx;
  height: 76rpx;
  border-radius: 42rpx;
  background: #1F82EC;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
}
</style>
