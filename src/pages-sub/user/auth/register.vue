<template>
  <view class="auth-page">
    <view class="auth-card">
      <text class="auth-title">商家注册</text>
      <view class="auth-subline">
        <text class="auth-subline-text">已有账号？</text>
        <text class="auth-link" @click="goLogin">去登录</text>
      </view>

      <view class="auth-form-item">
        <text class="auth-label">账号</text>
        <input v-model="form.username" class="auth-input" placeholder="请输入账号" />
      </view>

      <view class="auth-form-item">
        <text class="auth-label">密码</text>
        <input v-model="form.password" class="auth-input" password placeholder="请输入密码" />
      </view>

      <view class="auth-form-item">
        <text class="auth-label">确认密码</text>
        <input v-model="form.confirmPassword" class="auth-input" password placeholder="请再次输入密码" />
      </view>

      <view class="auth-form-item">
        <text class="auth-label">昵称（选填）</text>
        <input v-model="form.nickName" class="auth-input" placeholder="请输入昵称" />
      </view>

      <button class="auth-submit" :loading="loading" :disabled="loading" @click="handleRegister">注册</button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { register } from '@/services/auth'

const loading = ref(false)
const redirectUrl = ref('')

const form = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  nickName: ''
})

onLoad((query) => {
  const redirect = query?.redirect ? decodeURIComponent(query.redirect) : ''
  redirectUrl.value = redirect
})

const goLogin = () => {
  const query = []
  if (redirectUrl.value) {
    query.push(`redirect=${encodeURIComponent(redirectUrl.value)}`)
  }
  if (form.username.trim()) {
    query.push(`username=${encodeURIComponent(form.username.trim())}`)
  }

  const suffix = query.length ? `?${query.join('&')}` : ''
  uni.redirectTo({
    url: `/pages-sub/user/auth/index${suffix}`
  })
}

const handleRegister = async () => {
  const username = form.username.trim()
  const password = form.password
  const confirmPassword = form.confirmPassword
  const nickName = form.nickName.trim()

  if (!username || !password) {
    uni.showToast({
      title: '请输入账号和密码',
      icon: 'none'
    })
    return
  }

  if (password !== confirmPassword) {
    uni.showToast({
      title: '两次密码不一致',
      icon: 'none'
    })
    return
  }

  if (loading.value) return
  loading.value = true

  try {
    const payload = {
      username,
      password
    }
    if (nickName) {
      payload.nickName = nickName
    }

    const resp = await register(payload)
    if (resp?.code !== 200) {
      throw new Error(resp?.msg || '注册失败')
    }

    uni.showToast({
      title: '注册成功，请登录',
      icon: 'success'
    })

    setTimeout(() => {
      goLogin()
    }, 300)
  } catch (error) {
    uni.showToast({
      title: error?.message || '注册失败',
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
