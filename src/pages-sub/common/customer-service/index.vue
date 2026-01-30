<template>
  <view class="feedback-page">
    <view class="content-area">
      <!-- 卡片1：投诉与建议 -->
      <view class="card feedback-card">
        <view class="card-title">投诉与建议</view>
        <view class="textarea-wrapper">
          <textarea
            v-model="content"
            class="feedback-textarea"
            placeholder="您填写的信息越全面，问题越能有效解决哦~"
            :maxlength="200"
            :show-confirm-bar="false"
          />
          <view class="char-count">{{ content.length }}/200</view>
        </view>
        <view class="upload-section">
          <view class="image-grid">
            <view
              v-for="(image, index) in images"
              :key="index"
              class="image-item"
            >
              <image
                :src="image"
                class="image-preview"
                mode="aspectFill"
                @click="handlePreviewImage(index)"
              />
              <view
                class="image-delete"
                @click.stop="handleDeleteImage(index)"
              >
                ×
              </view>
            </view>
            <view
              v-if="images.length < 9"
              class="upload-btn"
              @click="handleChooseImage"
            >
              <image
                class="upload-icon"
                src="/static/icons/icon-camera.png"
                mode="aspectFit"
              />
              <text class="upload-text">上传图片</text>
              <text class="upload-hint">(最多9张)</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 卡片2：手机号 -->
      <view class="card phone-card">
        <view class="phone-input-wrapper">
          <text class="phone-label">手机号:</text>
          <view class="phone-input-container">
            <input
              v-model="phone"
              class="phone-input"
              type="number"
              placeholder="请填写您的手机号（选填）"
              maxlength="11"
              @input="handlePhoneInput"
            />
          </view>
        </view>
      </view>
    </view>

    <!-- 底部固定提交按钮 -->
    <view class="submit-btn-wrapper">
      <button
        class="submit-btn"
        :disabled="submitting"
        @click="handleSubmit"
      >
        提交
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { chooseImageSafe } from '@/utils/native/upload'
import { submitFeedback } from '@/services/customerService'
import { navigateBack } from '@/utils/router'

const content = ref('')
const phone = ref('')
const images = ref([])
const submitting = ref(false)

const handleChooseImage = async () => {
  const remaining = 9 - images.value.length
  if (remaining <= 0) {
    uni.showToast({
      title: '最多只能上传9张图片',
      icon: 'none'
    })
    return
  }

  try {
    const tempFiles = await chooseImageSafe({
      count: remaining,
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera']
    })
    
    if (images.value.length + tempFiles.length > 9) {
      uni.showToast({
        title: '最多只能上传9张图片',
        icon: 'none'
      })
      return
    }
    
    images.value.push(...tempFiles)
  } catch (error) {
    // 用户取消选择时不提示
  }
}

const handlePreviewImage = (index) => {
  uni.previewImage({
    urls: images.value,
    current: index
  })
}

const handleDeleteImage = (index) => {
  images.value.splice(index, 1)
}

const handlePhoneInput = (e) => {
  const value = e.detail.value.replace(/\D/g, '')
  phone.value = value.slice(0, 11)
}

const validateForm = () => {
  const trimmedContent = content.value.trim()
  
  if (!trimmedContent) {
    uni.showToast({
      title: '请填写投诉与建议内容',
      icon: 'none'
    })
    return false
  }
  
  if (trimmedContent.length < 5) {
    uni.showToast({
      title: '请填写投诉与建议内容',
      icon: 'none'
    })
    return false
  }
  
  if (phone.value && phone.value.length !== 11) {
    uni.showToast({
      title: '请输入正确的手机号',
      icon: 'none'
    })
    return false
  }
  
  return true
}

const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }
  
  if (submitting.value) {
    return
  }
  
  submitting.value = true
  
  try {
    await submitFeedback({
      content: content.value.trim(),
      phone: phone.value || undefined,
      images: images.value
    })
    
    uni.showToast({
      title: '提交成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      navigateBack()
    }, 500)
  } catch (error) {
    uni.showToast({
      title: '提交失败，请稍后重试',
      icon: 'none'
    })
  } finally {
    submitting.value = false
  }
}
</script>

<style lang="scss" scoped>
.feedback-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f7f8fa);
  padding-bottom: calc(80rpx + env(safe-area-inset-bottom));
}

.content-area {
  padding: var(--sp-md, 16px);
}

.feedback-card {
  .card-title {
    font-size: var(--fs-lg, 18px);
    font-weight: var(--fw-semibold, 600);
    color: var(--c-text-primary, #323233);
    margin-bottom: var(--sp-md, 16px);
  }
  
  .textarea-wrapper {
    position: relative;
    margin-bottom: var(--sp-md, 16px);
    
    .feedback-textarea {
      width: 100%;
      min-height: 200rpx;
      padding: var(--sp-md, 16px);
      background-color: #F9F9F9;
      border: 1px solid var(--c-border, #ebedf0);
      border-radius: var(--radius-md, 8px);
      font-size: var(--fs-base, 14px);
      color: var(--c-text-primary, #323233);
      line-height: var(--lh-normal, 1.5);
      box-sizing: border-box;
    }
    
    .char-count {
      position: absolute;
      right: var(--sp-sm, 8px);
      bottom: var(--sp-sm, 8px);
      font-size: var(--fs-sm, 12px);
      color: var(--c-text-secondary, #969799);
    }
  }
  
  .upload-section {
    .image-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--sp-sm, 8px);
      
      .image-item {
        position: relative;
        width: 100%;
        aspect-ratio: 1;
        border-radius: var(--radius-md, 8px);
        overflow: hidden;
        
        .image-preview {
          width: 100%;
          height: 100%;
        }
        
        .image-delete {
          position: absolute;
          top: 4rpx;
          right: 4rpx;
          width: 40rpx;
          height: 40rpx;
          background-color: rgba(0, 0, 0, 0.5);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 32rpx;
          line-height: 1;
        }
      }
      
      .upload-btn {
        width: 100%;
        aspect-ratio: 1;
        border: 2rpx dashed var(--c-border, #ebedf0);
        border-radius: var(--radius-md, 8px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background-color: var(--c-bg-secondary, #f7f8fa);
        
        .upload-icon {
          width: 48rpx;
          height: 48rpx;
          margin-bottom: 8rpx;
        }
        
        .upload-text {
          font-size: var(--fs-sm, 12px);
          color: var(--c-text-primary, #999999);
          margin-bottom: 4rpx;
        }
        
        .upload-hint {
          font-size: var(--fs-xs, 10px);
          color: var(--c-text-secondary, #969799);
        }
      }
    }
  }
}

.phone-card {
  .phone-input-wrapper {
    display: flex;
    align-items: center;
    width: 100%;
    box-sizing: border-box;
    min-height: 44px;
    
    .phone-label {
      font-size: var(--fs-base, 14px);
      color: var(--c-text-primary, #323233);
      margin-right: var(--sp-sm, 8px);
      white-space: nowrap;
      flex-shrink: 0;
    }
    
    .phone-input-container {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      height: 44px;
      padding: 0 var(--sp-sm, 8px);
      background-color: #F9F9F9;
      border-radius: var(--radius-md, 8px);
      box-sizing: border-box;
    }
    
    .phone-input {
      width: 100%;
      height: 44px;
      line-height: 44px;
      padding: 0;
      font-size: var(--fs-base, 14px);
      color: var(--c-text-primary, #323233);
      border: none;
      outline: none;
      background: transparent;
      box-sizing: border-box;
    }
  }
}

.submit-btn-wrapper {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: var(--sp-md, 16px);
  padding-bottom: calc(var(--sp-md, 16px) + env(safe-area-inset-bottom));
  background-color: var(--c-bg-primary, #ffffff);
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
  
  .submit-btn {
    width: 100%;
    height: 88rpx;
    background-color: #ff6b35;
    color: #ffffff;
    border: none;
    border-radius: var(--radius-md, 8px);
    font-size: var(--fs-lg, 18px);
    font-weight: var(--fw-medium, 500);
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 88rpx;
    
    &:disabled {
      opacity: 0.6;
    }
  }
}
</style>