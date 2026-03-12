<template>
  <view class="detail-page">
    <OverlayNavBar :title="pageTitle" :withSpacer="true" />

    <scroll-view class="detail-scroll" scroll-y>
      <view class="section product-section">
        <view class="section-title">商品信息</view>
        <view class="product-row">
          <image class="product-cover" src="/static/chat/Product Image.png" mode="aspectFill" />
          <view class="product-main">
            <view class="product-top-row">
              <text class="product-title">Apple/苹果 iPhone 17 P ...</text>
              <text class="product-price">￥ 666.66</text>
            </view>
            <text class="product-desc">iPhone17 por; 到期可归还/...</text>
            <view class="product-tags">
              <text class="tag">99新</text>
              <text class="tag">iPhone</text>
              <text class="tag highlight">信用免押</text>
              <text class="deposit-text">商品押金 ￥ 1200</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="showRentalDate" class="section rental-date-section">
        <view class="date-row">
          <view class="date-item">
            <image class="date-icon" src="/static/order/calendar-start.png" mode="aspectFit" />
            <view>
              <text class="date-label">预计起租日</text>
              <text class="date-value">2026.01.26</text>
            </view>
          </view>
          <image class="date-arrow" src="/static/order/arrow-rental.png" mode="aspectFit" />
          <view class="date-item">
            <image class="date-icon" src="/static/order/calendar-return.png" mode="aspectFit" />
            <view>
              <text class="date-label">预计归还日</text>
              <text class="date-value">2027.01.25</text>
            </view>
          </view>
        </view>
        <view class="date-tip">
          <image class="tip-icon" src="/static/order/icon-warning.png" mode="aspectFit" />
          <text class="tip-text">快递运输期间不算租期，实际起租日为快递签收后的第二天</text>
        </view>
      </view>

      <view class="section amount-section">
        <view class="section-title">订单金额</view>
        <view class="kv-row"><text class="k">首期实付金额</text><text class="v">￥ 666.66</text></view>
        <view class="kv-row"><text class="k">尾期租金</text><text class="v">￥ 339.43*1期</text></view>
        <view class="kv-row"><text class="k">剩余租金</text><text class="v">￥ 339.43*10期</text></view>
        <view class="kv-row"><text class="k">总租金</text><text class="v">￥ 4024.15 ></text></view>
        <view class="kv-row"><text class="k">押金</text><text class="v">￥ 1200.00</text></view>
      </view>

      <view class="section info-section">
        <view class="section-title">订单信息</view>
        <view class="kv-row"><text class="k">订单编号</text><text class="v">777788889999</text></view>
        <view class="kv-row"><text class="k">下单时间</text><text class="v">2026-1-15 16:23:24</text></view>
        <view class="kv-row"><text class="k">订单状态</text><text class="v">{{ orderStatusText }}</text></view>
      </view>

      <view v-if="scene === 'deposit'" class="section consult-section">
        <view class="section-title">协商结果</view>
        <view class="kv-row"><text class="k">退还押金金额</text><text class="v">￥ 720</text></view>
        <view class="kv-row"><text class="k">原因</text><text class="v">归还时手机有磨损，扣除40%押金</text></view>
        <view class="image-grid">
          <image v-for="idx in 8" :key="idx" class="proof-image" src="/static/chat/Product Image.png" mode="aspectFill" />
        </view>
      </view>

      <view v-if="scene !== 'deposit'" class="section customer-section">
        <view class="section-title">客户信息</view>
        <view class="kv-row"><text class="k">姓名</text><text class="v">马云</text></view>
        <view class="kv-row"><text class="k">身份证号</text><text class="v">511502202601270033</text></view>
        <view class="kv-row"><text class="k">电话</text><text class="v">14725883699</text></view>
        <view class="kv-row"><text class="k">地址</text><text class="v">上海市浦东新区花园石桥路28弄（陆家嘴 地铁站9B口步行160米）1栋1单元1号</text></view>
      </view>

      <view class="bottom-fill"></view>
    </scroll-view>

    <view class="page-actions" :class="{ dual: showDualButtons }">
      <view v-if="showDualButtons" class="action-btn ghost" @click="onSecondaryAction">{{ secondaryActionText }}</view>
      <view class="action-btn primary" @click="onPrimaryAction">{{ primaryActionText }}</view>
    </view>

    <view v-if="showConsultForm" class="mask" @click="showConsultForm = false">
      <view class="consult-modal" @click.stop>
        <view class="consult-head">
          <text class="consult-title">请填写押金协商结果</text>
          <image class="close-icon" src="/static/merchant/common/close-circle.png" mode="aspectFit" @click="showConsultForm = false" />
        </view>

        <view class="consult-label">退还押金金额</view>
        <input v-model="refundAmount" class="consult-input" type="digit" placeholder="请填写退还押金金额" />

        <view class="consult-label">扣除原因</view>
        <textarea v-model="refundReason" class="consult-textarea" placeholder="请填写扣除原因" maxlength="200" />

        <view class="consult-label">上传图片</view>
        <view class="upload-box">
          <image class="upload-icon" src="/static/icons/icon-camera.png" mode="aspectFit" />
          <text class="upload-text">上传照片\n(最多9张)</text>
        </view>

        <view class="submit-btn" @click="submitConsult">提交</view>
      </view>
    </view>

    <view v-if="showRefundConfirm" class="mask" @click="showRefundConfirm = false">
      <view class="refund-modal" @click.stop>
        <text class="refund-title">退还押金</text>
        <text class="refund-amount">￥ 720</text>
        <view class="refund-actions">
          <view class="refund-btn cancel" @click="showRefundConfirm = false">取消</view>
          <view class="refund-btn confirm" @click="confirmRefund">原路退回</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'

const scene = ref('completed')
const showConsultForm = ref(false)
const showRefundConfirm = ref(false)
const refundAmount = ref('')
const refundReason = ref('')

onLoad((query) => {
  scene.value = query?.scene || 'completed'
  if (query?.openRefund === '1') {
    showConsultForm.value = true
  }
})

const pageTitle = computed(() => (scene.value === 'completed' ? '已完成' : '查看详情'))
const showRentalDate = computed(() => scene.value !== 'deposit')

const orderStatusText = computed(() => {
  if (scene.value === 'deposit') return '已归还'
  if (scene.value === 'expiring') return '临期中'
  if (scene.value === 'abnormal') return '已逾期'
  return '已完成'
})

const showDualButtons = computed(() => scene.value === 'deposit' || scene.value === 'completed')

const primaryActionText = computed(() => {
  if (scene.value === 'deposit') return '退还押金'
  return '联系客服'
})

const secondaryActionText = computed(() => {
  if (scene.value === 'deposit') return '联系客服'
  return '申请第三方介入'
})

const onPrimaryAction = () => {
  if (scene.value === 'deposit') {
    showRefundConfirm.value = true
    return
  }

  uni.navigateTo({
    url: '/pages-sub/user/chat/index?shopName=用户名'
  })
}

const onSecondaryAction = () => {
  if (scene.value === 'deposit') {
    uni.navigateTo({
      url: '/pages-sub/user/chat/index?shopName=用户名'
    })
    return
  }

  uni.showToast({
    title: '已提交申请',
    icon: 'none'
  })
}

const submitConsult = () => {
  showConsultForm.value = false
  showRefundConfirm.value = true
}

const confirmRefund = () => {
  showRefundConfirm.value = false
  uni.navigateTo({
    url: '/pages-sub/trade/order/deposit-success'
  })
}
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
  line-height: 1.2;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-price {
  margin-left: 10rpx;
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
  margin-top: 10rpx;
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

.rental-date-section {
  padding: 0;
  overflow: hidden;
}

.date-row {
  padding: 18rpx 22rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.date-item {
  display: flex;
  align-items: center;
}

.date-icon {
  width: 34rpx;
  height: 34rpx;
  margin-right: 8rpx;
}

.date-arrow {
  width: 30rpx;
  height: 30rpx;
  margin: 0 12rpx;
}

.date-label {
  display: block;
  font-size: 22rpx;
  color: #4a4a4a;
}

.date-value {
  display: block;
  margin-top: 2rpx;
  font-size: 20rpx;
  color: #8f8f8f;
}

.date-tip {
  min-height: 60rpx;
  background: #e8f1fb;
  display: flex;
  align-items: center;
  padding: 8rpx 16rpx;
}

.tip-icon {
  width: 20rpx;
  height: 20rpx;
  margin-right: 8rpx;
}

.tip-text {
  font-size: 20rpx;
  color: #1F82EC;
  line-height: 1.4;
}

.kv-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.k {
  width: 184rpx;
  font-size: 22rpx;
  color: #9a9a9a;
  line-height: 1.35;
}

.v {
  flex: 1;
  text-align: right;
  font-size: 22rpx;
  color: #4a4a4a;
  line-height: 1.35;
  word-break: break-all;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8rpx;
  margin-top: 10rpx;
}

.proof-image {
  width: 100%;
  height: 80rpx;
  border-radius: 8rpx;
  background: #eaeaea;
}

.page-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14rpx;
  padding: 14rpx 22rpx 22rpx;
  background: #f3f3f3;
}

.page-actions.dual .action-btn {
  flex: 1;
}

.action-btn {
  height: 76rpx;
  border-radius: 12rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 18rpx;
  font-size: 28rpx;
}

.action-btn.primary {
  background: #1F82EC;
  color: #fff;
  min-width: 320rpx;
}

.action-btn.ghost {
  border: 1rpx solid #1F82EC;
  color: #1F82EC;
  background: #f7fbff;
}

.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.consult-modal {
  width: 620rpx;
  border-radius: 24rpx;
  background: #fff;
  padding: 24rpx;
}

.consult-head {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.consult-title {
  font-size: 30rpx;
  color: #333;
  font-weight: 600;
}

.close-icon {
  width: 34rpx;
  height: 34rpx;
  position: absolute;
  right: 0;
}

.consult-label {
  margin-top: 16rpx;
  font-size: 24rpx;
  color: #333;
}

.consult-input,
.consult-textarea {
  margin-top: 8rpx;
  width: 100%;
  border-radius: 12rpx;
  background: #f7f7f7;
  padding: 16rpx;
  box-sizing: border-box;
  font-size: 22rpx;
}

.consult-textarea {
  height: 180rpx;
}

.upload-box {
  margin-top: 12rpx;
  width: 108rpx;
  height: 108rpx;
  border: 1rpx dashed #d8d8d8;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.upload-icon {
  width: 30rpx;
  height: 30rpx;
}

.upload-text {
  margin-top: 4rpx;
  text-align: center;
  font-size: 22rpx;
  color: #9b9b9b;
  line-height: 1.15;
}

.submit-btn {
  margin: 22rpx auto 0;
  width: 340rpx;
  height: 74rpx;
  border-radius: 38rpx;
  background: #1F82EC;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
}

.refund-modal {
  width: 600rpx;
  border-radius: 30rpx;
  background: #fff;
  padding: 30rpx 26rpx;
}

.refund-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  color: #333;
  font-weight: 600;
}

.refund-amount {
  margin-top: 20rpx;
  display: block;
  text-align: center;
  font-size: 50rpx;
  color: #333;
  font-weight: 600;
}

.refund-actions {
  margin-top: 22rpx;
  display: flex;
  gap: 16rpx;
}

.refund-btn {
  flex: 1;
  height: 76rpx;
  border-radius: 38rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}

.refund-btn.cancel {
  background: #efefef;
  color: #444;
}

.refund-btn.confirm {
  background: #1F82EC;
  color: #fff;
}

.bottom-fill {
  height: 130rpx;
}
</style>
