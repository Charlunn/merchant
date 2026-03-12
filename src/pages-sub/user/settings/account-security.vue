<template>
  <view class="account-security-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="账号与安全" :withSpacer="true" />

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
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'

const showDeleteModal = ref(false)

onMounted(() => {
  // 导航栏已由 OverlayNavBar 组件处理
})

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

// 导航栏已由 OverlayNavBar 组件提供，此处样式已移除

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
  background-color: #1F82EC;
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
