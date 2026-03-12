<template>
  <view class="recharge-page r-page">
    <!-- 透明叠加导航栏（随滚动从透明过渡到实色） -->
    <OverlayNavBar
      title="充值"
      :withSpacer="true"
      :scrollTop="scrollTop"
      threshold="50"
      mode="fade"
      :fadeRange="20"
      solidColor="#F7ECE7"
    />
    
    <!-- 余额卡片区域 -->
    <view class="balance-card">
      <image class="balance-bg" src="/static/wallet/decor.png" mode="aspectFill" />
      <view class="balance-content">
        <view class="balance-label">账户余额(元)</view>
        <view class="balance-amount-row r-flex-between">
          <view class="balance-amount">{{ formatBalance }}</view>
          <view class="balance-withdraw-btn" @click="handleWithdraw">提现</view>
        </view>
        <view class="balance-tabs r-flex">
          <view class="balance-tab" @click="handleRechargeRecord">
            <text>充值记录</text>
          </view>
          <view class="balance-tab-divider"></view>
          <view class="balance-tab" @click="handleBalanceDetail">
            <text>余额明细</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 充值金额选择 -->
    <view class="recharge-section-wrapper">
      <view class="recharge-section">
        <view class="recharge-section-header r-flex">
          <view class="recharge-section-indicator"></view>
          <text class="recharge-section-title">充值</text>
        </view>
         <view class="recharge-amount-grid">
           <view
             v-for="(amount, index) in amountOptions"
             :key="index"
             class="recharge-amount-item"
             :class="{ 
               'recharge-amount-item-active': selectedAmount === amount.value,
               'recharge-amount-item-custom': amount.value === 'custom' && selectedAmount !== 'custom',
               'recharge-amount-item-custom-editing': amount.value === 'custom' && selectedAmount === 'custom'
             }"
             @click="handleSelectAmount(amount.value)"
           >
             <text 
               v-if="amount.value !== 'custom'"
               class="recharge-amount-text"
             >{{ amount.label }}</text>
             <view v-else class="recharge-amount-custom-wrapper">
               <text v-if="!isCustomEditing" class="recharge-amount-text recharge-amount-text-custom">{{ customAmount ? '¥' + customAmount : amount.label }}</text>
               <input
                 v-else
                 class="recharge-amount-custom-input"
                 type="digit"
                 v-model="customAmount"
                 @input="handleCustomInput"
                 @blur="handleCustomInputBlur"
                 @focus="isCustomEditing = true"
                 placeholder="请输入"
                 maxlength="10"
                 :focus="isCustomEditing"
               />
             </view>
             <image
               v-if="selectedAmount === amount.value && amount.value !== 'custom'"
               class="recharge-amount-check"
               src="/static/wallet/check.png"
               mode="aspectFit"
             />
           </view>
         </view>
         
         <!-- 立即充值按钮 -->
         <view class="recharge-submit-btn-wrapper">
           <button class="recharge-submit-btn" @click="handleRecharge">立即充值</button>
         </view>
       </view>
     </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onPageScroll } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useAuthStore } from '@/store/auth'
import { navigateTo } from '@/utils/router'

const authStore = useAuthStore()

// 页面滚动位置（用于控制导航栏透明度）
const scrollTop = ref(0)

onPageScroll((e) => {
  scrollTop.value = e?.scrollTop || 0
})

const selectedAmount = ref(50)
const customAmount = ref('')
const isCustomEditing = ref(false)

// 格式化余额
const formatBalance = computed(() => {
  const balance = authStore.userInfo?.balance || 0
  if (!balance && balance !== 0) return '0.00'
  const num = Number(balance)
  if (isNaN(num)) return '0.00'
  return num.toFixed(2)
})

const amountOptions = [
  { label: '¥50', value: 50 },
  { label: '¥100', value: 100 },
  { label: '¥200', value: 200 },
  { label: '¥500', value: 500 },
  { label: '¥1000', value: 1000 },
  { label: '自定义', value: 'custom' }
]

const handleSelectAmount = (value) => {
  if (value === 'custom') {
    selectedAmount.value = 'custom'
    isCustomEditing.value = true
  } else {
    selectedAmount.value = value
    isCustomEditing.value = false
    customAmount.value = ''
  }
}

const handleCustomInput = (e) => {
  const value = e.detail.value.replace(/[^\d.]/g, '')
  // 限制最多输入10位数字（含小数点）
  if (value.length <= 10) {
    customAmount.value = value
  }
}

const handleCustomInputBlur = () => {
  isCustomEditing.value = false
}

const handleWithdraw = () => {
  navigateTo('/pages-sub/trade/withdraw/index')
}

const handleRechargeRecord = () => {
  navigateTo('/pages-sub/trade/recharge/records?tab=record')
}

const handleBalanceDetail = () => {
  navigateTo('/pages-sub/trade/recharge/records?tab=detail')
}

const handleRecharge = async () => {
  // 计算充值金额
  let amount = 0
  if (selectedAmount.value === 'custom') {
    if (!customAmount.value || parseFloat(customAmount.value) <= 0) {
      uni.showToast({
        title: '请输入有效金额',
        icon: 'none'
      })
      return
    }
    amount = parseFloat(customAmount.value)
  } else {
    amount = selectedAmount.value
  }
  
  // 确保用户信息存在，初始化余额
  if (!authStore.userInfo) {
    authStore.setUserInfo({ balance: 0 })
  }
  
  // 更新余额
  authStore.updateBalance(amount)
  
  // 显示成功提示
  uni.showToast({
    title: `充值成功 ¥${amount}`,
    icon: 'success',
    duration: 2000
  })
  
  // 充值成功后重置选择
  setTimeout(() => {
    selectedAmount.value = 50
    customAmount.value = ''
    isCustomEditing.value = false
  }, 2000)
}
</script>

<style lang="scss" scoped>
.recharge-page {
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(180deg, #F7ECE7 0%, #FEE0DF 100%);
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
}

.balance-card {
  position: relative;
  margin: 32rpx 32rpx 0;
  border-radius: 24rpx;
  overflow: hidden;
  min-height: 380rpx;
  z-index: 1;
}

.balance-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  z-index: 0;
}

.balance-content {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 40rpx 32rpx 0;
  display: flex;
  flex-direction: column;
  z-index: 1;
  min-height: 100%;
}

.balance-label {
  font-size: 32rpx;
  color: #5D370D;
  margin-bottom: 24rpx;
}

.balance-amount-row {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: auto;
}

.balance-amount {
  font-size: 72rpx;
  font-weight: 700;
  color: #5D370D;
  flex-shrink: 0;
}

.balance-withdraw-btn {
  padding: 12rpx 32rpx;
  background-color: transparent;
  border: 1rpx solid #5D370D;
  border-radius: 40rpx;
  color: #5D370D;
  font-size: 24rpx;
  font-weight: 500;
  flex-shrink: 0;
}

.balance-tabs {
  display: flex;
  align-items: center;
  width: 100%;
  border-top: 2rpx solid rgba(255, 255, 255, 0.9);
  padding-top: 16rpx;
  padding-bottom: 24rpx;
  margin-top: auto;
  position: relative;
  z-index: 2;
}

.balance-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8rpx 0;
  text {
    font-size: 30rpx;
    color: #8F5210;
  }
}

.balance-tab-divider {
  width: 2rpx;
  height: 44rpx;
  background-color: rgba(255, 255, 255, 0.6);
  flex-shrink: 0;
  align-self: center;
}

.recharge-section-wrapper {
  position: relative;
  z-index: 3;
  margin-top: -12rpx;
  background-color: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 32rpx 32rpx;
  padding-top: calc(10rpx + 10rpx + 10rpx + 1rpx + 2rpx);
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
  min-height: calc(100vh - 450rpx);
}

/* 小屏适配（≤375px，即≤750rpx） */
@media screen and (max-width: 750rpx) {
  .recharge-section-wrapper {
    margin-top: calc(-20rpx - 0.5vw);
  }
}

/* 中屏适配（376px-414px，即752rpx-828rpx） */
@media screen and (min-width: 752rpx) and (max-width: 828rpx) {
  .recharge-section-wrapper {
    margin-top: calc(-24rpx - 0.8vw);
  }
}

/* 大屏适配（≥415px，即≥830rpx） */
@media screen and (min-width: 830rpx) {
  .recharge-section-wrapper {
    margin-top: calc(-28rpx - 1vw);
  }
}

.recharge-section {
  margin: 0;
}

.recharge-section-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.recharge-section-indicator {
  width: 6rpx;
  height: 32rpx;
  background-color: #1F82EC;
  border-radius: 3rpx;
}

.recharge-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.recharge-amount-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24rpx;
}

.recharge-amount-item {
  position: relative;
  aspect-ratio: 1.4;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border: 4rpx solid #e5e5e5;
  border-radius: 16rpx;
  padding: 24rpx;
  box-sizing: border-box;
  overflow: visible;
}

.recharge-amount-item-active {
  border-color: #ee0a24;
  background-color: #fff5f5;
}

.recharge-amount-item-custom .recharge-amount-text-custom {
  color: #999999;
}

.recharge-amount-item-custom-editing {
  border-color: #ee0a24 !important;
  background-color: #fff5f5 !important;
}

.recharge-amount-text {
  font-size: 36rpx;
  color: #333333;
  font-weight: 500;
}

.recharge-amount-item-active .recharge-amount-text {
  color: #ee0a24;
}

.recharge-amount-custom-wrapper {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.recharge-amount-custom-input {
  width: 100%;
  text-align: center;
  font-size: 36rpx;
  color: #ee0a24;
  font-weight: 500;
  border: none;
  background: transparent;
  outline: none;
}

.recharge-amount-check {
  position: absolute;
  right: -4rpx;
  bottom: -4rpx;
  width: 32rpx;
  height: 32rpx;
  z-index: 1;
}

.custom-amount-input-wrapper {
  margin-top: 32rpx;
  padding: 32rpx;
  background-color: #f5f5f5;
  border-radius: 16rpx;
}

.custom-amount-input-label {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 24rpx;
}

.custom-amount-input-box {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border: 2rpx solid #e5e5e5;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.custom-amount-symbol {
  font-size: 32rpx;
  color: #333333;
  font-weight: 600;
  margin-right: 16rpx;
}

.custom-amount-input {
  flex: 1;
  font-size: 32rpx;
  color: #333333;
  font-weight: 500;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.custom-amount-actions {
  display: flex;
  gap: 24rpx;
}

.custom-amount-btn {
  flex: 1;
  padding: 24rpx 0;
  border-radius: 12rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: 500;
}

.custom-amount-btn-cancel {
  background-color: #f0f0f0;
  color: #666666;
}

.custom-amount-btn-confirm {
  background-color: #1F82EC;
  color: #ffffff;
}

.recharge-submit-btn-wrapper {
  margin-top: 48rpx;
  padding-bottom: 32rpx;
}

.recharge-submit-btn {
  width: 100%;
  height: 96rpx;
  background-color: #1F82EC;
  border-radius: 48rpx;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  line-height: 1;
}
</style>
