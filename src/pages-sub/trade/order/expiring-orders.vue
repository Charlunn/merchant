<template>
  <view class="page">
    <OverlayNavBar title="临期订单" :withSpacer="true" />

    <scroll-view class="list" scroll-y>
      <view v-for="item in orders" :key="item.id" class="card">
        <view class="card-head">订单号:{{ item.orderNo }}</view>
        <view class="divider" />

        <view class="body">
          <image class="cover" :src="item.image" mode="aspectFill" />
          <view class="body-main">
            <view class="title-row">
              <text class="title-prefix">还有</text>
              <text class="title-days"> {{ item.days }} </text>
              <text class="title-prefix">天租赁到期</text>
            </view>
            <view class="line"><text class="label">商品名</text><text class="value">{{ item.name }}</text></view>
            <view class="line"><text class="label">租期</text><text class="value">2026.01.26 ~ 2027.01.25</text></view>
          </view>
        </view>

        <view class="card-footer">
          <view class="footer-btn" @click="contactCustomer">联系客户</view>
          <view class="footer-split" />
          <view class="footer-btn blue" @click="openDetail">查看详情</view>
        </view>
      </view>
      <view class="bottom-space" />
    </scroll-view>
  </view>
</template>

<script setup>
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'

const orders = [
  { id: 1, orderNo: '777788889999', name: 'Apple/苹果 iPhone 17 Pro max全...', days: 1, image: '/static/chat/Product Image.png' },
  { id: 2, orderNo: '777788889999', name: 'Apple/苹果 iPhone 17 Pro max全...', days: 5, image: '/static/chat/Product Image.png' },
  { id: 3, orderNo: '777788889999', name: 'Apple/苹果 iPhone 17 Pro max全...', days: 7, image: '/static/chat/Product Image.png' }
]

const contactCustomer = () => {
  uni.navigateTo({
    url: '/pages-sub/user/chat/index?shopName=用户名'
  })
}

const openDetail = () => {
  uni.navigateTo({
    url: '/pages-sub/trade/order/detail?scene=expiring'
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f3f3f3;
}

.list {
  height: calc(100vh - 116rpx);
  padding: 18rpx 20rpx;
  box-sizing: border-box;
}

.card {
  background: #fff;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
}

.card-head {
  padding: 20rpx 24rpx;
  font-size: 28rpx;
  color: #3b3b3b;
}

.divider {
  height: 1rpx;
  background: #ededed;
}

.body {
  padding: 22rpx;
  display: flex;
}

.cover {
  width: 100rpx;
  height: 100rpx;
  border-radius: 12rpx;
  background: #f2f2f2;
  flex-shrink: 0;
}

.body-main {
  margin-left: 14rpx;
  flex: 1;
  min-width: 0;
}

.title-row {
  display: flex;
  align-items: center;
  line-height: 1.1;
}

.title-prefix {
  font-size: 32rpx;
  color: #333;
  font-weight: 600;
}

.title-days {
  font-size: 34rpx;
  color: #1F82EC;
  font-weight: 700;
}

.line {
  margin-top: 6rpx;
  display: flex;
  align-items: center;
  font-size: 24rpx;
}

.label {
  width: 96rpx;
  color: #9b9b9b;
}

.value {
  color: #9b9b9b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-footer {
  height: 76rpx;
  border-top: 1rpx solid #ececec;
  display: flex;
  align-items: center;
}

.footer-btn {
  flex: 1;
  text-align: center;
  font-size: 30rpx;
  color: #333;
}

.footer-btn.blue {
  color: #1F82EC;
}

.footer-split {
  width: 1rpx;
  height: 50rpx;
  background: #ececec;
}

.bottom-space {
  height: 20rpx;
}
</style>
