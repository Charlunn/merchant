/**
 * 我的页面登录弹窗组件
 * 职责：提供底部半屏登录弹窗，支持微信一键登录与资料完善
 * 使用者：我的页面相关组件
 */
<template>
  <view v-show="show" class="mine-login-sheet" @click="handleMaskClick">
    <view class="mine-login-sheet-mask" @click="handleMaskClick"></view>
    <view class="mine-login-sheet-content" @click.stop>
      <view class="mine-login-sheet-header">
        <text class="mine-login-sheet-title">{{ step === 'phone' ? '登录后体验完整功能' : '完善资料以继续' }}</text>
        <text class="mine-login-sheet-close" @click="handleClose">×</text>
      </view>

      <view v-if="step === 'phone'" class="mine-login-sheet-body">
        <button
          class="mine-login-sheet-btn mine-login-sheet-btn-primary"
          open-type="getPhoneNumber"
          @getphonenumber="handlePhoneLoginTap"
          :loading="loading"
        >
          一键登录
        </button>
        <button class="mine-login-sheet-btn mine-login-sheet-btn-secondary" @click="handleCancel">
          先逛逛
        </button>
      </view>

      <view v-if="step === 'profile'" class="mine-login-sheet-body">
        <view class="profile-form">
          <view class="profile-avatar-section">
            <text class="profile-label">头像</text>
            <view class="profile-avatar-wrapper">
              <image
                v-if="profileAvatarUrl || profileAvatarLocal"
                :src="profileAvatarUrl || profileAvatarLocal"
                class="profile-avatar"
                mode="aspectFill"
              />
              <view v-else class="profile-avatar-placeholder">点击选择</view>
              <button class="profile-avatar-btn" open-type="chooseAvatar" @chooseavatar="handleChooseAvatar"></button>
            </view>
          </view>

          <view class="profile-nickname-section">
            <text class="profile-label">昵称<text class="required">*</text></text>
            <input
              v-model="profileNickname"
              class="profile-nickname-input"
              placeholder="请输入昵称"
              maxlength="20"
            />
          </view>

          <view class="profile-actions">
            <button class="mine-login-sheet-btn mine-login-sheet-btn-secondary" @click="handleCancelProfile">
              跳过
            </button>
            <button
              class="mine-login-sheet-btn mine-login-sheet-btn-primary"
              @click="handleConfirmProfile"
              :loading="profileLoading"
            >
              保存
            </button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, nextTick, watch } from 'vue'
import { useAuthStore } from '@/store/auth'
import { phoneNumberLogin } from '@/services/authFlow'
import { updateUserProfile, uploadAvatar } from '@/services/user'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'update:show', 'success', 'cancel'])

const authStore = useAuthStore()
const loading = ref(false)
const profileLoading = ref(false)

const step = ref('phone')
const profileNickname = ref('')
const profileAvatarLocal = ref('')
const profileAvatarUrl = ref('')
const profileAvatarId = ref('')

const show = computed(() => props.show || props.modelValue)

watch(
  show,
  (visible) => {
    if (!visible) return
    step.value = 'phone'
    profileNickname.value = ''
    profileAvatarLocal.value = ''
    profileAvatarUrl.value = ''
    profileAvatarId.value = ''
  }
)

const handleMaskClick = () => {
  handleClose()
}

const handleClose = () => {
  emit('update:show', false)
  emit('update:modelValue', false)
}

const handleCancel = () => {
  emit('cancel')
  handleClose()
}

const handleCancelProfile = () => {
  handleClose()
}

const handleChooseAvatar = async (e) => {
  // #ifdef MP-WEIXIN
  const avatarUrl = e?.detail?.avatarUrl || ''
  if (!avatarUrl) {
    if (import.meta.env.DEV) {
      console.warn('[login] chooseAvatar: avatarUrl is empty')
    }
    return
  }

  profileAvatarLocal.value = avatarUrl

  try {
    profileLoading.value = true
    const uploadRes = await uploadAvatar(avatarUrl)
    profileAvatarUrl.value = uploadRes?.url || ''
    profileAvatarId.value = uploadRes?.id || ''

    if (!profileAvatarUrl.value && !profileAvatarId.value) {
      uni.showToast({
        title: '头像上传失败',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[login] uploadAvatar error:', error)
    }
    uni.showToast({
      title: '头像上传失败，请重试',
      icon: 'none',
      duration: 2000
    })
  } finally {
    profileLoading.value = false
  }
  // #endif
}

const handleConfirmProfile = async () => {
  const nickname = profileNickname.value.trim()
  if (!nickname) {
    uni.showToast({
      title: '昵称必填',
      icon: 'none',
      duration: 2000
    })
    return
  }

  try {
    profileLoading.value = true

    const updateData = {
      nickName: nickname
    }

    if (profileAvatarId.value) {
      updateData.avatar = profileAvatarId.value
    } else if (profileAvatarUrl.value) {
      updateData.avatarUrl = profileAvatarUrl.value
    }

    const response = await updateUserProfile(updateData)
    if (response?.code && response.code !== 200) {
      throw new Error(response.msg || '资料更新失败，请重试')
    }

    authStore.patchUserInfo({
      nickName: nickname,
      avatar: profileAvatarId.value || authStore.userInfo?.avatar || '',
      avatarUrl: profileAvatarUrl.value || authStore.userInfo?.avatarUrl || ''
    })

    emit('success')
    handleClose()
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[login] updateProfile error:', error)
    }
    uni.showToast({
      title: error.message || '资料更新失败，请重试',
      icon: 'none',
      duration: 2000
    })
  } finally {
    profileLoading.value = false
  }
}

const handlePhoneLoginTap = async (e) => {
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
  if (authStore.loginInFlight) return

  loading.value = true

  try {
    const result = await phoneNumberLogin(e.detail)

    if (result.ok) {
      await nextTick()
      profileNickname.value = authStore.userInfo?.nickName || ''
      profileAvatarUrl.value = authStore.userInfo?.avatarUrl || ''
      step.value = 'profile'
    } else {
      uni.showToast({
        title: result.msg || '登录失败，请重试',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[login] phone login error:', error)
    }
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
.mine-login-sheet {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  animation: fadeIn 0.3s ease;
}

.mine-login-sheet-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  animation: fadeIn 0.3s ease;
}

.mine-login-sheet-content {
  position: relative;
  width: 100%;
  background-color: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  padding: 48rpx 32rpx;
  padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
  animation: slideUp 0.3s ease;
  z-index: 1;
}

.mine-login-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 48rpx;
}

.mine-login-sheet-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.mine-login-sheet-close {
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

.mine-login-sheet-body {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.mine-login-sheet-btn {
  width: 100%;
  height: 96rpx;
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;

  &::after {
    border: none;
  }
}

.mine-login-sheet-btn-primary {
  background: linear-gradient(135deg, #ff8c42 0%, #1F82EC 100%);
  color: #ffffff;

  &:active {
    opacity: 0.8;
  }
}

.mine-login-sheet-btn-secondary {
  background-color: #f5f5f5;
  color: #666666;

  &:active {
    background-color: #eeeeee;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.profile-avatar-section,
.profile-nickname-section {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.profile-label {
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
}

.profile-label .required {
  color: #1F82EC;
  margin-left: 4rpx;
}

.profile-avatar-wrapper {
  position: relative;
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  overflow: hidden;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.profile-avatar-placeholder {
  font-size: 24rpx;
  color: #999999;
}

.profile-avatar-btn {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  border: none;
  padding: 0;
  margin: 0;

  &::after {
    border: none;
  }
}

.profile-nickname-input {
  width: 100%;
  height: 88rpx;
  padding: 0 24rpx;
  border: 2rpx solid #e5e5e5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #333333;
  background-color: #ffffff;

  &:focus {
    border-color: #1F82EC;
  }
}

.profile-actions {
  display: flex;
  gap: 24rpx;
  margin-top: 16rpx;
}

.profile-actions .mine-login-sheet-btn {
  flex: 1;
}
</style>
