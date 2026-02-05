<template>
  <view class="feedback-page">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="投诉建议" backgroundColor="#ffffff" />
    
    <view class="content-area">
      <!-- 卡片1：投诉与建议 -->
      <view class="card feedback-card">
        <view class="card-title">投诉与建议</view>
        <view class="textarea-wrapper">
          <textarea
            v-model="content"
            class="feedback-textarea"
            placeholder="您填写的信息越全面，问题越能有效解决哦~"
            :maxlength="300"
            :show-confirm-bar="false"
          />
          <view class="char-count">{{ content.length }}/300</view>
        </view>
        <view class="upload-section">
          <view class="image-grid">
            <view
              v-for="(image, index) in imageUrls"
              :key="index"
              class="image-item"
            >
              <image
                :src="image.url"
                class="image-preview"
                mode="aspectFill"
                @click="handlePreviewImage(index)"
              />
              <view
                v-if="!image.uploading"
                class="image-delete"
                @click.stop="handleDeleteImage(index)"
              >
                ×
              </view>
              <view v-else class="image-uploading">
                <text class="image-uploading-text">上传中...</text>
              </view>
            </view>
            <view
              v-if="imageUrls.length < 9"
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
        <view v-if="phoneError" class="phone-error">{{ phoneError }}</view>
      </view>
    </view>

    <!-- 底部固定提交按钮 -->
    <view class="submit-btn-wrapper">
      <button
        class="submit-btn"
        :disabled="submitting"
        :loading="submitting"
        @click="handleSubmit"
      >
        {{ submitting ? '提交中...' : '提交' }}
      </button>
    </view>

    <!-- 轻量登录弹窗 -->
    <QuickPhoneLoginSheet v-model="showQuickLogin" @success="onQuickLoginSuccess" />

  </view>
</template>

<script setup>
import { ref } from 'vue'
import { chooseImageSafe } from '@/utils/native/upload'
import { submitSuggestion } from '@/services/customerService'
import { uploadImageToOss } from '@/services/upload'
import { navigateBack } from '@/utils/router'
import { useAuthStore } from '@/store/auth'
import CustomNavBar from '@/components/common/CustomNavBar.vue'
import QuickPhoneLoginSheet from '@/components/global/QuickPhoneLoginSheet.vue'
import { getEnvConfig } from '@/config/env'

const authStore = useAuthStore()
const envConfig = getEnvConfig()

const content = ref('')
const phone = ref('')
const phoneError = ref('')
const imageUrls = ref([]) // [{ url: string, uploading: boolean }]
const submitting = ref(false)
const showQuickLogin = ref(false)

// 手机号格式验证
const validatePhone = (phoneNum) => {
  if (!phoneNum) {
    phoneError.value = ''
    return true
  }
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(phoneNum)) {
    phoneError.value = '手机号格式不正确'
    return false
  }
  phoneError.value = ''
  return true
}

const handleChooseImage = async () => {
  const remaining = 9 - imageUrls.value.length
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
    
    if (imageUrls.value.length + tempFiles.length > 9) {
      uni.showToast({
        title: '最多只能上传9张图片',
        icon: 'none'
      })
      return
    }
    
    // 先添加占位，标记为上传中
    const newImages = tempFiles.map(filePath => ({
      url: filePath,
      uploading: true
    }))
    imageUrls.value.push(...newImages)
    
    // 逐个上传到 OSS
    for (let i = 0; i < newImages.length; i++) {
      const index = imageUrls.value.length - newImages.length + i
      try {
        const result = await uploadImageToOss(newImages[i].url)
        imageUrls.value[index] = {
          url: result.url,
          uploading: false
        }
      } catch (error) {
        console.error('[suggestion] 图片上传失败:', error)
        uni.showToast({
          title: '图片上传失败，请重试',
          icon: 'none'
        })
        // 移除上传失败的图片
        imageUrls.value.splice(index, 1)
      }
    }
  } catch (error) {
    // 用户取消选择时不提示
  }
}

const handlePreviewImage = (index) => {
  const urls = imageUrls.value.map(img => img.url)
  uni.previewImage({
    urls: urls,
    current: index
  })
}

const handleDeleteImage = (index) => {
  imageUrls.value.splice(index, 1)
}

const handlePhoneInput = (e) => {
  const value = e.detail.value.replace(/\D/g, '')
  phone.value = value.slice(0, 11)
  validatePhone(phone.value)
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
      title: '内容至少需要5个字',
      icon: 'none'
    })
    return false
  }
  
  if (trimmedContent.length > 300) {
    uni.showToast({
      title: '内容不能超过300字',
      icon: 'none'
    })
    return false
  }
  
  if (phone.value && !validatePhone(phone.value)) {
    return false
  }
  
  return true
}

const onQuickLoginSuccess = () => {
  showQuickLogin.value = false
}

const handleSubmit = async () => {
  // 检查登录状态：token 存在 或 userInfo.status === 0 (支持字符串 "0" 和数字 0)
  const hasToken = !!authStore.token
  const userStatus = authStore.userInfo?.status
  // status 可能是字符串 "0" 或数字 0，都表示已登录
  const isStatusOk = userStatus === 0 || userStatus === '0'
  const isLoggedIn = hasToken || isStatusOk
  
  // 调试日志（DEV 环境）
  if (envConfig.isDev) {
    console.log('[suggestion] 登录状态检查:', {
      hasToken,
      userStatus,
      userStatusType: typeof userStatus,
      isStatusOk,
      isLoggedIn,
      userInfo: authStore.userInfo ? 'exists' : 'null'
    })
  }
  
  if (!isLoggedIn) {
    uni.showToast({
      title: '请先登录',
      icon: 'none',
      duration: 1500
    })
    showQuickLogin.value = true
    return
  }
  
  if (!validateForm()) {
    return
  }
  
  if (submitting.value) {
    return
  }
  
  // 检查是否有图片正在上传
  const hasUploading = imageUrls.value.some(img => img.uploading)
  if (hasUploading) {
    uni.showToast({
      title: '图片上传中，请稍候',
      icon: 'none'
    })
    return
  }
  
  submitting.value = true
  
  try {
    // 组装图片 URL（逗号拼接）
    const imgUrls = imageUrls.value
      .filter(img => !img.uploading && img.url)
      .map(img => img.url)
      .join(',')
    
    const payload = {
      content: content.value.trim(),
      ...(imgUrls ? { img: imgUrls } : {}),
      ...(phone.value ? { phone: phone.value } : {})
    }
    
    // 联调日志：打印请求体（DEV 环境）
    if (envConfig.isDev) {
      console.log('[suggestion] 提交请求 body:', {
        content: payload.content,
        img: payload.img ? `${payload.img.substring(0, 50)}...` : 'none',
        phone: payload.phone || 'none'
      })
    }
    
    const response = await submitSuggestion(payload)
    
    // 联调日志：打印响应（DEV 环境）
    if (envConfig.isDev) {
      console.log('[suggestion] 提交响应:', {
        code: response.code,
        msg: response.msg,
        data: response.data
      })
    }
    
    if (response.code === 200) {
      uni.showToast({
        title: '提交成功',
        icon: 'success'
      })
      
      // 清空表单
      content.value = ''
      phone.value = ''
      phoneError.value = ''
      imageUrls.value = []
      
      setTimeout(() => {
        navigateBack()
      }, 1500)
    } else {
      uni.showToast({
        title: response.msg || '提交失败，请稍后重试',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
    console.error('[suggestion] 提交失败:', error)
    
    // 处理错误响应
    let errorMsg = '提交失败，请稍后重试'
    if (error.message) {
      errorMsg = error.message
    } else if (error.code === 'UNAUTHORIZED') {
      errorMsg = '用户未登录'
      showQuickLogin.value = true
    }
    
    uni.showToast({
      title: errorMsg,
      icon: 'none',
      duration: 2000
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
        
        .image-uploading {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          
          .image-uploading-text {
            color: #ffffff;
            font-size: 24rpx;
          }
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
  
  .phone-error {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #ff6b35;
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