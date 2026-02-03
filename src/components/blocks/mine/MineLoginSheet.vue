/**
 * 我的页面登录弹窗组件
 * 职责：提供底部半屏登录弹窗，支持微信一键登录
 * 使用者：我的页面相关组件
 */
<template>
  <view v-if="show" class="mine-login-sheet" @click="handleMaskClick">
    <view class="mine-login-sheet-mask" @click.stop></view>
    <view class="mine-login-sheet-content" @click.stop>
      <view class="mine-login-sheet-header">
        <text class="mine-login-sheet-title">登录后体验完整功能</text>
        <text class="mine-login-sheet-close" @click="handleClose">×</text>
      </view>
      <view class="mine-login-sheet-body">
        <button 
          class="mine-login-sheet-btn mine-login-sheet-btn-primary" 
          @click="handleWeixinLogin"
          :loading="loading"
        >
          微信一键登录
        </button>
        <button 
          class="mine-login-sheet-btn mine-login-sheet-btn-secondary" 
          @click="handleCancel"
        >
          先逛逛
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/store/auth'
import { wxMiniLogin } from '@/services/auth'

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
 * 微信登录：调用 getUserProfile 获取用户信息并登录
 */
const handleWeixinLogin = async () => {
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
  loading.value = true

  try {
    // 1. 获取 code（uni.login）
    let code = ''
    try {
      const loginRes = await new Promise((resolve, reject) => {
        uni.login({
          provider: 'weixin',
          success: resolve,
          fail: reject
        })
      })
      
      if (loginRes.code) {
        code = loginRes.code
      } else {
        throw new Error('获取登录凭证失败')
      }
    } catch (loginError) {
      uni.showToast({
        title: '获取登录凭证失败，请重试',
        icon: 'none',
        duration: 2000
      })
      loading.value = false
      return
    }

    // 2. 调用 wx.getUserProfile 获取用户信息（encryptedData 和 iv）
    let encryptedData = ''
    let iv = ''
    let userInfo = null
    
    try {
      const profileRes = await new Promise((resolve, reject) => {
        wx.getUserProfile({
          desc: '用于完善资料',
          success: resolve,
          fail: reject
        })
      })
      
      if (profileRes.encryptedData && profileRes.iv) {
        encryptedData = profileRes.encryptedData
        iv = profileRes.iv
        userInfo = profileRes.userInfo // 保存用户信息（头像、昵称等）
      } else {
        throw new Error('获取用户信息失败')
      }
    } catch (profileError) {
      loading.value = false
      
      // 用户拒绝授权，显示选择弹窗
      uni.showModal({
        title: '需要授权',
        content: '登录需要获取您的用户信息（头像、昵称），用于完善个人资料。是否重新授权？',
        confirmText: '重新授权',
        cancelText: '取消',
        success: (modalRes) => {
          if (modalRes.confirm) {
            // 用户选择重新授权，重新调用登录流程
            handleWeixinLogin()
          } else {
            // 用户选择取消，不做任何操作
            console.log('用户取消授权')
          }
        },
        fail: () => {
          // 弹窗显示失败，使用 toast 提示
          uni.showToast({
            title: '用户拒绝授权',
            icon: 'none',
            duration: 2000
          })
        }
      })
      return
    }

    // 3. 调用后端登录接口
    const response = await wxMiniLogin({
      code,
      encryptedData,
      iv
    })

    // 4. 处理响应
    if (response.code === 200) {
      // 登录成功
      const { openid, unionid } = response.data || {}
      
      // 存储 openid、unionid 和用户信息到 userInfo
      const finalUserInfo = {
        ...userInfo,
        openid: openid || '',
        unionid: unionid || ''
      }
      authStore.setUserInfo(finalUserInfo)

      // 兼容后端可能返回的 token（多种字段名）
      const token = response.data?.token || response.data?.saToken || response.data?.accessToken || response.token
      if (token) {
        authStore.setToken(token)
      }

      // 触发成功事件并关闭弹窗
      emit('success')
      handleClose()
    } else {
      // 登录失败，显示后端返回的错误信息
      uni.showToast({
        title: response.msg || '登录失败，请重试',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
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
  background: linear-gradient(135deg, #ff8c42 0%, #ff6b35 100%);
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
</style>
