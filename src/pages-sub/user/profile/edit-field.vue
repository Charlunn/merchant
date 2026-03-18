<template>
  <view class="edit-page">
    <view class="edit-card">
      <view class="edit-title">{{ label }}</view>
      <input
        v-model="formValue"
        class="edit-input"
        :type="realInputType"
        :placeholder="`请输入${label}`"
        :maxlength="maxLength"
      />
      <text class="edit-tip">修改后点击保存立即生效</text>
    </view>

    <button class="save-btn" :disabled="saving" :loading="saving" @click="handleSave">保存</button>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const field = ref('')
const label = ref('内容')
const formValue = ref('')
const maxLength = ref(50)
const inputType = ref('text')
const saving = ref(false)
const realInputType = ref('text')

let eventChannel = null

onLoad((query) => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  if (currentPage && typeof currentPage.getOpenerEventChannel === 'function') {
    eventChannel = currentPage.getOpenerEventChannel()
  }

  field.value = decodeURIComponent(query?.field || '')
  label.value = decodeURIComponent(query?.label || '内容')
  formValue.value = decodeURIComponent(query?.value || '')
  inputType.value = decodeURIComponent(query?.inputType || 'text')

  if (inputType.value === 'number') {
    realInputType.value = 'number'
    maxLength.value = 20
  } else {
    realInputType.value = 'text'
    maxLength.value = 100
  }
})

const handleSave = () => {
  if (!field.value || saving.value) return

  const value = String(formValue.value || '').trim()
  if (!value) {
    uni.showToast({
      title: `${label.value}不能为空`,
      icon: 'none'
    })
    return
  }

  if (field.value === 'phonenumber' && !/^1\d{10}$/.test(value)) {
    uni.showToast({
      title: '请输入11位手机号',
      icon: 'none'
    })
    return
  }

  if (field.value === 'email' && !/^\S+@\S+\.\S+$/.test(value)) {
    uni.showToast({
      title: '邮箱格式不正确',
      icon: 'none'
    })
    return
  }

  saving.value = true
  try {
    if (eventChannel) {
      eventChannel.emit('submit', {
        field: field.value,
        value
      })
    }
    uni.navigateBack()
  } finally {
    saving.value = false
  }
}
</script>

<style lang="scss" scoped>
.edit-page {
  min-height: 100vh;
  background: #f6f7fb;
  padding: 24rpx;
  box-sizing: border-box;
}

.edit-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx 24rpx;
}

.edit-title {
  font-size: 30rpx;
  color: #1f2329;
  margin-bottom: 20rpx;
}

.edit-input {
  height: 84rpx;
  border-radius: 12rpx;
  border: 1rpx solid #dde2ea;
  padding: 0 20rpx;
  font-size: 30rpx;
  color: #1f2329;
  background: #fff;
}

.edit-tip {
  display: block;
  margin-top: 16rpx;
  color: #9aa2b1;
  font-size: 24rpx;
}

.save-btn {
  margin-top: 24rpx;
  height: 84rpx;
  border-radius: 42rpx;
  background: #1f82ec;
  color: #fff;
  font-size: 30rpx;
  border: none;
}

.save-btn::after {
  border: none;
}

.save-btn[disabled] {
  opacity: 0.7;
}
</style>
