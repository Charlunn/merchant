/**
 * 轻量手机号登录弹窗组件
 * 职责：提供居中弹出的轻量登录弹窗，仅包含手机号授权登录入口
 *  - 登录成功：关闭弹窗并 emit('success')
 *  - 取消操作：关闭弹窗并 emit('cancel')
 * 使用者：投诉建议页等需要登录的场景
 */
<template>
  <transition name="quick-login-fade">
    <view v-if="modelValue" class="quick-login-sheet" @click="handleMaskClick">
      <view class="quick-login-sheet-mask" @click="handleMaskClick"></view>
      <transition name="quick-login-scale">
        <view v-if="modelValue" class="quick-login-sheet-content" @click.stop>
          <view class="quick-login-sheet-header">
            <text class="quick-login-sheet-title">需要登录</text>
            <text class="quick-login-sheet-close" @click="handleCancel">×</text>
          </view>
          <view class="quick-login-sheet-body">
            <text class="quick-login-sheet-desc">授权手机号即可继续提交</text>
            <button
              class="quick-login-sheet-btn quick-login-sheet-btn-primary"
              open-type="getPhoneNumber"
              @getphonenumber="handleGetPhoneNumber"
              :loading="loading"
            >
              授权手机号登录
            </button>
            <button
              class="quick-login-sheet-btn quick-login-sheet-btn-secondary"
              @click="handleCancel"
            >
              取消
            </button>
          </view>
        </view>
      </transition>
    </view>
  </transition>
</template>

<script setup>
import { ref } from 'vue'
import { phoneNumberLogin } from '@/services/authFlow'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'success', 'cancel'])

const loading = ref(false)

const handleMaskClick = () => {
  handleCancel()
}

const handleCancel = () => {
  emit('update:modelValue', false)
  emit('cancel')
}

const handleGetPhoneNumber = async (e) => {
  // #ifndef MP-WEIXIN
  uni.showToast({
    title: '请在微信小程序中使用微信登录',
    icon: 'none',
    duration: 2000
  })
  return
  // #endif

  // #ifdef MP-WEIXIN
  if (loading.value) return

  loading.value = true

  try {
    const result = await phoneNumberLogin(e.detail)

    if (result.ok) {
      uni.showToast({
        title: '登录成功',
        icon: 'success'
      })
      emit('update:modelValue', false)
      emit('success')
    } else {
      uni.showToast({
        title: result.msg || '登录失败，请重试',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
    console.error('[quickLogin] error:', error)
    uni.showToast({
      title: error.message || '登录失败，请重试',
      icon: 'none',
      duration: 2000
    })
  } finally {
    loading.value = false
  }
  // #endif
}
</script>

<style lang="scss" scoped>
.quick-login-sheet {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-login-sheet-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.quick-login-sheet-content {
  position: relative;
  width: 640rpx;
  max-width: 90%;
  background-color: #ffffff;
  border-radius: 32rpx;
  padding: 48rpx 32rpx;
  overflow: hidden;
  z-index: 1;
}

.quick-login-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32rpx;
}

.quick-login-sheet-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.quick-login-sheet-close {
  font-size: 48rpx;
  color: #999999;
  line-height: 1;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:active {
    opacity: 0.6;
  }
}

.quick-login-sheet-body {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.quick-login-sheet-desc {
  font-size: 28rpx;
  color: #666666;
  line-height: 1.5;
  margin-bottom: 8rpx;
}

.quick-login-sheet-btn {
  width: 100%;
  height: 96rpx;
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 96rpx;

  &::after {
    border: none;
  }
}

.quick-login-sheet-btn-primary {
  background: linear-gradient(135deg, #ff8c42 0%, #ff6b35 100%);
  color: #ffffff;

  &:active {
    opacity: 0.8;
  }
}

.quick-login-sheet-btn-secondary {
  background-color: #f5f5f5;
  color: #666666;

  &:active {
    background-color: #eeeeee;
  }
}

/* 遮罩淡入淡出动画 */
.quick-login-fade-enter-active,
.quick-login-fade-leave-active {
  transition: opacity 0.3s ease;
}

.quick-login-fade-enter-from,
.quick-login-fade-leave-to {
  opacity: 0;
}

/* 弹窗缩放动画 */
.quick-login-scale-enter-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.quick-login-scale-leave-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.quick-login-scale-enter-from {
  transform: scale(0.8);
  opacity: 0;
}

.quick-login-scale-leave-to {
  transform: scale(0.8);
  opacity: 0;
}
</style>
