<template>
  <view class="mine-page">
    <view class="mine-header" :style="{ paddingTop: `${statusBarHeight}px` }">
      <view class="header-title-row">
        <text class="header-title">我的</text>
      </view>

      <view class="profile-row">
        <view class="avatar-wrap">
          <image class="avatar-img" src="/static/brands/phone/apple.png" mode="aspectFit" />
        </view>
        <view class="profile-main">
          <view class="name-row">
            <text class="shop-name">XX官方旗舰店</text>
            <image class="edit-icon-img" src="/static/icons/edit.png" mode="aspectFit" />
          </view>
          <text class="shop-desc">租赁商家</text>
        </view>
      </view>

      <view class="stats-row">
        <view class="stat-item">
          <view class="stat-number-row">
            <text class="stat-number">6666.00</text>
            <view class="withdraw-mini" @click="goWithdraw">提现</view>
          </view>
          <text class="stat-label">钱包(元)</text>
        </view>
        <view class="stat-item center">
          <text class="stat-number">66666.00</text>
          <text class="stat-label">总收入(元)</text>
        </view>
        <view class="stat-item right">
          <text class="stat-number">8888</text>
          <text class="stat-label">总销量</text>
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
        <text class="logout-desc">退出登录后无法即时获取订单信息，您确定要退出登录吗？</text>
        <view class="logout-actions">
          <view class="action-btn cancel" @click="showLogout = false">取消</view>
          <view class="action-btn confirm" @click="confirmLogout">退出</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const statusBarHeight = ref(0)
const showLogout = ref(false)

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

const goTo = (url) => {
  uni.navigateTo({ url })
}

const goWithdraw = () => {
  uni.navigateTo({
    url: '/pages-sub/trade/withdraw/index'
  })
}

const handleMenu = (item) => {
  if (item.key === 'security') {
    goTo('/pages-sub/user/settings/account-security')
    return
  }

  if (item.key === 'privacy') {
    goTo('/pages-sub/common/webview/index?title=隐私政策')
    return
  }

  if (item.key === 'feedback') {
    goTo('/pages-sub/common/customer-service/index')
    return
  }

  if (item.key === 'about') {
    goTo('/pages-sub/common/webview/index?title=关于我们')
    return
  }

  if (item.key === 'logout') {
    showLogout.value = true
  }
}

const confirmLogout = () => {
  showLogout.value = false
  uni.showToast({
    title: '已退出',
    icon: 'none'
  })
}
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
  width: 80rpx;
  height: 80rpx;
}

.profile-main {
  margin-left: 16rpx;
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
  border: 1rpx solid #1F82EC;
  color: #1F82EC;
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
  margin-left: 18rpx;
  font-size: 32rpx;
  color: #333;
}

.menu-arrow {
  width: 14rpx;
  height: 14rpx;
  border-top: 2rpx solid #8a8a8a;
  border-right: 2rpx solid #8a8a8a;
  transform: rotate(45deg);
  box-sizing: border-box;
}

.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.logout-modal {
  width: 612rpx;
  border-radius: 30rpx;
  background: #fff;
  padding: 34rpx 28rpx 30rpx;
}

.logout-title {
  display: block;
  text-align: center;
  font-size: 34rpx;
  color: #333;
  font-weight: 600;
}

.logout-desc {
  margin-top: 20rpx;
  display: block;
  text-align: center;
  font-size: 28rpx;
  line-height: 1.45;
  color: #555;
}

.logout-actions {
  margin-top: 28rpx;
  display: flex;
  gap: 16rpx;
}

.action-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.action-btn.cancel {
  background: #efefef;
  color: #444;
}

.action-btn.confirm {
  background: #1F82EC;
  color: #fff;
}
</style>
