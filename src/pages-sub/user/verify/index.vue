<template>
  <view class="verify-page">
    <!-- 步骤条 -->
    <view class="verify-steps">
      <view class="step-item" :class="{ active: currentStep >= 1 }">
        <view class="step-num">1</view>
        <text class="step-text">身份信息</text>
      </view>
      <view class="step-line" :class="{ active: currentStep >= 2 }"></view>
      <view class="step-item" :class="{ active: currentStep >= 2 }">
        <view class="step-num">2</view>
        <text class="step-text">证件上传</text>
      </view>
      <view class="step-line" :class="{ active: currentStep >= 3 }"></view>
      <view class="step-item" :class="{ active: currentStep >= 3 }">
        <view class="step-num">3</view>
        <text class="step-text">人脸识别</text>
      </view>
    </view>

    <!-- 步骤1：填写身份信息 -->
    <view v-if="currentStep === 1" class="step-content">
      <view class="verify-header">
        <text class="verify-title">身份信息</text>
        <text class="verify-desc">请填写您的真实身份信息</text>
      </view>

      <view class="verify-form">
        <view class="form-item">
          <text class="form-label">真实姓名</text>
          <input
            class="form-input"
            v-model="realName"
            placeholder="请输入真实姓名"
            placeholder-class="input-placeholder"
          />
        </view>
        <view class="form-item">
          <text class="form-label">身份证号</text>
          <input
            class="form-input"
            v-model="idCard"
            type="idcard"
            maxlength="18"
            placeholder="请输入身份证号"
            placeholder-class="input-placeholder"
          />
        </view>
      </view>

      <view class="verify-footer">
        <button
          class="verify-btn"
          :class="{ 'verify-btn-disabled': !isStep1Valid }"
          :disabled="!isStep1Valid"
          @click="nextStep"
        >
          下一步
        </button>
      </view>
    </view>

    <!-- 步骤2：上传身份证 -->
    <view v-if="currentStep === 2" class="step-content">
      <view class="verify-header">
        <text class="verify-title">上传身份证</text>
        <text class="verify-desc">请拍摄并上传您的身份证正反面</text>
      </view>

      <view class="idcard-upload-area">
        <!-- 人像面 -->
        <view class="upload-box" @click="chooseImage('front')">
          <image v-if="idCardFront" :src="idCardFront" mode="aspectFill" class="uploaded-img" />
          <view v-else class="upload-placeholder">
            <view class="camera-icon"></view>
            <text class="upload-text">上传人像面</text>
          </view>
        </view>
        
        <!-- 国徽面 -->
        <view class="upload-box" @click="chooseImage('back')">
          <image v-if="idCardBack" :src="idCardBack" mode="aspectFill" class="uploaded-img" />
          <view v-else class="upload-placeholder">
            <view class="camera-icon"></view>
            <text class="upload-text">上传国徽面</text>
          </view>
        </view>
      </view>

      <view class="verify-footer">
        <button
          class="verify-btn"
          :class="{ 'verify-btn-disabled': !isStep2Valid }"
          :disabled="!isStep2Valid"
          @click="nextStep"
        >
          下一步
        </button>
      </view>
    </view>

    <!-- 步骤3：人脸识别（模拟） -->
    <view v-if="currentStep === 3" class="step-content">
      <view class="verify-header">
        <text class="verify-title">人脸识别</text>
        <text class="verify-desc">请确保光线充足，正对屏幕</text>
      </view>

      <view class="face-verify-area">
        <view class="face-circle">
          <image v-if="faceImage" :src="faceImage" mode="aspectFill" class="face-img" />
          <view v-else class="face-placeholder">
            <text>等待拍摄</text>
          </view>
        </view>
        <text class="face-tip">{{ faceStatusText }}</text>
      </view>

      <view class="verify-footer">
        <button
          class="verify-btn"
          :class="{ 'verify-btn-disabled': loading }"
          :disabled="loading"
          @click="startFaceVerify"
        >
          {{ loading ? '认证中...' : (faceImage ? '重新拍摄' : '开始拍摄') }}
        </button>
      </view>
    </view>

  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { userFaceAuth } from '@/services/authentication'
import { navigateBack } from '@/utils/router'

const currentStep = ref(1)
const loading = ref(false)

// 步骤1数据
const realName = ref('')
const idCard = ref('')

// 步骤2数据
const idCardFront = ref('')
const idCardBack = ref('')

// 步骤3数据
const faceImage = ref('')
const faceStatusText = ref('请点击按钮开始拍摄')

// 校验逻辑
const isStep1Valid = computed(() => {
  return realName.value.trim().length >= 2 && /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(idCard.value)
})

const isStep2Valid = computed(() => {
  return idCardFront.value && idCardBack.value
})

// 方法
const nextStep = () => {
  if (currentStep.value === 1 && isStep1Valid.value) {
    currentStep.value = 2
  } else if (currentStep.value === 2 && isStep2Valid.value) {
    currentStep.value = 3
  }
}

const chooseImage = (type) => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0]
      if (type === 'front') {
        idCardFront.value = tempFilePath
      } else {
        idCardBack.value = tempFilePath
      }
    }
  })
}

const startFaceVerify = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera'], // 强制使用相机
    success: (res) => {
      faceImage.value = res.tempFilePaths[0]
      submitVerify()
    }
  })
}

const submitVerify = async () => {
  if (loading.value) return
  loading.value = true
  faceStatusText.value = '正在上传认证信息...'
  
  try {
    // 模拟上传图片到腾讯云并获取 URL（实际项目需调用 uploadFile 接口）
    // 这里直接使用临时路径模拟，并调用后端认证接口
    
    // 构造提交数据
    const payload = {
      realName: realName.value,
      idCard: idCard.value,
      // 实际开发中这里应该是上传后的云端 URL
      idCardFrontUrl: idCardFront.value,
      idCardBackUrl: idCardBack.value,
      faceImageUrl: faceImage.value,
      verifyToken: 'simulated_verify_token',
      aesKey: ''
    }
    
    // 调用后端认证接口
    const res = await userFaceAuth(payload)
    
    if (res && (res.code === 200 || res.data)) {
      faceStatusText.value = '认证成功'
      uni.showToast({
        title: '认证成功',
        icon: 'success'
      })
      setTimeout(() => {
        navigateBack()
      }, 1500)
    } else {
      throw new Error(res?.msg || '认证失败')
    }
    
  } catch (error) {
    console.error('Verify failed', error)
    faceStatusText.value = '认证失败，请重试'
    uni.showToast({
      title: error.message || '认证失败，请重试',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.verify-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
}

/* 步骤条样式 */
.verify-steps {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 40rpx;
  margin-bottom: 40rpx;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
}

.step-num {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: #e0e0e0;
  color: #fff;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8rpx;
  transition: all 0.3s;
}

.step-text {
  font-size: 24rpx;
  color: #999;
  transition: all 0.3s;
}

.step-item.active .step-num {
  background-color: #ff6b35;
}

.step-item.active .step-text {
  color: #333;
  font-weight: 500;
}

.step-line {
  flex: 1;
  height: 2rpx;
  background-color: #e0e0e0;
  margin: 0 20rpx;
  margin-bottom: 30rpx; /* 对齐圆圈中心 */
  transition: all 0.3s;
}

.step-line.active {
  background-color: #ff6b35;
}

/* 通用内容样式 */
.step-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.verify-header {
  margin-bottom: 48rpx;
}

.verify-title {
  font-size: 40rpx;
  font-weight: 600;
  color: #333333;
  display: block;
  margin-bottom: 16rpx;
}

.verify-desc {
  font-size: 28rpx;
  color: #969799;
}

.verify-form {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 0 32rpx;
  margin-bottom: 32rpx;
}

.form-item {
  display: flex;
  align-items: center;
  height: 112rpx;
  border-bottom: 1rpx solid #f5f5f5;
  
  &:last-child {
    border-bottom: none;
  }
}

.form-label {
  width: 160rpx;
  font-size: 30rpx;
  color: #333333;
}

.form-input {
  flex: 1;
  font-size: 30rpx;
  color: #333333;
}

.verify-footer {
  margin-top: auto;
  padding-bottom: env(safe-area-inset-bottom);
}

.verify-btn {
  height: 88rpx;
  line-height: 88rpx;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 32rpx;
  border-radius: 44rpx;
  
  &::after {
    border: none;
  }
}

.verify-btn-disabled {
  background-color: #ffcdb2;
  color: #ffffff;
}

/* 步骤2：身份证上传样式 */
.idcard-upload-area {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.upload-box {
  background-color: #ffffff;
  border-radius: 16rpx;
  height: 360rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx dashed #ddd;
  position: relative;
  overflow: hidden;
}

.uploaded-img {
  width: 100%;
  height: 100%;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.camera-icon {
  width: 64rpx;
  height: 64rpx;
  background-color: #eee; /* 简单模拟图标 */
  border-radius: 50%;
  margin-bottom: 16rpx;
}

.upload-text {
  font-size: 28rpx;
  color: #999;
}

/* 步骤3：人脸识别样式 */
.face-verify-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-bottom: 100rpx;
}

.face-circle {
  width: 400rpx;
  height: 400rpx;
  border-radius: 50%;
  border: 8rpx solid #ff6b35;
  overflow: hidden;
  margin-bottom: 40rpx;
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.face-img {
  width: 100%;
  height: 100%;
}

.face-placeholder {
  color: #999;
  font-size: 32rpx;
}

.face-tip {
  font-size: 32rpx;
  color: #333;
  font-weight: 500;
}
</style>
