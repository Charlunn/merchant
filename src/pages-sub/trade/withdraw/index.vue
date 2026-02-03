<template>
  <view class="withdraw-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="提现" :withSpacer="true" />
    
    <!-- 提现内容区域 -->
    <view class="withdraw-content">
      <!-- 提现至 -->
      <view class="withdraw-section">
        <view class="withdraw-destination" @click="handleSelectBank">
          <text class="destination-label">提现至</text>
          <view class="destination-right">
          <view class="destination-info">
            <image 
              class="bank-icon" 
              :src="selectedMethod.type === 'wechat' ? '/static/wallet/wechat.png' : (selectedMethod.iconSrc || selectedBank.iconSrc)" 
              mode="aspectFit"
            />
            <text class="bank-name">
              {{ selectedMethod.type === 'wechat' ? '微信余额' : (selectedMethod.bankName || selectedBank.bankName) + '(' + (selectedMethod.last4 || selectedBank.last4) + ')' }}
            </text>
          </view>
            <text class="destination-arrow">›</text>
          </view>
        </view>
      </view>
      
      <!-- 提现金额 -->
      <view class="withdraw-section">
        <view class="withdraw-amount-section">
          <view class="amount-header">
            <text class="amount-label">提现金额</text>
            <text class="withdraw-all-btn" @click.stop="handleWithdrawAll">全部提现</text>
          </view>
          <view class="amount-input-wrapper">
            <text class="amount-symbol">¥</text>
            <input
              class="amount-input"
              type="digit"
              v-model="withdrawAmount"
              @input="handleAmountInput"
              placeholder="0.00"
              maxlength="10"
            />
            <view v-if="withdrawAmount" class="amount-clear" @click.stop="clearAmount">×</view>
          </view>
          <text class="available-balance">可提现余额 ¥{{ availableAmount.toFixed(2) }}</text>
        </view>
      </view>
    </view>
    
    <!-- 立即提现按钮 -->
    <button class="withdraw-submit-btn" @click="handleWithdraw">立即提现</button>
    
    <!-- 选择提现方式弹窗 -->
    <view v-if="showWithdrawMethodModal" class="modal-overlay" @click="closeWithdrawMethodModal">
      <view class="modal-content" @click.stop>
        <view class="modal-title">
          <text>请选择提现方式</text>
        </view>
        <view class="method-list">
          <!-- 银行卡列表 -->
          <view
            v-for="bank in banks"
            :key="bank.id"
            class="method-item"
            :class="{ 'method-item-selected': selectedMethod.type === 'bank' && selectedMethod.id === bank.id }"
            @click="selectMethod({ type: 'bank', ...bank })"
          >
            <image class="method-icon" :src="bank.iconSrc" mode="aspectFit" />
            <text class="method-name">{{ bank.bankName }}({{ bank.last4 }})</text>
            <image
              v-if="selectedMethod.type === 'bank' && selectedMethod.id === bank.id"
              class="method-check"
              src="/static/icons/check.png"
              mode="aspectFit"
            />
          </view>
          
          <!-- 微信余额 -->
          <view
            class="method-item"
            :class="{ 'method-item-selected': selectedMethod.type === 'wechat' }"
            @click="selectMethod({ type: 'wechat', name: '微信余额', iconSrc: '/static/wallet/wechat.png' })"
          >
            <image class="method-icon" src="/static/wallet/wechat.png" mode="aspectFit" />
            <text class="method-name">微信余额</text>
            <image
              v-if="selectedMethod.type === 'wechat'"
              class="method-check"
              src="/static/icons/check.png"
              mode="aspectFit"
            />
          </view>
          
          <!-- 添加银行卡 -->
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

// 可提现余额（mock）
const availableAmount = ref(1000.00)

// 提现金额
const withdrawAmount = ref('')

// 当前选中的银行（默认中国银行）
const selectedBank = ref(banks.find(bank => bank.id === 'boc') || banks[0])

// 提现方式弹窗
const showWithdrawMethodModal = ref(false)

// 选中的提现方式
const selectedMethod = ref({
  type: 'bank', // 'bank' 或 'wechat'
  id: 'boc',
  bankName: '中国银行',
  last4: '8888',
  iconSrc: '/static/wallet/bank-china.png'
})

// 选择银行
const handleSelectBank = () => {
  uni.navigateTo({
    url: '/pages-sub/user/bank/index?from=withdraw&selected=' + selectedBank.value.id,
    success: (res) => {
      // 监听银行卡选择事件
      res.eventChannel.on('selectBank', (bank) => {
        selectedBank.value = bank
      })
    }
  })
}

// 金额输入处理
const handleAmountInput = (e) => {
  let value = e.detail.value.replace(/[^\d.]/g, '')
  
  // 限制最多两位小数
  const parts = value.split('.')
  if (parts.length > 2) {
    value = parts[0] + '.' + parts.slice(1).join('')
  }
  if (parts[1] && parts[1].length > 2) {
    value = parts[0] + '.' + parts[1].substring(0, 2)
  }
  
  const inputAmount = parseFloat(value) || 0
  
  // 限制不超过可提现余额
  if (inputAmount > availableAmount.value) {
    uni.showToast({
      title: '提现金额不能超过可提现余额',
      icon: 'none'
    })
    withdrawAmount.value = availableAmount.value.toFixed(2)
    return
  }
  
  withdrawAmount.value = value
}

// 清除金额
const clearAmount = () => {
  withdrawAmount.value = ''
}

// 全部提现
const handleWithdrawAll = () => {
  withdrawAmount.value = availableAmount.value.toFixed(2)
}

// 选择提现方式
const selectMethod = (method) => {
  selectedMethod.value = method
  if (method.type === 'bank') {
    selectedBank.value = banks.find(bank => bank.id === method.id) || banks[0]
  }
  closeWithdrawMethodModal()
  // 更新提现至显示
  updateWithdrawDestination()
  // 执行提现操作
  executeWithdraw()
}

// 更新提现至显示
const updateWithdrawDestination = () => {
  if (selectedMethod.value.type === 'bank') {
    selectedBank.value = banks.find(bank => bank.id === selectedMethod.value.id) || banks[0]
  }
}

// 添加银行卡
const handleAddBank = () => {
  closeWithdrawMethodModal()
  uni.navigateTo({
    url: '/pages-sub/user/bank/index?from=withdraw'
  })
}

// 关闭提现方式弹窗
const closeWithdrawMethodModal = () => {
  showWithdrawMethodModal.value = false
}

// 执行提现操作
const executeWithdraw = () => {
  const amount = parseFloat(withdrawAmount.value)
  
  // 更新余额（减少提现金额）
  authStore.updateBalance(-amount)
  
  // 显示成功提示
  const methodName = selectedMethod.value.type === 'wechat' ? '微信余额' : (selectedMethod.value.bankName || selectedBank.value.bankName)
  uni.showToast({
    title: `提现申请已提交至${methodName}`,
    icon: 'none',
    duration: 2000
  })
  
  // 延迟返回
  setTimeout(() => {
    uni.navigateBack()
  }, 2000)
}

// 提现提交
const handleWithdraw = () => {
  const amount = parseFloat(withdrawAmount.value)
  
  // 校验余额
  if (availableAmount.value <= 0) {
    uni.showToast({
      title: '余额不足',
      icon: 'none'
    })
    return
  }
  
  // 校验
  if (!withdrawAmount.value || amount <= 0) {
    uni.showToast({
      title: '请输入提现金额',
      icon: 'none'
    })
    return
  }
  
  if (amount > availableAmount.value) {
    uni.showToast({
      title: '提现金额不能超过可提现余额',
      icon: 'none'
    })
    return
  }
  
  // 先显示选择提现方式弹窗
  showWithdrawMethodModal.value = true
}

onMounted(() => {
  // 确保用户信息存在
  if (!authStore.userInfo) {
    authStore.setUserInfo({ balance: 0 })
  }
  
  // 初始化选中的提现方式
  if (selectedBank.value) {
    selectedMethod.value = {
      type: 'bank',
      id: selectedBank.value.id,
      bankName: selectedBank.value.bankName,
      last4: selectedBank.value.last4,
      iconSrc: selectedBank.value.iconSrc
    }
  }
})
</script>

<style lang="scss" scoped>
.withdraw-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

.withdraw-content {
  background-color: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  margin-top: 24rpx;
  overflow: hidden;
}

.withdraw-section {
  padding: 0 32rpx;
  border-bottom: 1rpx solid #f3f4f6;
  
  &:last-child {
    border-bottom: none;
  }
}

.withdraw-destination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 0;
  cursor: pointer;
}

.destination-label {
  font-size: 28rpx;
  color: #666666;
  flex-shrink: 0;
}

.destination-right {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex-shrink: 0;
}

.destination-info {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex-shrink: 0;
}

.bank-icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: #f5f5f5;
}

.bank-name {
  font-size: 32rpx;
  color: #333333;
  font-weight: 500;
}

.destination-arrow {
  font-size: 40rpx;
  color: #c8c9cc;
  flex-shrink: 0;
}

.withdraw-amount-section {
  padding: 32rpx 0;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.amount-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.amount-label {
  font-size: 28rpx;
  color: #666666;
}

.withdraw-all-btn {
  font-size: 28rpx;
  color: #ff6b35;
  cursor: pointer;
}

.amount-input-wrapper {
  display: flex;
  align-items: center;
  position: relative;
  margin: 8rpx 0;
  width: 100%;
  box-sizing: border-box;
  min-height: 80rpx;
}

.amount-symbol {
  font-size: 56rpx;
  color: #333333;
  font-weight: 600;
  margin-right: 8rpx;
  flex-shrink: 0;
  line-height: 1.2;
  display: inline-block;
  opacity: 1;
  -webkit-font-smoothing: antialiased;
}

.amount-input {
  flex: 1;
  font-size: 56rpx;
  color: #333333;
  font-weight: 600;
  border: none;
  outline: none;
  padding: 12rpx 0;
  background: transparent;
  line-height: 1.2;
  min-width: 200rpx;
  min-height: 80rpx;
  height: auto;
  opacity: 1;
  -webkit-text-fill-color: #333333;
  -webkit-font-smoothing: antialiased;
  
  &::placeholder {
    color: #999999;
    -webkit-text-fill-color: #999999;
  }
}

.amount-clear {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: #e5e5e5;
  color: #999999;
  font-size: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 16rpx;
  flex-shrink: 0;
  line-height: 1;
  cursor: pointer;
}

.available-balance {
  font-size: 24rpx;
  color: #999999;
  margin-top: 8rpx;
}

.withdraw-submit-btn {
  width: calc(100% - 64rpx);
  height: 96rpx;
  margin: 48rpx 32rpx 32rpx;
  background: linear-gradient(135deg, #ff6b35 0%, #ff8c5a 100%);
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

/* 选择提现方式弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  background-color: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
  max-height: 80vh;
  overflow-y: auto;
}

.modal-title {
  padding: 32rpx;
  text-align: center;
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  border-bottom: 1rpx solid #f0f0f0;
}

.method-list {
  padding: 0;
}

.method-item {
  display: flex;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
  position: relative;
  
  &:last-child {
    border-bottom: none;
  }
  
  &.method-item-selected {
    background-color: #fafafa;
  }
  
  &.method-item-add {
    cursor: pointer;
  }
}

.method-icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  margin-right: 24rpx;
  flex-shrink: 0;
  background-color: #f5f5f5;
  
  &.method-icon-bank-card {
    background-color: transparent;
    width: 56rpx;
    height: 56rpx;
    border-radius: 0;
    object-fit: contain;
  }
}

.method-name {
  flex: 1;
  font-size: 30rpx;
  color: #333333;
}

.method-check {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
  margin-left: 16rpx;
}

.method-arrow {
  font-size: 40rpx;
  color: #c8c9cc;
  flex-shrink: 0;
  margin-left: 16rpx;
}
</style>
