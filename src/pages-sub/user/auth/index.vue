<template>
  <view class="auth-page">
    <view class="auth-card">
      <text class="auth-title">商家登录</text>
      <view class="auth-subline">
        <text class="auth-subline-text">还没有账号？</text>
        <text class="auth-link" @click="goRegister">去注册</text>
      </view>

      <view class="auth-form-item">
        <text class="auth-label">账号</text>
        <input v-model="form.username" class="auth-input" placeholder="请输入账号" />
      </view>

      <view class="auth-form-item">
        <text class="auth-label">密码</text>
        <input v-model="form.password" class="auth-input" password placeholder="请输入密码" />
      </view>

      <button class="auth-submit" :loading="loading" :disabled="loading" @click="handleLogin">登录</button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { login } from '@/services/auth'
import { useAuthStore } from '@/store/auth'

const authStore = useAuthStore()
const loading = ref(false)
const redirectUrl = ref('')

const form = reactive({
  username: '',
  password: ''
})

onLoad((query) => {
  const redirect = query?.redirect ? decodeURIComponent(query.redirect) : ''
  const prefillUsername = query?.username ? decodeURIComponent(query.username) : ''
  redirectUrl.value = redirect
  if (prefillUsername) {
    form.username = prefillUsername
  }
})

const goRegister = () => {
  const redirect = redirectUrl.value ? `?redirect=${encodeURIComponent(redirectUrl.value)}` : ''
  uni.navigateTo({
    url: `/pages-sub/user/auth/register${redirect}`
  })
}

const handleLogin = async () => {
  const username = form.username.trim()
  const password = form.password

  if (!username || !password) {
    uni.showToast({
      title: '请输入账号和密码',
      icon: 'none'
    })
    return
  }

  if (loading.value) return
  loading.value = true

  try {
    const resp = await login({ username, password })
    if (resp?.code !== 200) {
      throw new Error(resp?.msg || '登录失败')
    }

    authStore.applyLoginData(resp?.data || {})

    // 登录接口仅返回 token 时，补拉一次 profile，失败不阻断登录
    try {
      await authStore.fetchCurrentUser({ force: true, silent: true })
    } catch (e) {}

    uni.showToast({
      title: '登录成功',
      icon: 'success'
    })

    setTimeout(() => {
      if (redirectUrl.value) {
        if (redirectUrl.value.startsWith('/pages/')) {
          uni.switchTab({ url: redirectUrl.value })
        } else {
          uni.redirectTo({ url: redirectUrl.value })
        }
        return
      }

      uni.navigateBack({
        fail: () => {
          uni.switchTab({ url: '/pages/mine/index' })
        }
      })
    }, 300)
  } catch (error) {
    uni.showToast({
      title: error?.message || '登录失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.auth-page {
  min-height: 100vh;
  background: #f6f7fb;
  padding: 36rpx 24rpx;
  box-sizing: border-box;
}

.auth-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx 24rpx;
}

.auth-title {
  display: block;
  font-size: 36rpx;
  color: #1f2329;
  font-weight: 600;
  margin-bottom: 12rpx;
}

.auth-subline {
  display: flex;
  align-items: center;
  margin-bottom: 28rpx;
}

.auth-subline-text {
  font-size: 24rpx;
  color: #6b7280;
}

.auth-link {
  margin-left: 8rpx;
  font-size: 24rpx;
  color: #1f82ec;
}

.auth-form-item {
  margin-bottom: 20rpx;
}

.auth-label {
  display: block;
  font-size: 28rpx;
  color: #4b5563;
  margin-bottom: 12rpx;
}

.auth-input {
  height: 84rpx;
  border: 1rpx solid #dde2ea;
  border-radius: 12rpx;
  padding: 0 20rpx;
  font-size: 30rpx;
  color: #1f2329;
  background: #fff;
}

.auth-submit {
  margin-top: 20rpx;
  height: 84rpx;
  border-radius: 42rpx;
  background: #1f82ec;
  color: #fff;
  border: none;
  font-size: 30rpx;
}

.auth-submit::after {
  border: none;
}

.auth-submit[disabled] {
  opacity: 0.7;
}
</style>
