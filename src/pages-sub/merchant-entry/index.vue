<template>
  <view class="merchant-entry-page">
    <!-- 背景渐变层 -->
    <view class="merchant-entry-bg-gradient"></view>
    
    <!-- 顶部渐变Header -->
    <view class="merchant-entry-hero">
      <view class="merchant-entry-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
        <view class="merchant-entry-navbar-inner">
          <view class="merchant-entry-navbar-back" @click="handleBack">
            <text class="merchant-entry-navbar-back-icon">‹</text>
          </view>
          <text class="merchant-entry-navbar-title">商家入驻</text>
          <view class="merchant-entry-navbar-placeholder"></view>
        </view>
        <view class="merchant-entry-navbar-subtitle-wrapper">
          <text class="merchant-entry-navbar-subtitle">完成一下资质认证,入驻即启盈利新通道</text>
        </view>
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
            <view v-if="!licenseImage" class="merchant-entry-upload-placeholder">
              <image 
                class="merchant-entry-upload-icon" 
                src="/static/mine/merchant/business-license-placeholder.png" 
                mode="widthFix"
              />
              <view class="merchant-entry-upload-btn">立即上传</view>
            </view>
            <image 
              v-else 
              class="merchant-entry-uploaded-image" 
              :src="licenseImage" 
              mode="aspectFill"
            />
          </view>

          <view class="merchant-entry-form">
            <view class="merchant-entry-form-row">
              <text class="merchant-entry-form-label">企业名称</text>
              <input 
                class="merchant-entry-form-input" 
                type="text" 
                placeholder="请输入企业名称"
                v-model="formData.companyName"
              />
            </view>
            <view class="merchant-entry-form-row">
              <text class="merchant-entry-form-label">统一社会信用代码</text>
              <input 
                class="merchant-entry-form-input" 
                type="text" 
                placeholder="请输入统一社会信用代码"
                v-model="formData.creditCode"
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
              <view v-if="!idCardFrontImage" class="merchant-entry-upload-placeholder">
                <image 
                  class="merchant-entry-upload-icon" 
                  src="/static/mine/merchant/id-card-front-placeholder.png" 
                  mode="widthFix"
                />
                <view class="merchant-entry-upload-btn merchant-entry-upload-btn-small">立即上传</view>
              </view>
              <image 
                v-else 
                class="merchant-entry-uploaded-image" 
                :src="idCardFrontImage" 
                mode="aspectFill"
              />
            </view>
            <view class="merchant-entry-id-card-item" @click="handleUploadIdCardBack">
              <view v-if="!idCardBackImage" class="merchant-entry-upload-placeholder">
                <image 
                  class="merchant-entry-upload-icon" 
                  src="/static/mine/merchant/id-card-back-placeholder.png" 
                  mode="widthFix"
                />
                <view class="merchant-entry-upload-btn merchant-entry-upload-btn-small">立即上传</view>
              </view>
              <image 
                v-else 
                class="merchant-entry-uploaded-image" 
                :src="idCardBackImage" 
                mode="aspectFill"
              />
            </view>
          </view>

          <view class="merchant-entry-form">
            <view class="merchant-entry-form-row">
              <text class="merchant-entry-form-label">姓名</text>
              <input 
                class="merchant-entry-form-input" 
                type="text" 
                placeholder="请输入姓名"
                v-model="formData.legalName"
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
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { useSmartBack } from '@/composables/useSmartBack'

const statusBarHeight = useStatusBarHeight()
const handleBack = useSmartBack()

const formData = ref({
  companyName: '',
  creditCode: '',
  legalName: '',
  idCardNumber: '',
  phone: ''
})

const licenseImage = ref('')
const idCardFrontImage = ref('')
const idCardBackImage = ref('')

const handleUploadLicense = () => {
  uni.showToast({
    title: '上传（mock）',
    icon: 'none'
  })
}

const handleUploadIdCardFront = () => {
  uni.showToast({
    title: '上传（mock）',
    icon: 'none'
  })
}

const handleUploadIdCardBack = () => {
  uni.showToast({
    title: '上传（mock）',
    icon: 'none'
  })
}

const handleSubmit = () => {
  if (!formData.value.companyName || !formData.value.creditCode || !formData.value.legalName || 
      !formData.value.idCardNumber || !formData.value.phone || !licenseImage.value || 
      !idCardFrontImage.value || !idCardBackImage.value) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }
  
  uni.showToast({
    title: '提交成功（mock）',
    icon: 'success'
  })
}
</script>

<style lang="scss" scoped>
.merchant-entry-page {
  min-height: 100vh;
  background: #F4F8FF;
  position: relative;
}

/* 背景渐变层 */
.merchant-entry-bg-gradient {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 600rpx;
  background: linear-gradient(180deg, #387EF8 0%, #F4F8FF 80%);
  z-index: 0;
  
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

.merchant-entry-navbar {
  width: 100%;
  background: transparent;
}

.merchant-entry-navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  min-height: 88rpx;
  position: relative;
}

.merchant-entry-navbar-back {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.merchant-entry-navbar-back-icon {
  font-size: 48rpx;
  color: #ffffff;
  font-weight: 300;
  line-height: 1;
}

.merchant-entry-navbar-title {
  flex: 1;
  font-size: 40rpx;
  font-weight: 700;
  color: #ffffff;
  text-align: center;
  white-space: nowrap;
}

.merchant-entry-navbar-placeholder {
  width: 88rpx;
  flex-shrink: 0;
}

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
