<template>
  <view class="order-page">
    <view class="header" :style="{ paddingTop: `${statusBarHeight}px` }">
      <view class="header-inner">
        <text class="header-title">订单</text>
      </view>
    </view>

    <view class="order-type-tabs">
      <view
        v-for="item in orderTypes"
        :key="item.key"
        class="order-type-item"
        :class="{ active: activeOrderType === item.key }"
        @click="activeOrderType = item.key"
      >
        <text class="order-type-text">{{ item.label }}</text>
        <view class="order-type-line" />
      </view>
    </view>

    <scroll-view class="status-tabs" scroll-x enable-flex show-scrollbar="false">
      <view
        v-for="item in statusTabs"
        :key="item.key"
        class="status-item"
        :class="{ active: activeStatus === item.key }"
        @click="activeStatus = item.key"
      >
        <text class="status-text">{{ item.label }}</text>
      </view>
    </scroll-view>

    <scroll-view class="order-list" scroll-y>
      <view
        v-for="item in displayOrders"
        :key="item.id"
        class="order-card"
        @click="openOrder(item)"
      >
        <view class="card-top">
          <text class="order-no">订单号:{{ item.orderNo }}</text>
          <view class="status-tag" :class="item.status">
            <text>{{ statusMap[item.status].label }}</text>
          </view>
        </view>

        <view class="card-body">
          <image class="product-image" :src="item.image" mode="aspectFill" />
          <view class="body-main">
            <text class="product-title">{{ item.title }}</text>
            <text class="product-subtitle">{{ item.subtitle }}</text>
            <view class="price-row">
              <text class="price">{{ item.price }}</text>
              <text class="count">×1</text>
            </view>
          </view>
        </view>
      </view>
      <view class="list-bottom-space" />
    </scroll-view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const statusBarHeight = ref(0)

try {
  statusBarHeight.value = uni.getSystemInfoSync().statusBarHeight || 0
} catch (error) {
  statusBarHeight.value = 0
}

const orderTypes = [
  { key: 'rental', label: '租赁订单' },
  { key: 'nonRental', label: '非租赁订单' }
]

const statusTabs = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待处理' },
  { key: 'afterSale', label: '售后' },
  { key: 'pendingReturn', label: '待归还' },
  { key: 'returning', label: '归还中' },
  { key: 'returned', label: '已归还' },
  { key: 'finished', label: '已完成' }
]

const statusMap = {
  pending: { label: '待处理', route: '/pages-sub/trade/order/pending-pay', scene: '' },
  afterSale: { label: '售后', route: '/pages-sub/trade/order/after-sale', scene: '' },
  pendingReturn: { label: '待归还', route: '/pages-sub/trade/order/pending-return', scene: '' },
  returning: { label: '归还中', route: '/pages-sub/trade/order/returning', scene: '' },
  returned: { label: '已归还', route: '/pages-sub/trade/order/pending-receive', scene: 'returned' },
  finished: { label: '已完成', route: '/pages-sub/trade/order/detail', scene: 'completed' }
}

const activeOrderType = ref('rental')
const activeStatus = ref('all')

const mockOrders = [
  {
    id: 1,
    status: 'pending',
    orderNo: '777788889999',
    title: 'Apple/苹果 iPhone 17 Por max全新手机全新机Apple/苹果 iPho...',
    subtitle: 'iPhone17;到期可归还/续租/购...',
    price: '￥ 666.00/每期',
    image: '/static/chat/Product Image.png'
  },
  {
    id: 2,
    status: 'afterSale',
    orderNo: '777788889999',
    title: 'Apple/苹果 iPhone 17 Por max全新手机全新机Apple/苹果 iPho...',
    subtitle: 'iPhone17;到期可归还/续租/购...',
    price: '￥ 666.00/每期',
    image: '/static/chat/Product Image.png'
  },
  {
    id: 3,
    status: 'pendingReturn',
    orderNo: '777788889999',
    title: 'Apple/苹果 iPhone 17 Por max全新手机全新机Apple/苹果 iPho...',
    subtitle: 'iPhone17;到期可归还/续租/购...',
    price: '￥ 666.00/每期',
    image: '/static/chat/Product Image.png'
  },
  {
    id: 4,
    status: 'returning',
    orderNo: '777788889999',
    title: 'Apple/苹果 iPhone 17 Por max全新手机全新机Apple/苹果 iPho...',
    subtitle: 'iPhone17;到期可归还/续租/购...',
    price: '￥ 666.00/每期',
    image: '/static/chat/Product Image.png'
  },
  {
    id: 5,
    status: 'returned',
    orderNo: '777788889999',
    title: 'Apple/苹果 iPhone 17 Por max全新手机全新机Apple/苹果 iPho...',
    subtitle: 'iPhone17;到期可归还/续租/购...',
    price: '￥ 666.00/每期',
    image: '/static/chat/Product Image.png'
  },
  {
    id: 6,
    status: 'finished',
    orderNo: '777788889999',
    title: 'Apple/苹果 iPhone 17 Por max全新手机全新机Apple/苹果 iPho...',
    subtitle: 'iPhone17;到期可归还/续租/购...',
    price: '￥ 666.00/每期',
    image: '/static/chat/Product Image.png'
  }
]

const displayOrders = computed(() => {
  if (activeStatus.value === 'all') {
    return mockOrders
  }
  return mockOrders.filter((item) => item.status === activeStatus.value)
})

const openOrder = (item) => {
  const config = statusMap[item.status]
  if (!config) return
  const query = config.scene ? `?scene=${config.scene}` : ''
  uni.navigateTo({
    url: `${config.route}${query}`
  })
}
</script>

<style lang="scss" scoped>
.order-page {
  min-height: 100vh;
  background: #f3f3f3;
}

.header {
  background: #f3f3f3;
}

.header-inner {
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

.order-type-tabs {
  height: 106rpx;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  column-gap: 150rpx;
}

.order-type-item {
  width: 170rpx;
  padding-bottom: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.order-type-text {
  font-size: 30rpx;
  color: #333;
  line-height: 1;
}

.order-type-line {
  margin-top: 10rpx;
  width: 48rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: transparent;
}

.order-type-item.active .order-type-text {
  color: #1F82EC;
  font-weight: 600;
}

.order-type-item.active .order-type-line {
  background: #1F82EC;
}

.status-tabs {
  white-space: nowrap;
  padding: 16rpx 0 14rpx;
}

.status-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 110rpx;
  height: 54rpx;
  border-radius: 12rpx;
  margin-left: 20rpx;
  padding: 0 18rpx;
  background: #efefef;
}

.status-text {
  font-size: 24rpx;
  color: #535353;
  line-height: 1;
}

.status-item.active .status-text {
  color: #1F82EC;
}

.order-list {
  height: calc(100vh - 276rpx);
}

.order-card {
  margin: 18rpx 16rpx;
  border-radius: 18rpx;
  background: #fff;
  overflow: hidden;
}

.card-top {
  height: 84rpx;
  border-bottom: 1rpx solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 24rpx;
}

.order-no {
  font-size: 28rpx;
  color: #474747;
}

.status-tag {
  min-width: 148rpx;
  height: 66rpx;
  border-radius: 0 18rpx 0 18rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 18rpx;
}

.status-tag text {
  color: #fff;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 1;
}

.status-tag.pending {
  background: #1F82EC;
}

.status-tag.afterSale {
  background: #f85a22;
}

.status-tag.pendingReturn,
.status-tag.returning,
.status-tag.returned {
  background: #f59d1d;
}

.status-tag.finished {
  background: #c9c9c9;
}

.card-body {
  padding: 22rpx;
  display: flex;
}

.product-image {
  width: 148rpx;
  height: 148rpx;
  border-radius: 14rpx;
  background: #f3f3f3;
  flex-shrink: 0;
}

.body-main {
  margin-left: 20rpx;
  flex: 1;
  min-width: 0;
}

.product-title {
  font-size: 32rpx;
  line-height: 1.2;
  color: #3a3a3a;
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-subtitle {
  margin-top: 6rpx;
  font-size: 28rpx;
  color: #9c9c9c;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.price-row {
  margin-top: 10rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.price {
  font-size: 34rpx;
  color: #1F82EC;
  font-weight: 600;
}

.count {
  font-size: 26rpx;
  color: #9e9e9e;
}

.list-bottom-space {
  height: 130rpx;
}
</style>
