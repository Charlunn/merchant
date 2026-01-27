<template>
  <view class="settings-page">
    <!-- 自定义导航栏 -->
    <view class="settings-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="settings-navbar-inner">
        <view class="settings-navbar-back" @click="handleBack">
          <text class="settings-navbar-back-icon">‹</text>
        </view>
        <text class="settings-navbar-title">设置</text>
        <view class="settings-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="settings-content">
      <!-- 第一组：账号与安全 -->
      <view class="settings-group">
        <view class="settings-item" @click="handleAccountSecurity">
          <text class="settings-item-label">账号与安全</text>
          <text class="settings-item-arrow">›</text>
        </view>
      </view>

      <!-- 第二组：协议相关 -->
      <view class="settings-group">
        <view class="settings-item" @click="handlePrivacyPolicy">
          <text class="settings-item-label">隐私协议</text>
          <text class="settings-item-arrow">›</text>
        </view>
        <view class="settings-item" @click="handleUserAgreement">
          <text class="settings-item-label">用户协议</text>
          <text class="settings-item-arrow">›</text>
        </view>
        <view class="settings-item" @click="handleRentalAgreement">
          <text class="settings-item-label">租用服务协议</text>
          <text class="settings-item-arrow">›</text>
        </view>
      </view>

      <!-- 第三组：关于 -->
      <view class="settings-group">
        <view class="settings-item" @click="handleAbout">
          <text class="settings-item-label">关于租赁</text>
          <text class="settings-item-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 退出登录按钮 -->
    <view class="settings-logout-wrapper">
      <button class="settings-logout-btn" @click="handleLogout">退出登录</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/store/auth'
import { logout as logoutApi } from '@/services/auth'
import { navigateBack, navigateTo } from '@/utils/router'

const statusBarHeight = ref(0)
const authStore = useAuthStore()

onMounted(() => {
  // 获取状态栏高度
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

const handleAccountSecurity = () => {
  navigateTo('/pages-sub/settings/account-security')
}

// const handlePrivacyPolicy = () => {
//   // TODO: 跳转到隐私协议页面
//   console.log('跳转到隐私协议')
// }

// const handleUserAgreement = () => {
//   // TODO: 跳转到用户协议页面
//   console.log('跳转到用户协议')
// }

// const handleRentalAgreement = () => {
//   // TODO: 跳转到租用服务协议页面
//   console.log('跳转到租用服务协议')
// }

// const handleAbout = () => {
//   // TODO: 跳转到关于租赁页面
//   console.log('跳转到关于租赁')
// }

const handleLogout = async () => {
  try {
    uni.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            // 调用退出登录API
            await logoutApi()
          } catch (error) {
            console.error('退出登录API调用失败:', error)
          } finally {
            // 清除本地登录状态
            authStore.logout()
            
            // 跳转到登录页或首页
            uni.reLaunch({
              url: '/pages/home/index'
            })
            
            uni.showToast({
              title: '已退出登录',
              icon: 'success'
            })
          }
        }
      }
    })
  } catch (error) {
    console.error('退出登录失败:', error)
  }
}
</script>

<style lang="scss" scoped>
.settings-page {
  min-height: 100vh;
  background-color: #F9F9F9;
}

// 自定义导航栏
.settings-navbar {
  width: 100%;
  background: #ffffff;
}

.settings-navbar-inner {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-md, 16px);
  position: relative;
  border-bottom: 1rpx solid #f3f4f6;
}

.settings-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.settings-navbar-back-icon {
  font-size: 36px;
  color: var(--c-text-primary, #323233);
  line-height: 1;
  font-weight: 300;
}

.settings-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  white-space: nowrap;
}

.settings-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

// 内容区域
.settings-content {
  padding: 18rpx;
}

.settings-group {
  background: #ffffff;
  border-radius: 18rpx;
  margin-bottom: 18rpx;
  overflow: hidden;
}

.settings-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 22rpx;
  border-bottom: 1rpx solid #f3f4f6;
  min-height: 52rpx;
  
  &:last-child {
    border-bottom: none;
  }
  
  .settings-item-label {
    font-size: 28rpx;
    color: #333333;
  }
  
  .settings-item-arrow {
    font-size: 20px;
    color: #c8c9cc;
    flex-shrink: 0;
  }
}

// 退出登录按钮
.settings-logout-wrapper {
  padding: 18rpx;
  padding-top: 40rpx;
}

.settings-logout-btn {
  width: 100%;
  height: 88rpx;
  background-color: #FF6B35;
  border-radius: 18rpx;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &::after {
    border: none;
  }
  
  &:active {
    opacity: 0.8;
  }
}
</style>
