/**
 * 订单详情页
 * 职责：展示不同场景下的订单详情，并提供联系客户与场景动作
 * 使用者：订单列表、临期/异常/退押订单页
 */
<template>
  <view class="detail-page">
    <OverlayNavBar :title="pageTitle" :withSpacer="true" />

    <scroll-view class="detail-scroll" scroll-y>
      <view class="section">
        <view class="section-title">商品信息</view>
        <view class="product-row">
          <image class="product-cover" :src="detailData.productImage" mode="aspectFill" />
          <view class="product-main">
            <view class="product-top-row">
              <text class="product-title">{{ detailData.productTitle }}</text>
              <text class="product-price">¥{{ detailData.productPrice }}</text>
            </view>
            <text class="product-desc">{{ detailData.productSpecs }}</text>
            <view class="product-tags">
              <text v-for="tag in detailData.productTags" :key="tag" class="tag">{{ tag }}</text>
              <text v-if="detailData.isCreditFree" class="tag highlight">信用免押</text>
              <text class="deposit-text">押金 ¥{{ detailData.deposit }}</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="showRentalDate" class="section">
        <view class="section-title">租期信息</view>
        <view class="kv-row"><text class="k">预计起租日</text><text class="v">{{ detailData.rentStartDate }}</text></view>
        <view class="kv-row"><text class="k">预计归还日</text><text class="v">{{ detailData.rentEndDate }}</text></view>
      </view>

      <view class="section">
        <view class="section-title">订单金额</view>
        <view class="kv-row"><text class="k">首期实付金额</text><text class="v">¥{{ detailData.firstPayment }}</text></view>
        <view class="kv-row"><text class="k">尾期租金</text><text class="v">¥{{ detailData.finalRent }}*{{ detailData.finalRentPeriods }}期</text></view>
        <view class="kv-row"><text class="k">剩余租金</text><text class="v">¥{{ detailData.remainingRent }}*{{ detailData.remainingRentPeriods }}期</text></view>
        <view class="kv-row"><text class="k">总租金</text><text class="v">¥{{ detailData.totalRent }}</text></view>
        <view class="kv-row"><text class="k">押金</text><text class="v">¥{{ detailData.deposit }}</text></view>
      </view>

      <view class="section">
        <view class="section-title">订单信息</view>
        <view class="kv-row"><text class="k">订单编号</text><text class="v">{{ detailData.orderNumber }}</text></view>
        <view class="kv-row"><text class="k">下单时间</text><text class="v">{{ detailData.createTime }}</text></view>
        <view class="kv-row"><text class="k">订单状态</text><text class="v">{{ orderStatusText }}</text></view>
        <view v-if="scene === 'expiring'" class="kv-row"><text class="k">剩余天数</text><text class="v">{{ detailData.daysToExpire }} 天</text></view>
        <view v-if="scene === 'abnormal'" class="kv-row"><text class="k">逾期天数</text><text class="v">{{ detailData.overdueDays }} 天</text></view>
      </view>

      <view v-if="scene === 'deposit'" class="section">
        <view class="section-title">押金处理</view>
        <view class="kv-row"><text class="k">应退押金</text><text class="v">¥{{ detailData.depositRefundAmount }}</text></view>
        <view class="kv-row"><text class="k">处理说明</text><text class="v">{{ detailData.depositDeductRemark }}</text></view>
      </view>

      <view class="section">
        <view class="section-title">客户信息</view>
        <view class="kv-row"><text class="k">姓名</text><text class="v">{{ customerInfo.name }}</text></view>
        <view class="kv-row"><text class="k">电话</text><text class="v">{{ customerInfo.phone }}</text></view>
        <view class="kv-row"><text class="k">地址</text><text class="v">{{ customerInfo.address }}</text></view>
      </view>

      <view class="bottom-fill" />
    </scroll-view>

    <view class="page-actions" :class="{ dual: showDualButtons }">
      <view v-if="showDualButtons" class="action-btn ghost" @click="contactCustomer">联系客户</view>
      <view class="action-btn primary" @click="handlePrimaryAction">{{ primaryActionText }}</view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { navigateTo } from '@/utils/router'
import { getOrderDetail } from '@/services/order'

// 页面状态
const scene = ref('completed')
const orderId = ref('')

const detailData = ref({
  productImage: '/static/chat/Product Image.png',
  productTitle: '订单商品',
  productPrice: '0.00',
  productSpecs: '-',
  productTags: [],
  isCreditFree: false,
  deposit: '0.00',
  rentStartDate: '-',
  rentEndDate: '-',
  firstPayment: '0.00',
  finalRent: '0.00',
  finalRentPeriods: 1,
  remainingRent: '0.00',
  remainingRentPeriods: 1,
  totalRent: '0.00',
  orderNumber: '',
  createTime: '-',
  depositRefundAmount: '0.00',
  depositDeductRemark: '待处理',
  daysToExpire: 0,
  overdueDays: 0
})

const customerInfo = ref({
  name: '-',
  phone: '-',
  address: '-'
})

const pageTitle = computed(() => {
  if (scene.value === 'deposit') return '退押详情'
  if (scene.value === 'expiring') return '临期详情'
  if (scene.value === 'abnormal') return '异常详情'
  if (scene.value === 'canceled') return '已取消'
  return '订单详情'
})

const orderStatusText = computed(() => {
  if (scene.value === 'deposit') return '待处理押金'
  if (scene.value === 'expiring') return '临期中'
  if (scene.value === 'abnormal') return '已逾期'
  if (scene.value === 'canceled') return '已取消'
  return '已完成'
})

const showRentalDate = computed(() => scene.value !== 'deposit')
const showDualButtons = computed(() => scene.value === 'deposit' || scene.value === 'expiring' || scene.value === 'abnormal')

const primaryActionText = computed(() => {
  if (scene.value === 'deposit') return '处理押金'
  if (scene.value === 'abnormal') return '处理逾期'
  return '联系客户'
})

// 数据加载/转换
async function loadDetail(id) {
  if (!id) return
  const resp = await getOrderDetail(id)
  const d = resp?.data || {}

  detailData.value = {
    productImage: d.mainImage || '/static/chat/Product Image.png',
    productTitle: d.goodsName || '订单商品',
    productPrice: String(d.periodRentAmount || d.totalPrice || '0.00'),
    productSpecs: d.goodsSpec || d.goodsTagId || '-',
    productTags: d.tagName ? String(d.tagName).split(',').map(item => item.trim()).filter(Boolean) : [],
    isCreditFree: d.creditDeposit === 1,
    deposit: String(d.deposit || '0.00'),
    rentStartDate: d.leaseStartDate || '-',
    rentEndDate: d.leaseEndDate || '-',
    firstPayment: String(d.firstPeriodRent || d.totalPrice || '0.00'),
    finalRent: String(d.periodRentAmount || '0.00'),
    finalRentPeriods: 1,
    remainingRent: String(d.periodRentAmount || '0.00'),
    remainingRentPeriods: 1,
    totalRent: String(d.totalRentAmount || d.totalPrice || '0.00'),
    orderNumber: String(d.orderId || id),
    createTime: d.createTime || '-',
    depositRefundAmount: String(d.depositRefundAmount || d.deposit || '0.00'),
    depositDeductRemark: d.depositDeductRemark || '待确认验收结果后处理押金',
    daysToExpire: Number(d.daysToExpire || 0),
    overdueDays: Number(d.overdueDays || 0)
  }

  const address = d.userAddressVo || {}
  customerInfo.value = {
    name: address.receiverName || address.name || '-',
    phone: address.receiverMobile || address.phone || '-',
    address: [address.province, address.city, address.district, address.detail || address.address || address.street]
      .filter(Boolean)
      .join('')
      || '-'
  }
}

// 事件处理
function contactCustomer() {
  navigateTo('/pages-sub/user/chat/index', { orderId: orderId.value })
}

function handlePrimaryAction() {
  if (scene.value === 'deposit') {
    uni.navigateTo({ url: '/pages-sub/trade/order/deposit-success' })
    return
  }

  if (scene.value === 'abnormal') {
    uni.showToast({ title: '待接入逾期处理能力', icon: 'none' })
    return
  }

  contactCustomer()
}

// 生命周期
onLoad(async (query) => {
  scene.value = query?.scene || 'completed'
  orderId.value = query?.orderId || ''
  await loadDetail(orderId.value)
})
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  background: #f3f3f3;
}

.detail-scroll {
  height: calc(100vh - 116rpx);
  padding: 0 22rpx;
  box-sizing: border-box;
}

.section {
  margin-top: 18rpx;
  border-radius: 20rpx;
  background: #fff;
  padding: 20rpx;
}

.section-title {
  font-size: 30rpx;
  color: #333;
  font-weight: 600;
  margin-bottom: 18rpx;
}

.product-row {
  display: flex;
}

.product-cover {
  width: 148rpx;
  height: 148rpx;
  border-radius: 14rpx;
  flex-shrink: 0;
  background: #f5f5f5;
}

.product-main {
  margin-left: 16rpx;
  flex: 1;
  min-width: 0;
}

.product-top-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.product-title {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #333;
  line-height: 1.3;
}

.product-price {
  margin-left: 12rpx;
  font-size: 30rpx;
  color: #333;
  font-weight: 600;
}

.product-desc {
  margin-top: 8rpx;
  display: block;
  font-size: 24rpx;
  color: #9a9a9a;
}

.product-tags {
  margin-top: 12rpx;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
}

.tag {
  height: 34rpx;
  border-radius: 17rpx;
  background: #ffe5d2;
  color: #ff8f36;
  display: inline-flex;
  align-items: center;
  padding: 0 12rpx;
  font-size: 18rpx;
}

.tag.highlight {
  background: #ff7f1f;
  color: #fff;
}

.deposit-text {
  font-size: 20rpx;
  color: #9a9a9a;
}

.kv-row {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
  padding: 12rpx 0;
  font-size: 26rpx;
}

.k {
  color: #888;
  flex-shrink: 0;
}

.v {
  color: #333;
  text-align: right;
  word-break: break-all;
}

.bottom-fill {
  height: 140rpx;
}

.page-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 16rpx;
  padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
}

.action-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}

.action-btn.ghost {
  color: #333;
  background: #f3f4f6;
}

.action-btn.primary {
  color: #fff;
  background: #1F82EC;
}
</style>
