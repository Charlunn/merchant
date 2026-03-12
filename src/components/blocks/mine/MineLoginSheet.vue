/**
 * 我的页面登录弹窗组件
 * 职责：提供底部半屏登录弹窗，支持微信一键登录
 * 使用者：我的页面相关组件
 */
<template>
  <view v-show="show" class="mine-login-sheet" @click="handleMaskClick">
    <view class="mine-login-sheet-mask" @click="handleMaskClick"></view>
    <view class="mine-login-sheet-content" @click.stop>
      <view class="mine-login-sheet-header">
        <text class="mine-login-sheet-title">{{ step === 'phone' ? '登录后体验完整功能' : '获取你的昵称、头像和权限' }}</text>
        <text class="mine-login-sheet-close" @click="handleClose">×</text>
      </view>
      
      <!-- 第一阶段：手机号登录 -->
      <view v-if="step === 'phone'" class="mine-login-sheet-body">
        <button 
          class="mine-login-sheet-btn mine-login-sheet-btn-primary" 
          open-type="getPhoneNumber"
          @getphonenumber="handlePhoneLoginTap"
          :loading="loading"
        >
          一键登录
        </button>
        <button 
          class="mine-login-sheet-btn mine-login-sheet-btn-secondary" 
          @click="handleCancel"
        >
          先逛逛
        </button>
      </view>
      
      <!-- 第二阶段：资料完善 -->
      <view v-if="step === 'profile'" class="mine-login-sheet-body">
        <view class="profile-form">
          <!-- 头像选择 -->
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
              <button 
                class="profile-avatar-btn" 
                open-type="chooseAvatar"
                @chooseavatar="handleChooseAvatar"
              ></button>
            </view>
          </view>
          
          <!-- 昵称输入 -->
          <view class="profile-nickname-section">
            <text class="profile-label">昵称<text class="required">*</text></text>
            <input 
              v-model="profileNickname" 
              class="profile-nickname-input" 
              placeholder="请输入昵称"
              maxlength="20"
            />
          </view>
          
          <!-- 操作按钮 -->
          <view class="profile-actions">
            <button 
              class="mine-login-sheet-btn mine-login-sheet-btn-secondary" 
              @click="handleCancelProfile"
            >
              拒绝
            </button>
            <button 
              class="mine-login-sheet-btn mine-login-sheet-btn-primary" 
              @click="handleConfirmProfile"
              :loading="profileLoading"
            >
              允许
            </button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useAuthStore } from '@/store/auth'
import { phoneNumberLogin } from '@/services/authFlow'
import { updateUserProfile } from '@/services/user'
import { getEnvConfig } from '@/config/env'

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

// 状态机：'phone' | 'profile'
const step = ref('phone')

// 资料完善字段
const profileNickname = ref('')
const profileAvatarLocal = ref('') // chooseAvatar 本地临时路径
const profileAvatarUrl = ref('')   // 上传后 URL

// 兼容 v-model:show 和 v-model:modelValue
const show = computed(() => props.show || props.modelValue)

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

/**
 * 拒绝资料完善：如果昵称未填，提示必填；否则关闭弹窗
 */
const handleCancelProfile = () => {
  const nickname = profileNickname.value.trim()
  if (!nickname) {
    uni.showToast({
      title: '昵称必填',
      icon: 'none',
      duration: 2000
    })
    return
  }
  // 如果昵称已填，允许跳过（按产品要求）
  handleClose()
}

/**
 * 选择头像：使用微信 chooseAvatar
 */
const handleChooseAvatar = async (e) => {
  // #ifdef MP-WEIXIN
  const avatarUrl = e?.detail?.avatarUrl || ''
  if (!avatarUrl) {
    if (import.meta.env.DEV) {
      console.warn(`[login] chooseAvatar: avatarUrl is empty`)
    }
    return
  }
  
  profileAvatarLocal.value = avatarUrl
  
  if (import.meta.env.DEV) {
    console.log(`[login] chooseAvatar: local path=${avatarUrl.substring(0, 50)}...`)
  }
  
  // 上传头像到后端
  try {
    profileLoading.value = true
    const envConfig = getEnvConfig()
    const uploadUrl = `${envConfig.baseURL}/api/user/upload-avatar`
    
    const uploadRes = await new Promise((resolve, reject) => {
      uni.uploadFile({
        url: uploadUrl,
        filePath: avatarUrl,
        name: 'file',
        header: {
          'Authorization': `Bearer ${authStore.token}`
        },
        success: resolve,
        fail: reject
      })
    })
    
    // 解析后端返回的 URL（按你们接口结构适配）
    let data = {}
    try {
      data = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data
    } catch (e) {
      data = uploadRes.data || {}
    }
    
    profileAvatarUrl.value = data.url || data.data?.url || data.avatarUrl || ''
    
    if (import.meta.env.DEV) {
      console.log(`[login] uploadAvatar success: url=${profileAvatarUrl.value}`)
    }
    
    if (!profileAvatarUrl.value) {
      uni.showToast({
        title: '头像上传失败',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error(`[login] uploadAvatar error:`, error)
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

/**
 * 确认提交资料：昵称必填，头像可选
 */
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
    
    // 调用后端更新资料接口
    const updateData = {
      nickname: nickname
    }
    
    // 如果有上传的头像 URL，添加到更新数据
    if (profileAvatarUrl.value) {
      updateData.avatarUrl = profileAvatarUrl.value
    }
    
    if (import.meta.env.DEV) {
      console.log(`[login] updateProfile:`, updateData)
    }
    
    const response = await updateUserProfile(updateData)
    
    if (import.meta.env.DEV) {
      console.log(`[login] updateProfile response:`, response)
    }
    
    // 更新 store 中的用户信息
    authStore.setUserInfo({
      ...authStore.userInfo,
      nickName: nickname,
      avatarUrl: profileAvatarUrl.value || authStore.userInfo?.avatarUrl || ''
    })
    
    // 触发成功事件并关闭弹窗
    emit('success')
    handleClose()
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error(`[login] updateProfile error:`, error)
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

/**
 * 手机号登录：一键登录 + 获取手机号
 * 使用 getPhoneNumber 按钮授权，天然符合用户手势要求
 */
const handlePhoneLoginTap = async (e) => {
  // H5 环境不支持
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
  
  // 全局锁检查（可选，flow 内也会锁）
  if (authStore.loginInFlight) return
  
  loading.value = true

  try {
    const result = await phoneNumberLogin(e.detail)
    
    if (result.ok) {
      // 验证 store 和 storage 是否都写入成功（仅 DEV）
      if (import.meta.env.DEV) {
        const storeTokenOk = !!authStore.token
        const storageTokenOk = !!uni.getStorageSync('token')
        console.log(`[login] 存储验证: store=${storeTokenOk ? 'OK' : 'FAIL'} storage=${storageTokenOk ? 'OK' : 'FAIL'}`)
      }
      
      // 等待 DOM 更新
      await nextTick()
      
      // 登录成功，切换到资料完善步骤（不关闭弹窗）
      step.value = 'profile'
    } else {
      // 登录失败，显示后端返回的错误信息
      uni.showToast({
        title: result.msg || '登录失败，请重试',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error(`[login] phone login error:`, error)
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

/* 资料完善表单样式 */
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
