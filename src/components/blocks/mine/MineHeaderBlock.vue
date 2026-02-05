/**
 * 我的页面头部区块组件
 * 职责：展示用户头像、昵称等信息（登录/未登录状态）
 * 使用者：我的页面
 */
<template>
  <view class="mine-header-block">
    <view class="mine-header-user-section">
      <image 
        :src="displayAvatar" 
        class="mine-header-avatar" 
        mode="aspectFill" 
        @click="isLoggedIn ? handleAvatarClick() : null"
      />
      <view class="mine-header-info">
        <text class="mine-header-name">{{ displayName }}</text>
        <text v-if="isLoggedIn && (userInfo.id || userInfo.userId)" class="mine-header-id">ID: {{ userInfo.id || userInfo.userId }}</text>
        <text v-if="!isLoggedIn" class="mine-header-id">未登录</text>
      </view>
      <button
        v-if="!isLoggedIn"
        class="mine-header-login-btn"
        open-type="getPhoneNumber"
        @getphonenumber="handlePhoneNumberLogin"
        :loading="loading"
      >
        登录/注册
      </button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, nextTick } from 'vue'
import { useAuthStore } from '@/store/auth'
import { navigateTo } from '@/utils/router'
import { wxMiniLoginBody, parseWxLoginResp } from '@/services/auth'

const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)
const userInfo = computed(() => authStore.userInfo || {})
const loading = ref(false)

// 计算显示的头像和昵称
const displayName = computed(() => {
  if (isLoggedIn.value) {
    return userInfo.value.nickName || userInfo.value.nickname || userInfo.value.username || '用户'
  }
  return '点击登录'
})

const displayAvatar = computed(() => {
  if (isLoggedIn.value && userInfo.value.avatar) {
    return userInfo.value.avatar
  }
  // 未登录或没有头像时使用默认头像
  return 'https://img.yzcdn.cn/vant/cat.jpeg'
})

const handleAvatarClick = () => {
  if (isLoggedIn.value) {
    navigateTo('/pages-sub/user/profile/index')
  }
}

// Token 提取函数（遍历常见路径）
const extractToken = (response) => {
  const paths = [
    { path: 'data.token', value: response.data?.token },
    { path: 'data.saToken', value: response.data?.saToken },
    { path: 'data.accessToken', value: response.data?.accessToken },
    { path: 'data.access_token', value: response.data?.access_token },
    { path: 'token', value: response.token },
    { path: 'data.data.token', value: response.data?.data?.token }
  ]
  
  for (const { path, value } of paths) {
    if (value && typeof value === 'string' && value.length > 0) {
      return { token: value, hitPath: path }
    }
  }
  
  return { token: null, hitPath: 'none' }
}

/**
 * 手机号登录处理函数
 */
const handlePhoneNumberLogin = async (e) => {
  // #ifndef MP-WEIXIN
  uni.showToast({ title: '请在微信小程序中使用', icon: 'none' })
  return
  // #endif

  // #ifdef MP-WEIXIN
  if (loading.value) return
  
  // 全局锁检查
  if (authStore.loginInFlight) return
  authStore.setLoginInFlight(true)
  loading.value = true

  try {
    const { encryptedData = '', iv = '' } = e.detail || {}
    if (!encryptedData || !iv) {
      uni.showToast({ title: '未授权手机号', icon: 'none' })
      return
    }

    const loginRes = await new Promise((resolve, reject) => {
      uni.login({ provider: 'weixin', success: resolve, fail: reject })
    })
    const code = loginRes.code
    if (!code) throw new Error('获取登录凭证失败')

    // ✅ 关键：只传三字段
    const body = {
      code,
      phoneEncryptedData: encryptedData,
      phoneIv: iv
    }

    console.log('[login] FINAL BODY =>', JSON.stringify(body))

    const resp = await wxMiniLoginBody(body)
    console.log('[login] resp =>', resp)
    // ✅ 全量打印 resp.data 确认字段结构
    console.log('[login] resp.data 全量 =>', JSON.stringify(resp.data, null, 2))

    if (resp.code === 200) {
      // 使用统一解析函数
      const { token, userInfo } = parseWxLoginResp(resp)
      
      // 1) 先写 token
      if (token) {
        authStore.setToken(token)
      }

      // 2) 再写 userInfo（保留原 userInfo 其它字段）
      authStore.setUserInfo({
        ...(authStore.userInfo || {}),
        ...userInfo
      })

      // 3) 等待 DOM 更新
      await nextTick()

      // 4) 显示成功提示
      uni.showToast({ title: '登录成功', icon: 'success' })
    } else {
      uni.showToast({ title: resp.msg || '登录失败', icon: 'none' })
    }
  } catch (err) {
    console.error('[login] error:', err)
    uni.showToast({ title: err?.message || '登录失败', icon: 'none' })
  } finally {
    loading.value = false
    authStore.setLoginInFlight(false)
  }
  // #endif
}

</script>

<style lang="scss" scoped>
.mine-header-block {
  padding: 44rpx 0 0;
}

.mine-header-user-section {
  margin-bottom: 32rpx;
  padding: 0 14rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  position: relative;
  
  .mine-header-login-btn {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    opacity: 0;
    border: none;
    padding: 0;
    margin: 0;
    
    &::after {
      border: none;
    }
  }
  
  .mine-header-avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 60rpx;
    background-color: rgba(255, 255, 255, 0.9);
    border: 4rpx solid rgba(255, 255, 255, 0.8);
  }
  
  .mine-header-info {
    flex: 1;
  }
  
  .mine-header-name {
    font-size: 36rpx;
    font-weight: 600;
    color: #333333;
  }
  
  .mine-header-id {
    font-size: 24rpx;
    color: #999999;
    margin-top: 8rpx;
    display: block;
  }
}
</style>
