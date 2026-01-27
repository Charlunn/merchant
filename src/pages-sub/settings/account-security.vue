<template>
  <view class="account-security-page">
    <!-- 自定义导航栏 -->
    <view class="account-security-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="account-security-navbar-inner">
        <view class="account-security-navbar-back" @click="handleBack">
          <text class="account-security-navbar-back-icon">‹</text>
        </view>
        <text class="account-security-navbar-title">账号与安全</text>
        <view class="account-security-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="account-security-content">
      <view class="account-security-group">
        <view class="account-security-item" @click="handleDeleteAccount">
          <text class="account-security-item-label">注销账号</text>
          <view class="account-security-item-right">
            <text class="account-security-item-warning">注销后无法恢复,请谨慎操作</text>
            <text class="account-security-item-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 注销账号确认弹窗 -->
    <view v-if="showDeleteModal" class="delete-modal-mask" @click="handleCancelDelete">
      <view class="delete-modal" @click.stop>
        <view class="delete-modal-title">注销账号</view>
        <view class="delete-modal-content">
          注销成功后将无法恢复数据,您确定要继续吗?
        </view>
        <view class="delete-modal-actions">
          <view class="delete-modal-btn delete-modal-btn-cancel" @click="handleCancelDelete">
            <text class="delete-modal-btn-text">取消</text>
          </view>
          <view class="delete-modal-btn delete-modal-btn-confirm" @click="handleConfirmDelete">
            <text class="delete-modal-btn-text">确定注销</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { navigateBack } from '@/utils/router'

const statusBarHeight = ref(0)
const showDeleteModal = ref(false)

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})

const handleBack = () => {
  navigateBack()
}

const handleDeleteAccount = () => {
  showDeleteModal.value = true
}

const handleCancelDelete = () => {
  showDeleteModal.value = false
}

const handleConfirmDelete = () => {
  // TODO: 调用注销账号API
  // console.log('确认注销账号')
  showDeleteModal.value = false
  
  uni.showToast({
    title: '注销账号功能待实现',
    icon: 'none'
  })
}
</script>

<style lang="scss" scoped>
.account-security-page {
  min-height: 100vh;
  background-color: #F9F9F9;
}

// 自定义导航栏
.account-security-navbar {
  width: 100%;
  background: #ffffff;
}

.account-security-navbar-inner {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-md, 16px);
  position: relative;
  border-bottom: 1rpx solid #f3f4f6;
}

.account-security-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.account-security-navbar-back-icon {
  font-size: 36px;
  color: var(--c-text-primary, #323233);
  line-height: 1;
  font-weight: 300;
}

.account-security-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  white-space: nowrap;
}

.account-security-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

// 内容区域
.account-security-content {
  padding: 18rpx;
}

.account-security-group {
  background: #ffffff;
  border-radius: 18rpx;
  overflow: hidden;
}

.account-security-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 22rpx;
  min-height: 52rpx;
  cursor: pointer;
}

.account-security-item-label {
  font-size: 28rpx;
  color: #333333;
  flex-shrink: 0;
}

.account-security-item-right {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex: 1;
  justify-content: flex-end;
}

.account-security-item-warning {
  font-size: 24rpx;
  color: #999999;
  flex: 1;
  text-align: right;
}

.account-security-item-arrow {
  font-size: 20px;
  color: #c8c9cc;
  flex-shrink: 0;
}

// 注销账号确认弹窗
.delete-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.delete-modal {
  width: 600rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  padding: 48rpx 32rpx 32rpx;
  box-sizing: border-box;
}

.delete-modal-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
  text-align: center;
  margin-bottom: 32rpx;
}

.delete-modal-content {
  font-size: 28rpx;
  color: #666666;
  text-align: center;
  line-height: 1.6;
  margin-bottom: 48rpx;
}

.delete-modal-actions {
  display: flex;
  gap: 24rpx;
}

.delete-modal-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.delete-modal-btn-cancel {
  background-color: #f5f5f5;
}

.delete-modal-btn-confirm {
  background-color: #ff6b35;
}

.delete-modal-btn-text {
  font-size: 32rpx;
  font-weight: 500;
}

.delete-modal-btn-cancel .delete-modal-btn-text {
  color: #333333;
}

.delete-modal-btn-confirm .delete-modal-btn-text {
  color: #ffffff;
}
</style>
