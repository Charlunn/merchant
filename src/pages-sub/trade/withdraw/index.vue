<template>
  <view class="withdraw-page">
    <OverlayNavBar title="提现" :withSpacer="true" />

    <view class="withdraw-content">
      <view class="withdraw-section">
        <view class="withdraw-destination" @click="openWithdrawMethodModal">
          <text class="destination-label">提现至</text>
          <view class="destination-right">
            <view class="destination-info">
              <image class="bank-icon" :src="selectedMethod.iconSrc || selectedBank.iconSrc" mode="aspectFit" />
              <text class="bank-name">{{ displayMethodName }}</text>
            </view>
            <text class="destination-arrow">›</text>
          </view>
        </view>
      </view>

      <view class="withdraw-section">
        <view class="withdraw-amount-section">
          <view class="amount-header">
            <text class="amount-label">提现金额</text>
            <text class="withdraw-all-btn" @click.stop="handleWithdrawAll">全部提现</text>
          </view>
          <view class="amount-input-wrapper">
            <text class="amount-symbol">¥</text>
            <input class="amount-input" type="digit" v-model="withdrawAmount" @input="handleAmountInput" placeholder="0.00" maxlength="10" />
            <view v-if="withdrawAmount" class="amount-clear" @click.stop="clearAmount">×</view>
          </view>
          <text class="available-balance">可提现余额 ¥{{ availableAmount.toFixed(2) }}</text>
        </view>
      </view>
    </view>

    <button class="withdraw-submit-btn" @click="handleWithdraw">立即提现</button>

    <view v-if="showWithdrawMethodModal" class="modal-overlay" @click="closeWithdrawMethodModal">
      <view class="modal-content" @click.stop>
        <view class="modal-title"><text>请选择提现方式</text></view>
        <view class="method-list">
          <view
            v-for="bank in banks"
            :key="bank.id"
            class="method-item"
            :class="{ 'method-item-selected': selectedMethod.type === 'bank' && selectedMethod.id === bank.id }"
            @click="selectMethod({ type: 'bank', ...bank })"
          >
            <image class="method-icon" :src="bank.iconSrc" mode="aspectFit" />
            <text class="method-name">{{ bank.bankName }}({{ bank.last4 }})</text>
            <image v-if="selectedMethod.type === 'bank' && selectedMethod.id === bank.id" class="method-check" src="/static/icons/check.png" mode="aspectFit" />
          </view>

          <view class="method-item" :class="{ 'method-item-selected': selectedMethod.type === 'wechat' }" @click="selectMethod({ type: 'wechat', name: '微信余额', iconSrc: '/static/wallet/wechat.png' })">
            <image class="method-icon" src="/static/wallet/wechat.png" mode="aspectFit" />
            <text class="method-name">微信余额</text>
            <image v-if="selectedMethod.type === 'wechat'" class="method-check" src="/static/icons/check.png" mode="aspectFit" />
          </view>

          <view class="method-item" :class="{ 'method-item-selected': selectedMethod.type === 'alipay' }" @click="selectMethod({ type: 'alipay', name: '支付宝余额', iconSrc: '/static/wallet/icon-withdraw.png' })">
            <image class="method-icon" src="/static/wallet/icon-withdraw.png" mode="aspectFit" />
            <text class="method-name">支付宝余额</text>
            <image v-if="selectedMethod.type === 'alipay'" class="method-check" src="/static/icons/check.png" mode="aspectFit" />
          </view>

          <view class="method-item method-item-add" @click="handleAddBank">
            <image class="method-icon method-icon-bank-card" src="/static/wallet/icon-bank-card.png" mode="aspectFit" />
            <text class="method-name">添加银行卡提现</text>
            <text class="method-arrow">›</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useAuthStore } from '@/store/auth'
import { banks } from '@/mock/banks.js'

const authStore = useAuthStore()
const availableAmount = computed(() => {
  const balance = Number(authStore.userInfo?.balance || 0)
  return Number.isFinite(balance) ? balance : 0
})

const withdrawAmount = ref('')
const selectedBank = ref(banks.find((bank) => bank.id === 'boc') || banks[0])
const showWithdrawMethodModal = ref(false)

const selectedMethod = ref({
  type: 'bank',
  id: selectedBank.value?.id || 'boc',
  bankName: selectedBank.value?.bankName || '中国银行',
  last4: selectedBank.value?.last4 || '8888',
  iconSrc: selectedBank.value?.iconSrc || '/static/wallet/bank-china.png'
})

const displayMethodName = computed(() => {
  if (selectedMethod.value.type === 'wechat') return '微信余额'
  if (selectedMethod.value.type === 'alipay') return '支付宝余额'
  return `${selectedMethod.value.bankName || selectedBank.value.bankName}(${selectedMethod.value.last4 || selectedBank.value.last4})`
})

const openWithdrawMethodModal = () => { showWithdrawMethodModal.value = true }
const closeWithdrawMethodModal = () => { showWithdrawMethodModal.value = false }

const selectMethod = (method) => {
  selectedMethod.value = method
  if (method.type === 'bank') selectedBank.value = banks.find((bank) => bank.id === method.id) || banks[0]
  closeWithdrawMethodModal()
}

const handleAmountInput = (e) => {
  let value = e.detail.value.replace(/[^\d.]/g, '')
  const parts = value.split('.')
  if (parts.length > 2) value = `${parts[0]}.${parts.slice(1).join('')}`
  if (parts[1] && parts[1].length > 2) value = `${parts[0]}.${parts[1].slice(0, 2)}`

  const inputAmount = Number(value) || 0
  if (inputAmount > availableAmount.value) {
    uni.showToast({ title: '提现金额不能超过可提现余额', icon: 'none' })
    withdrawAmount.value = availableAmount.value.toFixed(2)
    return
  }
  withdrawAmount.value = value
}

const clearAmount = () => { withdrawAmount.value = '' }
const handleWithdrawAll = () => { withdrawAmount.value = availableAmount.value.toFixed(2) }

const getMethodName = () => {
  if (selectedMethod.value.type === 'wechat') return '微信余额'
  if (selectedMethod.value.type === 'alipay') return '支付宝余额'
  return selectedMethod.value.bankName || selectedBank.value.bankName
}

const executeWithdraw = () => {
  const amount = Number(withdrawAmount.value)
  authStore.updateBalance(-amount)

  // 仅做余额变更演示，记录/明细需后端接口支持
  uni.showToast({ title: `提现申请已提交至${getMethodName()}`, icon: 'none', duration: 2000 })
  setTimeout(() => uni.navigateBack(), 2000)
}

const handleWithdraw = () => {
  const amount = Number(withdrawAmount.value)
  if (availableAmount.value <= 0) return uni.showToast({ title: '余额不足', icon: 'none' })
  if (!withdrawAmount.value || amount <= 0) return uni.showToast({ title: '请输入提现金额', icon: 'none' })
  if (amount > availableAmount.value) return uni.showToast({ title: '提现金额不能超过可提现余额', icon: 'none' })

  uni.showModal({
    title: '确认提现',
    content: `是否提现¥${amount.toFixed(2)}至${displayMethodName.value}？`,
    confirmText: '确认提现',
    cancelText: '取消',
    success: (res) => { if (res.confirm) executeWithdraw() }
  })
}

const handleAddBank = () => {
  closeWithdrawMethodModal()
  uni.navigateTo({ url: '/pages-sub/user/bank/index?from=withdraw' })
}

onMounted(() => {
  if (!authStore.userInfo) authStore.setUserInfo({ balance: 0 })
})
</script>

<style lang="scss" scoped>
.withdraw-page { min-height: 100vh; background-color: #f5f5f5; padding-bottom: calc(32rpx + env(safe-area-inset-bottom)); }
.withdraw-content { background-color: #ffffff; border-radius: 24rpx 24rpx 0 0; margin-top: 24rpx; overflow: hidden; }
.withdraw-section { padding: 0 32rpx; border-bottom: 1rpx solid #f3f4f6; }
.withdraw-section:last-child { border-bottom: none; }
.withdraw-destination { display: flex; align-items: center; justify-content: space-between; padding: 32rpx 0; cursor: pointer; }
.destination-label { font-size: 28rpx; color: #666666; }
.destination-right { display: flex; align-items: center; gap: 16rpx; }
.destination-info { display: flex; align-items: center; gap: 16rpx; }
.bank-icon { width: 64rpx; height: 64rpx; border-radius: 50%; background-color: #f5f5f5; }
.bank-name { font-size: 32rpx; color: #333333; font-weight: 500; }
.destination-arrow { font-size: 40rpx; color: #c8c9cc; }
.withdraw-amount-section { padding: 32rpx 0; display: flex; flex-direction: column; gap: 16rpx; }
.amount-header { display: flex; align-items: center; justify-content: space-between; }
.amount-label { font-size: 28rpx; color: #666666; }
.withdraw-all-btn { font-size: 28rpx; color: #ff6b35; }
.amount-input-wrapper { display: flex; align-items: center; margin: 8rpx 0; min-height: 80rpx; }
.amount-symbol { font-size: 56rpx; color: #333333; font-weight: 600; margin-right: 8rpx; }
.amount-input { flex: 1; font-size: 56rpx; color: #333333; font-weight: 600; border: none; background: transparent; }
.amount-input::placeholder { color: #999999; }
.amount-clear { width: 48rpx; height: 48rpx; border-radius: 50%; background-color: #e5e5e5; color: #999999; font-size: 32rpx; display: flex; align-items: center; justify-content: center; margin-left: 16rpx; }
.available-balance { font-size: 24rpx; color: #999999; margin-top: 8rpx; }
.withdraw-submit-btn { width: calc(100% - 64rpx); height: 96rpx; margin: 48rpx 32rpx 32rpx; background: linear-gradient(135deg, #ff6b35 0%, #ff8c5a 100%); border-radius: 48rpx; color: #fff; font-size: 32rpx; font-weight: 600; border: none; }
.modal-overlay { position: fixed; inset: 0; background-color: rgba(0, 0, 0, 0.5); display: flex; align-items: flex-end; justify-content: center; z-index: 1000; }
.modal-content { width: 100%; background-color: #fff; border-radius: 24rpx 24rpx 0 0; padding-bottom: calc(32rpx + env(safe-area-inset-bottom)); max-height: 80vh; overflow-y: auto; }
.modal-title { padding: 32rpx; text-align: center; font-size: 32rpx; font-weight: 600; color: #333; border-bottom: 1rpx solid #f0f0f0; }
.method-item { display: flex; align-items: center; padding: 32rpx; border-bottom: 1rpx solid #f0f0f0; }
.method-item-selected { background-color: #fafafa; }
.method-icon { width: 64rpx; height: 64rpx; border-radius: 50%; margin-right: 24rpx; background-color: #f5f5f5; }
.method-icon-bank-card { background-color: transparent; width: 56rpx; height: 56rpx; border-radius: 0; }
.method-name { flex: 1; font-size: 30rpx; color: #333; }
.method-check { width: 32rpx; height: 32rpx; margin-left: 16rpx; }
.method-arrow { font-size: 40rpx; color: #c8c9cc; margin-left: 16rpx; }
</style>
