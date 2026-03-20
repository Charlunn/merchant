<template>
  <view class="mine-page">
    <view class="mine-header" :style="{ paddingTop: `${statusBarHeight}px` }">
      <view class="header-title-row">
        <text class="header-title">我的</text>
      </view>

      <view class="profile-row" @click="isLoggedIn ? handleProfileClick() : handleGuestProfileClick()">
        <view class="avatar-wrap">
          <image class="avatar-img" :src="displayAvatar" mode="aspectFill" />
        </view>
        <view class="profile-main">
          <view class="name-row">
            <text class="shop-name">{{ displayName }}</text>
            <image class="edit-icon-img" src="/static/icons/edit.png" mode="aspectFit" />
          </view>
          <text class="shop-desc">{{ displayDesc }}</text>
        </view>
        <!-- #ifdef MP-WEIXIN -->
        <button
          v-if="!isLoggedIn"
          class="profile-login-overlay-btn"
          open-type="getPhoneNumber"
          @getphonenumber="handleWechatProfileLogin"
          :loading="wxLoginLoading"
        >
          登录
        </button>
        <!-- #endif -->
      </view>

      <view class="stats-row">
        <view class="stat-item">
          <view class="stat-number-row">
            <text class="stat-number">{{ walletBalance }}</text>
            <view class="withdraw-mini" @click.stop="goWithdraw">提现</view>
          </view>
          <text class="stat-label">钱包(元)</text>
        </view>
        <view class="stat-item center">
          <text class="stat-number">{{ totalIncome }}</text>
          <text class="stat-label">总收入(元)</text>
        </view>
        <view class="stat-item right">
          <text class="stat-number">{{ totalSales }}</text>
          <text class="stat-label">累计订单</text>
        </view>
      </view>
    </view>

    <view class="shortcut-card">
      <view class="shortcut-item" @click="goTo('/pages-sub/trade/order/deposit-orders')">
        <image class="shortcut-icon" src="/static/merchant/mine/shortcut-deposit-order.png" mode="aspectFit" />
        <text class="shortcut-label">退押订单</text>
      </view>
      <view class="shortcut-item" @click="goTo('/pages-sub/trade/order/expiring-orders')">
        <image class="shortcut-icon" src="/static/merchant/mine/shortcut-expiring-order.png" mode="aspectFit" />
        <text class="shortcut-label">临期订单</text>
      </view>
      <view class="shortcut-item" @click="goTo('/pages-sub/trade/order/abnormal-orders')">
        <image class="shortcut-icon" src="/static/merchant/mine/shortcut-abnormal-order.png" mode="aspectFit" />
        <text class="shortcut-label">异常订单</text>
      </view>
    </view>

    <view class="menu-card">
      <view v-for="item in menus" :key="item.key" class="menu-item" @click="handleMenu(item)">
        <view class="menu-left">
          <image class="menu-icon" :src="item.icon" mode="aspectFit" />
          <text class="menu-label">{{ item.label }}</text>
        </view>
        <view class="menu-arrow"></view>
      </view>
    </view>

    <view v-if="showLogout" class="mask" @click="showLogout = false">
      <view class="logout-modal" @click.stop>
        <text class="logout-title">退出登录</text>
        <text class="logout-desc">退出后需要重新登录才能访问用户相关功能，确认退出吗？</text>
        <view class="logout-actions">
          <view class="action-btn cancel" @click="showLogout = false">取消</view>
          <view class="action-btn confirm" @click="confirmLogout">退出</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useAuthStore } from '@/store/auth'
import { logout as logoutApi } from '@/services/auth'
import { phoneNumberLogin } from '@/services/authFlow'

const authStore = useAuthStore()

const statusBarHeight = ref(0)
const showLogout = ref(false)
const wxLoginLoading = ref(false)

try {
  statusBarHeight.value = uni.getSystemInfoSync().statusBarHeight || 0
} catch (error) {
  statusBarHeight.value = 0
}

const menus = [
  { key: 'security', label: '账号安全', icon: '/static/merchant/mine/menu-account-security.png' },
  { key: 'privacy', label: '隐私政策', icon: '/static/merchant/mine/menu-privacy-policy.png' },
  { key: 'feedback', label: '意见反馈', icon: '/static/merchant/mine/menu-feedback.png' },
  { key: 'about', label: '关于我们', icon: '/static/merchant/mine/menu-about-us.png' },
  { key: 'logout', label: '退出登录', icon: '/static/merchant/mine/menu-logout.png' }
]

const isLoggedIn = computed(() => authStore.isLoggedIn)
const currentUser = computed(() => authStore.userInfo || {})

const displayAvatar = computed(() => {
  return currentUser.value.avatarUrl || currentUser.value.avatar || 'https://img.yzcdn.cn/vant/cat.jpeg'
})

const displayName = computed(() => {
  if (!isLoggedIn.value) return '点击登录'
  return currentUser.value.nickName || currentUser.value.userName || currentUser.value.username || '商家用户'
})

const displayDesc = computed(() => {
  if (!isLoggedIn.value) return '未登录'
  return currentUser.value.phonenumber || currentUser.value.email || '商家账户'
})

const walletBalance = computed(() => Number(currentUser.value.balance || 0).toFixed(2))
const totalIncome = computed(() => Number(currentUser.value.totalAmount ?? currentUser.value.amount ?? currentUser.value.balance ?? 0).toFixed(2))
const totalSales = computed(() => String(currentUser.value.orderCount || currentUser.value.favoriteCount || 0))

const ensureLogin = () => {
  if (isLoggedIn.value) return true
  uni.navigateTo({ url: '/pages-sub/user/auth/index' })
  return false
}

const goTo = (url) => {
  if (!ensureLogin()) return
  uni.navigateTo({ url })
}

const handleProfileClick = () => {
  uni.navigateTo({ url: '/pages-sub/user/profile/index' })
}

const handleGuestProfileClick = () => {
  // #ifdef MP-WEIXIN
  return
  // #endif
  ensureLogin()
}

const handleWechatProfileLogin = async (e) => {
  // #ifdef MP-WEIXIN
  if (wxLoginLoading.value || authStore.loginInFlight) return

  wxLoginLoading.value = true

  try {
    const result = await phoneNumberLogin(e.detail)
    if (result.ok) {
      uni.showToast({ title: '登录成功', icon: 'success' })
      return
    }
    uni.showToast({ title: result.msg || '登录失败，请重试', icon: 'none' })
  } catch (error) {
    uni.showToast({ title: error?.message || '登录失败，请重试', icon: 'none' })
  } finally {
    wxLoginLoading.value = false
  }
  // #endif
}

const goWithdraw = () => {
  if (!ensureLogin()) return
  uni.navigateTo({ url: '/pages-sub/trade/withdraw/index' })
}

const handleMenu = (item) => {
  if (item.key === 'security') {
    if (!ensureLogin()) return
    uni.navigateTo({ url: '/pages-sub/user/settings/account-security' })
    return
  }

  if (item.key === 'privacy') {
    uni.navigateTo({ url: '/pages-sub/common/webview/index?title=隐私政策' })
    return
  }

  if (item.key === 'feedback') {
    uni.navigateTo({ url: '/pages-sub/common/customer-service/index' })
    return
  }

  if (item.key === 'about') {
    uni.navigateTo({ url: '/pages-sub/common/webview/index?title=关于我们' })
    return
  }

  if (item.key === 'logout') {
    if (!isLoggedIn.value) {
      uni.showToast({ title: '当前未登录', icon: 'none' })
      return
    }
    showLogout.value = true
  }
}

const confirmLogout = async () => {
  showLogout.value = false

  try {
    await logoutApi()
  } catch (e) {
    // 后端未实现退出接口时，不阻断前端登出
  } finally {
    authStore.logout()
  }

  uni.showToast({
    title: '已退出登录',
    icon: 'success'
  })
}

onShow(() => {
  if (authStore.isLoggedIn) {
    authStore.ensureUserInfo({ silent: true }).catch(() => {})
  }
})
</script>

<style lang="scss" scoped>
.mine-page {
  min-height: 100vh;
  background: #f3f3f3;
  padding-bottom: 128rpx;
}

.mine-header {
  background: #cee3f8;
  padding: 0 30rpx 26rpx;
}

.header-title-row {
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 32rpx;
  color: #333;
  font-weight: 600;
}

.profile-row {
  margin-top: 12rpx;
  display: flex;
  align-items: center;
  position: relative;
}

.profile-login-overlay-btn {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 5;
  opacity: 0;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;

  &::after {
    border: none;
  }
}

.avatar-wrap {
  width: 104rpx;
  height: 104rpx;
  border-radius: 52rpx;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.avatar-img {
  width: 100%;
  height: 100%;
}

.profile-main {
  margin-left: 16rpx;
  flex: 1;
}

.name-row {
  display: flex;
  align-items: center;
}

.shop-name {
  font-size: 32rpx;
  color: #333;
  font-weight: 600;
}

.edit-icon-img {
  margin-left: 8rpx;
  width: 24rpx;
  height: 24rpx;
}

.shop-desc {
  margin-top: 6rpx;
  font-size: 28rpx;
  color: #454545;
}

.stats-row {
  margin-top: 26rpx;
  display: flex;
  justify-content: space-between;
}

.stat-item {
  width: 33.33%;
}

.stat-item.center {
  text-align: center;
}

.stat-item.right {
  text-align: right;
}

.stat-number-row {
  display: flex;
  align-items: center;
}

.stat-number {
  font-size: 40rpx;
  color: #333;
  font-weight: 500;
}

.withdraw-mini {
  margin-left: 8rpx;
  min-width: 66rpx;
  height: 36rpx;
  border-radius: 18rpx;
  border: 1rpx solid #1f82ec;
  color: #1f82ec;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 10rpx;
  font-size: 22rpx;
}

.stat-label {
  margin-top: 6rpx;
  display: block;
  font-size: 26rpx;
  color: #8b8b8b;
}

.shortcut-card {
  margin: 18rpx 30rpx;
  border-radius: 24rpx;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 34rpx 20rpx;
}

.shortcut-item {
  width: 33.33%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.shortcut-icon {
  width: 68rpx;
  height: 68rpx;
}

.shortcut-label {
  margin-top: 20rpx;
  font-size: 28rpx;
  color: #353535;
}

.menu-card {
  margin: 0 30rpx;
  border-radius: 24rpx;
  background: #fff;
  padding: 8rpx 0;
}

.menu-item {
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22rpx;
}

.menu-left {
  display: flex;
  align-items: center;
}

.menu-icon {
  width: 40rpx;
  height: 40rpx;
}

.menu-label {
  margin-left: 16rpx;
  font-size: 30rpx;
  color: #333;
}

.menu-arrow {
  width: 14rpx;
  height: 14rpx;
  border-top: 2rpx solid #c9ced8;
  border-right: 2rpx solid #c9ced8;
  transform: rotate(45deg);
}

.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.logout-modal {
  width: 560rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 36rpx 28rpx;
}

.logout-title {
  font-size: 34rpx;
  color: #222;
  font-weight: 600;
  text-align: center;
}

.logout-desc {
  margin-top: 16rpx;
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  text-align: center;
}

.logout-actions {
  margin-top: 30rpx;
  display: flex;
  gap: 20rpx;
}

.action-btn {
  flex: 1;
  height: 76rpx;
  border-radius: 38rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}

.action-btn.cancel {
  background: #f1f3f6;
  color: #333;
}

.action-btn.confirm {
  background: #1f82ec;
  color: #fff;
}
</style>
