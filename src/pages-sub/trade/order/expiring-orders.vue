/**
 * 临期订单页
 * 职责：展示即将到期的租赁订单，支持联系客户和查看详情
 * 使用者：商家工作台快捷入口、我的页面快捷入口
 */
<template>
  <view class="r-expiring-orders-page">
    <OverlayNavBar title="临期订单" :withSpacer="true" />

    <scroll-view class="list" scroll-y>
      <view v-if="orders.length === 0" class="empty">暂无临期订单</view>

      <view v-for="item in orders" :key="item.id" class="card">
        <view class="card-head">订单号 {{ item.orderNo }}</view>
        <view class="divider" />

        <view class="body">
          <image class="cover" :src="item.image" mode="aspectFill" />
          <view class="body-main">
            <view class="title-row">
              <text class="title-prefix">还有</text>
              <text class="title-days">{{ item.daysToExpire }}</text>
              <text class="title-prefix">天租约到期</text>
            </view>
            <view class="line"><text class="label">商品名称</text><text class="value">{{ item.name }}</text></view>
            <view class="line"><text class="label">租期</text><text class="value">{{ item.rentPeriodText || '-' }}</text></view>
          </view>
        </view>

        <view class="card-footer">
          <view class="footer-btn" @click="contactCustomer(item)">联系客户</view>
          <view class="footer-split" />
          <view class="footer-btn blue" @click="openDetail(item)">查看详情</view>
        </view>
      </view>

      <view class="bottom-space" />
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { navigateTo } from '@/utils/router'
import { getExpiringOrders } from '@/services/orderBuckets'

// 页面状态
const orders = ref([])

// 数据加载/转换
async function fetchOrders() {
  orders.value = await getExpiringOrders()
}

// 事件处理
function contactCustomer(item) {
  navigateTo('/pages-sub/user/chat/index', { orderId: item.id })
}

function openDetail(item) {
  navigateTo('/pages-sub/trade/order/detail', {
    orderId: item.id,
    scene: 'expiring'
  })
}

// 生命周期
onShow(() => {
  fetchOrders()
})
</script>

<style lang="scss" scoped>
.r-expiring-orders-page {
  min-height: 100vh;
  background: #f3f3f3;
}

.list {
  height: calc(100vh - 116rpx);
  padding: 18rpx 20rpx;
  box-sizing: border-box;
}

.empty {
  padding: 120rpx 0;
  text-align: center;
  font-size: 28rpx;
  color: #999;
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
  margin: 0 6rpx;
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
