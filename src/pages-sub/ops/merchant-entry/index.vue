<template>
  <view class="merchant-entry-page">
    <!-- 背景渐变层 -->
    <view class="merchant-entry-bg-gradient"></view>
    
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="商家入驻" :withSpacer="true" />
    
    <!-- 顶部渐变Header -->
    <view class="merchant-entry-hero">
      <view class="merchant-entry-navbar-subtitle-wrapper">
        <text class="merchant-entry-navbar-subtitle">完成一下资质认证,入驻即启盈利新通道</text>
      </view>
    </view>

    <!-- 白色大卡片内容区 -->
    <view class="merchant-entry-content">
      <view class="merchant-entry-card">
        <!-- 入驻流程标题 -->
        <view class="merchant-entry-process-title">
          <text class="merchant-entry-process-title-text">入驻流程</text>
          <view class="merchant-entry-process-title-line"></view>
        </view>

        <!-- 步骤1：上传营业执照 -->
        <view class="merchant-entry-step">
          <view class="merchant-entry-step-header">
            <image 
              class="merchant-entry-step-number" 
              src="/static/mine/merchant/step-1.png" 
              mode="aspectFit"
            />
            <view class="merchant-entry-step-title-wrapper">
              <text class="merchant-entry-step-title">上传营业执照</text>
              <text class="merchant-entry-step-desc">需提供证件原件扫描件或加盖公章的复印件</text>
            </view>
          </view>
          
          <view class="merchant-entry-upload-area" @click="handleUploadLicense">
            <view v-if="!licenseImage && !licenseUploading" class="merchant-entry-upload-placeholder">
              <image 
                class="merchant-entry-upload-icon" 
                src="/static/mine/merchant/business-license-placeholder.png" 
                mode="widthFix"
              />
              <view class="merchant-entry-upload-btn">立即上传</view>
            </view>
            <view v-else-if="licenseUploading" class="merchant-entry-upload-loading">
              <text class="merchant-entry-upload-loading-text">上传中...</text>
              <view v-if="licenseUploadProgress > 0" class="merchant-entry-upload-progress">
                <view class="merchant-entry-upload-progress-bar" :style="{ width: licenseUploadProgress + '%' }"></view>
              </view>
            </view>
            <view v-else class="merchant-entry-uploaded-wrapper">
              <image 
                class="merchant-entry-uploaded-image" 
                :src="licenseImage" 
                mode="aspectFill"
              />
              <view class="merchant-entry-uploaded-mask" @click.stop="handleReuploadLicense">
                <text class="merchant-entry-uploaded-mask-text">重新上传</text>
              </view>
            </view>
          </view>

          <view class="merchant-entry-form">
            <view class="merchant-entry-form-row">
              <text class="merchant-entry-form-label">店铺名称</text>
              <input 
                class="merchant-entry-form-input" 
                type="text" 
                placeholder="请输入店铺名称"
                v-model="formData.shopName"
              />
            </view>
            <view class="merchant-entry-form-row">
              <text class="merchant-entry-form-label">统一社会信用代码</text>
              <input 
                class="merchant-entry-form-input" 
                type="text" 
                placeholder="请输入统一社会信用代码"
                v-model="formData.businessLicenseNo"
              />
            </view>
          </view>
        </view>

        <!-- 步骤2：法人实名认证 -->
        <view class="merchant-entry-step">
          <view class="merchant-entry-step-header">
            <image 
              class="merchant-entry-step-number" 
              src="/static/mine/merchant/step-2.png" 
              mode="aspectFit"
            />
            <view class="merchant-entry-step-title-wrapper">
              <text class="merchant-entry-step-title">法人实名认证</text>
              <text class="merchant-entry-step-desc">需提供法人身份证原件</text>
            </view>
          </view>
          
          <view class="merchant-entry-id-card-upload">
            <view class="merchant-entry-id-card-item" @click="handleUploadIdCardFront">
              <view v-if="!idCardFrontImage && !idCardFrontUploading" class="merchant-entry-upload-placeholder">
                <image 
                  class="merchant-entry-upload-icon" 
                  src="/static/mine/merchant/id-card-front-placeholder.png" 
                  mode="widthFix"
                />
                <view class="merchant-entry-upload-btn merchant-entry-upload-btn-small">立即上传</view>
              </view>
              <view v-else-if="idCardFrontUploading" class="merchant-entry-upload-loading">
                <text class="merchant-entry-upload-loading-text">上传中...</text>
                <view v-if="idCardFrontUploadProgress > 0" class="merchant-entry-upload-progress">
                  <view class="merchant-entry-upload-progress-bar" :style="{ width: idCardFrontUploadProgress + '%' }"></view>
                </view>
              </view>
              <view v-else class="merchant-entry-uploaded-wrapper">
                <image 
                  class="merchant-entry-uploaded-image" 
                  :src="idCardFrontImage" 
                  mode="aspectFill"
                />
                <view class="merchant-entry-uploaded-mask" @click.stop="handleReuploadIdCardFront">
                  <text class="merchant-entry-uploaded-mask-text">重新上传</text>
                </view>
              </view>
            </view>
            <view class="merchant-entry-id-card-item" @click="handleUploadIdCardBack">
              <view v-if="!idCardBackImage && !idCardBackUploading" class="merchant-entry-upload-placeholder">
                <image 
                  class="merchant-entry-upload-icon" 
                  src="/static/mine/merchant/id-card-back-placeholder.png" 
                  mode="widthFix"
                />
                <view class="merchant-entry-upload-btn merchant-entry-upload-btn-small">立即上传</view>
              </view>
              <view v-else-if="idCardBackUploading" class="merchant-entry-upload-loading">
                <text class="merchant-entry-upload-loading-text">上传中...</text>
                <view v-if="idCardBackUploadProgress > 0" class="merchant-entry-upload-progress">
                  <view class="merchant-entry-upload-progress-bar" :style="{ width: idCardBackUploadProgress + '%' }"></view>
                </view>
              </view>
              <view v-else class="merchant-entry-uploaded-wrapper">
                <image 
                  class="merchant-entry-uploaded-image" 
                  :src="idCardBackImage" 
                  mode="aspectFill"
                />
                <view class="merchant-entry-uploaded-mask" @click.stop="handleReuploadIdCardBack">
                  <text class="merchant-entry-uploaded-mask-text">重新上传</text>
                </view>
              </view>
            </view>
          </view>

          <view class="merchant-entry-form">
            <view class="merchant-entry-form-row">
              <text class="merchant-entry-form-label">身份证姓名</text>
              <input 
                class="merchant-entry-form-input" 
                type="text" 
                placeholder="请输入身份证姓名"
                v-model="formData.idCardName"
              />
            </view>
            <view class="merchant-entry-form-row">
              <text class="merchant-entry-form-label">身份证号</text>
              <input 
                class="merchant-entry-form-input" 
                type="text" 
                placeholder="请输入身份证号"
                v-model="formData.idCardNumber"
              />
            </view>
            <view class="merchant-entry-form-row">
              <text class="merchant-entry-form-label">手机号码</text>
              <input 
                class="merchant-entry-form-input" 
                type="text" 
                placeholder="请输入手机号码"
                v-model="formData.phone"
              />
            </view>
          </view>
        </view>
      </view>

      <!-- 底部主按钮 -->
      <view class="merchant-entry-submit-btn" @click="handleSubmit">
        <text class="merchant-entry-submit-btn-text">立即入驻</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { chooseImageSafe } from '@/utils/native/upload'
import { uploadMerchantImage, validateImage, submitMerchantEntry } from '@/services/merchant'

const formData = ref({
  shopName: '',
  businessLicenseNo: '',
  idCardName: '',
  idCardNumber: '',
  phone: ''
})

// 图片路径
const licenseImage = ref('')
const idCardFrontImage = ref('')
const idCardBackImage = ref('')

// 上传状态
const licenseUploading = ref(false)
const idCardFrontUploading = ref(false)
const idCardBackUploading = ref(false)

// 上传进度（0-100）
const licenseUploadProgress = ref(0)
const idCardFrontUploadProgress = ref(0)
const idCardBackUploadProgress = ref(0)

/**
 * 通用上传图片处理函数
 * @param {string} type 图片类型：'license' | 'idCardFront' | 'idCardBack'
 * @param {Function} setImageRef 设置图片引用的函数
 * @param {Function} setUploadingRef 设置上传状态的函数
 * @param {Function} setProgressRef 设置上传进度的函数
 */
const handleImageUpload = async (type, setImageRef, setUploadingRef, setProgressRef) => {
  try {
    // 1. 选择图片
    const imagePaths = await chooseImageSafe({
      count: 1,
      sizeType: ['compressed'], // 使用压缩后的图片
      sourceType: ['album', 'camera'] // 允许从相册或相机选择
    })
    
    if (!imagePaths || imagePaths.length === 0) {
      return
    }
    
    const filePath = imagePaths[0]
    
    // 2. 验证图片
    const validation = await validateImage(filePath)
    if (!validation.valid) {
      uni.showToast({
        title: validation.message || '图片格式不正确',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    // 3. 先显示本地预览
    setImageRef(filePath)
    setUploadingRef(true)
    setProgressRef(0)
    
    // 4. 上传图片
    try {
      const result = await uploadMerchantImage(filePath, type, (progress) => {
        setProgressRef(progress)
      })
      
      // 上传成功，更新为服务器返回的 URL
      setImageRef(result.url)
      uni.showToast({
        title: '上传成功',
        icon: 'success',
        duration: 1500
      })
    } catch (uploadError) {
      // 上传失败，保留本地预览，但提示用户
      console.error('上传失败:', uploadError)
      uni.showToast({
        title: uploadError.message || '上传失败，请重试',
        icon: 'none',
        duration: 2000
      })
      // 可以选择保留本地预览或清空
      // setImageRef('')
    } finally {
      setUploadingRef(false)
      setProgressRef(0)
    }
  } catch (error) {
    console.error('选择图片失败:', error)
    if (error.errMsg && !error.errMsg.includes('cancel')) {
      uni.showToast({
        title: '选择图片失败',
        icon: 'none',
        duration: 2000
      })
    }
    setUploadingRef(false)
    setProgressRef(0)
  }
}

/**
 * 上传营业执照
 */
const handleUploadLicense = () => {
  handleImageUpload(
    'license',
    (url) => { licenseImage.value = url },
    (uploading) => { licenseUploading.value = uploading },
    (progress) => { licenseUploadProgress.value = progress }
  )
}

/**
 * 重新上传营业执照
 */
const handleReuploadLicense = () => {
  licenseImage.value = ''
  handleUploadLicense()
}

/**
 * 上传身份证正面
 */
const handleUploadIdCardFront = () => {
  handleImageUpload(
    'idCardFront',
    (url) => { idCardFrontImage.value = url },
    (uploading) => { idCardFrontUploading.value = uploading },
    (progress) => { idCardFrontUploadProgress.value = progress }
  )
}

/**
 * 重新上传身份证正面
 */
const handleReuploadIdCardFront = () => {
  idCardFrontImage.value = ''
  handleUploadIdCardFront()
}

/**
 * 上传身份证背面
 */
const handleUploadIdCardBack = () => {
  handleImageUpload(
    'idCardBack',
    (url) => { idCardBackImage.value = url },
    (uploading) => { idCardBackUploading.value = uploading },
    (progress) => { idCardBackUploadProgress.value = progress }
  )
}

/**
 * 重新上传身份证背面
 */
const handleReuploadIdCardBack = () => {
  idCardBackImage.value = ''
  handleUploadIdCardBack()
}

/**
 * 提交入驻申请
 */
const handleSubmit = async () => {
  // 验证表单
  if (!formData.value.shopName || !formData.value.businessLicenseNo || !formData.value.idCardName || 
      !formData.value.idCardNumber || !formData.value.phone) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }
  
  // 验证图片
  if (!licenseImage.value || !idCardFrontImage.value || !idCardBackImage.value) {
    uni.showToast({
      title: '请上传所有必需图片',
      icon: 'none'
    })
    return
  }
  
  // 验证手机号格式（简单验证）
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(formData.value.phone)) {
    uni.showToast({
      title: '请输入正确的手机号码',
      icon: 'none'
    })
    return
  }
  
  // 验证身份证号格式（简单验证）
  const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  if (!idCardRegex.test(formData.value.idCardNumber)) {
    uni.showToast({
      title: '请输入正确的身份证号',
      icon: 'none'
    })
    return
  }
  
  try {
    uni.showLoading({
      title: '提交中...',
      mask: true
    })
    
    // 提交数据
    const submitData = {
      ...formData.value,
      businessLicense: licenseImage.value,
      idCardFront: idCardFrontImage.value,
      idCardBack: idCardBackImage.value
    }
    
    await submitMerchantEntry(submitData)
    
    uni.hideLoading()
    uni.showToast({
      title: '提交成功',
      icon: 'success',
      duration: 2000
    })
    
    // 延迟返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 2000)
  } catch (error) {
    uni.hideLoading()
    uni.showToast({
      title: error.message || '提交失败，请重试',
      icon: 'none',
      duration: 2000
    })
  }
}
</script>

<style lang="scss" scoped>
.merchant-entry-page {
  min-height: 100vh;
  background: #F4F8FF;
  position: relative;
}

/* 背景渐变层（独立背景层，从屏幕顶开始） */
.merchant-entry-bg-gradient {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 600rpx;
  background: linear-gradient(180deg, #387EF8 0%, #F4F8FF 80%);
  z-index: 0;
  pointer-events: none;
  
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 120rpx;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.3) 100%);
    pointer-events: none;
  }
}

.merchant-entry-hero {
  background: transparent;
  padding-bottom: 60rpx;
  position: relative;
  z-index: 1;
}

// 导航栏已由 OverlayNavBar 组件提供，此处样式已移除

.merchant-entry-navbar-subtitle-wrapper {
  padding: 0 32rpx;
  padding-top: 12rpx;
  padding-bottom: 20rpx;
  display: flex;
  justify-content: center;
}

.merchant-entry-navbar-subtitle {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
  text-align: center;
  white-space: nowrap;
}

.merchant-entry-content {
  padding: 0 32rpx;
  padding-top: 60rpx;
  padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
  position: relative;
  z-index: 1;
  min-height: calc(100vh - 200rpx);
  display: flex;
  flex-direction: column;
}

.merchant-entry-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 48rpx 32rpx;
  
  flex: 1;
  margin-top: -60rpx;
  position: relative;
  z-index: 2;
}

.merchant-entry-process-title {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 48rpx;
}

.merchant-entry-process-title-text {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 16rpx;
}

.merchant-entry-process-title-line {
  width: 80rpx;
  height: 6rpx;
  background: #387EF8;
  border-radius: 3rpx;
  margin-top: 8rpx;
}

.merchant-entry-step {
  margin-bottom: 60rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.merchant-entry-step-header {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
  margin-bottom: 32rpx;
}

.merchant-entry-step-number {
  width: 56rpx;
  height: 56rpx;
  flex-shrink: 0;
}

.merchant-entry-step-title-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.merchant-entry-step-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.merchant-entry-step-desc {
  font-size: 24rpx;
  color: #999999;
  line-height: 1.5;
}

.merchant-entry-upload-area {
  width: 100%;
  height: 400rpx;
  background: #F5F5F5;
  border-radius: 16rpx;
  margin-bottom: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

.merchant-entry-upload-placeholder {
  width: 90%;
  height: 90%;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #F5F5F5;
}

.merchant-entry-upload-icon {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center;
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0.3;
}

.merchant-entry-upload-btn {
  padding: 16rpx 48rpx;
  background: #387EF8;
  color: #ffffff;
  border-radius: 48rpx;
  font-size: 28rpx;
  font-weight: 500;
  position: relative;
  z-index: 1;
}

.merchant-entry-upload-btn-small {
  padding: 12rpx 32rpx;
  font-size: 24rpx;
  border-radius: 40rpx;
}

.merchant-entry-uploaded-image {
  width: 100%;
  height: 100%;
}

.merchant-entry-uploaded-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
}

.merchant-entry-uploaded-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.merchant-entry-uploaded-wrapper:active .merchant-entry-uploaded-mask {
  opacity: 1;
}

.merchant-entry-uploaded-mask-text {
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 500;
}

.merchant-entry-upload-loading {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(245, 245, 245, 0.8);
}

.merchant-entry-upload-loading-text {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 20rpx;
}

.merchant-entry-upload-progress {
  width: 60%;
  height: 8rpx;
  background: #E0E0E0;
  border-radius: 4rpx;
  overflow: hidden;
}

.merchant-entry-upload-progress-bar {
  height: 100%;
  background: #387EF8;
  border-radius: 4rpx;
  transition: width 0.3s;
}

.merchant-entry-id-card-upload {
  display: flex;
  gap: 16rpx;
  margin-bottom: 40rpx;
}

.merchant-entry-id-card-item {
  flex: 1;
  height: 200rpx;
  background: #F5F5F5;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

.merchant-entry-form {
  display: flex;
  flex-direction: column;
}

.merchant-entry-form-row {
  display: flex;
  align-items: center;
  padding: 32rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
  
  &:last-child {
    border-bottom: none;
  }
}

.merchant-entry-form-label {
  width: 200rpx;
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
  flex-shrink: 0;
}

.merchant-entry-form-input {
  flex: 1;
  height: 48rpx;
  padding: 0;
  background: transparent;
  border: none;
  outline: none;
  font-size: 28rpx;
  color: #333333;
  text-align: left;
  
  &::placeholder {
    color: #C8C9CC;
    text-align: left;
  }
}

.merchant-entry-submit-btn {
  width: 60%;
  height: 88rpx;
  margin: 60rpx auto calc(40rpx + env(safe-area-inset-bottom));
  background: #387EF8;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 20rpx rgba(56, 126, 248, 0.3);
  flex-shrink: 0;
}

.merchant-entry-submit-btn-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
}
</style>
