<template>
  <view class="bank-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="银行卡" :withSpacer="true" />
    
    <!-- 银行卡列表 -->
    <view class="bank-list">
      <view
        v-for="bank in banks"
        :key="bank.id"
        class="bank-card"
        :class="`bank-card-${bank.bgType}`"
        @click="handleSelectBank(bank)"
      >
        <image 
          v-if="bank.bgImage" 
          class="bank-card-bg" 
          :src="bank.bgImage" 
          mode="scaleToFill"
        />
        <view class="bank-card-content">
          <view class="bank-card-header">
            <image class="bank-card-icon" :src="bank.iconSrc" mode="aspectFit" />
            <view class="bank-card-info">
              <text class="bank-card-name">{{ bank.bankName }}</text>
              <text class="bank-card-type">{{ bank.cardType }}</text>
            </view>
          </view>
          <view class="bank-card-number">{{ bank.cardNoMasked }}</view>
        </view>
      </view>
    </view>
    
    <!-- 添加银行卡按钮 -->
    <view class="add-bank-btn-wrapper">
      <button class="add-bank-btn" @click="handleAddBank">+ 添加银行卡</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { banks } from '@/mock/banks.js'

let eventChannel = null

// 在 onLoad 中获取 eventChannel
onLoad((options) => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  if (currentPage && typeof currentPage.getOpenerEventChannel === 'function') {
    eventChannel = currentPage.getOpenerEventChannel()
  }
})

const handleSelectBank = (bank) => {
  if (eventChannel) {
    // 发送选中的银行数据
    eventChannel.emit('selectBank', bank)
  }
  
  // 返回上一页
  uni.navigateBack()
}

const handleAddBank = () => {
  uni.showToast({
    title: 'TODO: 添加银行卡',
    icon: 'none'
  })
}
</script>

<style lang="scss" scoped>
.bank-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

.bank-list {
  padding: 24rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.bank-card {
  border-radius: 24rpx;
  padding: 32rpx;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  min-height: 220rpx;
  height: 220rpx;
  
  // 如果没有背景图片，使用渐变背景作为后备
  &.bank-card-red {
    background-color: #ee0a24;
    background-image: linear-gradient(135deg, #ee0a24 0%, #ff4757 100%);
    color: #ffffff;
  }
  
  &.bank-card-green {
    background-color: #2ed573;
    background-image: linear-gradient(135deg, #2ed573 0%, #1e90ff 100%);
    color: #ffffff;
  }
  
  &.bank-card-blue {
    background-color: #3742fa;
    background-image: linear-gradient(135deg, #3742fa 0%, #5352ed 100%);
    color: #ffffff;
  }
}

.bank-card-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  object-fit: cover;
}

.bank-card-content {
  position: relative;
  z-index: 1;
}

.bank-card-header {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.bank-card-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  flex-shrink: 0;
}

.bank-card-info {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  flex: 1;
}

.bank-card-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #ffffff;
}

.bank-card-type {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
}

.bank-card-number {
  font-size: 32rpx;
  font-weight: 500;
  letter-spacing: 4rpx;
  color: #ffffff;
}

.add-bank-btn-wrapper {
  padding: 24rpx 32rpx;
  padding-top: 32rpx;
}

.add-bank-btn {
  width: 100%;
  height: 88rpx;
  background-color: #F9F9F9;
  border-radius: 12rpx;
  color: #666666;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  line-height: 1;
}
</style>
