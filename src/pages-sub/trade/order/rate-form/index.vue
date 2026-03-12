/**
 * 评价填写页
 * 职责：填写并提交商品评价
 * 使用者：我的评价页「去评价」按钮
 */
<template>
  <view class="rate-form-page">
    <!-- 自定义导航栏 -->
    <OverlayNavBar title="评价" :withSpacer="true">
      <template #left>
        <image 
          class="order-nav-icon" 
          src="/static/mine/review.png" 
          mode="aspectFit"
        />
      </template>
    </OverlayNavBar>
    
    <view class="rate-form-content">
      <!-- 商品信息卡 -->
      <view class="rate-form-product-card">
        <image 
          :src="productInfo.cover" 
          class="rate-form-product-image"
          mode="aspectFill"
        />
        <view class="rate-form-product-info">
          <text class="rate-form-product-title">{{ productInfo.title }}</text>
          <text class="rate-form-product-spec">{{ productInfo.specText }}</text>
        </view>
      </view>
      
      <!-- 三项评分 -->
      <view class="rate-form-rating-section">
        <StarRateRow 
          label="描述相符" 
          v-model="scoreDesc"
        />
        <StarRateRow 
          label="物流服务" 
          v-model="scoreLogi"
        />
        <StarRateRow 
          label="服务态度" 
          v-model="scoreServ"
        />
        
        <!-- 一键评分按钮 -->
        <view class="rate-form-quick-rate-wrapper">
          <view class="rate-form-quick-rate-btn" @click="handleQuickRate">
            <text class="rate-form-quick-rate-text">一键评分</text>
          </view>
        </view>
      </view>
      
      <!-- 评价文字输入 -->
      <view class="rate-form-text-section">
        <textarea
          v-model="content"
          class="rate-form-textarea"
          placeholder="分享宝贝实物、使用感受等，给其他小伙伴参考"
          :maxlength="500"
          :show-confirm-bar="false"
        />
        <view class="rate-form-char-count">{{ content.length }}/500</view>
      </view>
      
      <!-- 图片上传 -->
      <view class="rate-form-image-section">
        <text class="rate-form-section-title">上传照片（最多9张）</text>
        <view class="rate-form-image-grid">
          <view
            v-for="(image, index) in imageList"
            :key="index"
            class="rate-form-image-item"
          >
            <image
              :src="image"
              class="rate-form-image-preview"
              mode="aspectFill"
              @click="handlePreviewImage(index)"
            />
            <view
              class="rate-form-image-delete"
              @click.stop="handleDeleteImage(index)"
            >
              <text class="rate-form-image-delete-icon">×</text>
            </view>
          </view>
          <view
            v-if="imageList.length < 9"
            class="rate-form-image-upload"
            @click="handleChooseImage"
          >
            <image
              class="rate-form-upload-icon"
              src="/static/icons/icon-camera.png"
              mode="aspectFit"
            />
            <text class="rate-form-upload-text">上传图片</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 底部固定发布按钮 -->
    <view class="rate-form-footer">
      <view 
        class="rate-form-submit-btn"
        :class="{ 'rate-form-submit-btn-disabled': !canSubmit }"
        @click="handleSubmit"
      >
        <text class="rate-form-submit-btn-text">发布</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import StarRateRow from '@/components/ui/StarRateRow.vue'
import { submitReview } from '@/services/review'
import { chooseImageSafe } from '@/utils/native/upload'
import { navigateBack } from '@/utils/router'

// 商品信息（从路由参数获取）
const productInfo = ref({
  orderId: '',
  orderItemId: '',
  goodsId: '',
  title: '',
  specText: '',
  cover: ''
})

// 三项评分
const scoreDesc = ref(0) // 描述相符
const scoreLogi = ref(0) // 物流服务
const scoreServ = ref(0) // 服务态度

// 评价文字
const content = ref('')

// 图片列表
const imageList = ref([])

// 上传状态
const uploading = ref(false)
const submitting = ref(false)

// 是否可以提交
const canSubmit = computed(() => {
  return scoreDesc.value > 0 && scoreLogi.value > 0 && scoreServ.value > 0 && !submitting.value
})

// 一键评分：三项全部置为5星
const handleQuickRate = () => {
  scoreDesc.value = 5
  scoreLogi.value = 5
  scoreServ.value = 5
  uni.showToast({
    title: '已为你打满评分',
    icon: 'none',
    duration: 1500
  })
}

// 选择图片
const handleChooseImage = async () => {
  const remaining = 9 - imageList.value.length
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
    
    if (imageList.value.length + tempFiles.length > 9) {
      uni.showToast({
        title: '最多只能上传9张图片',
        icon: 'none'
      })
      return
    }
    
    // 直接使用临时路径，实际项目中需要上传到服务器
    // 这里先使用临时路径，后续可以添加上传逻辑
    imageList.value.push(...tempFiles)
  } catch (error) {
    // 用户取消选择时不提示
  }
}

// 预览图片
const handlePreviewImage = (index) => {
  uni.previewImage({
    urls: imageList.value,
    current: index
  })
}

// 删除图片
const handleDeleteImage = (index) => {
  imageList.value.splice(index, 1)
}

// 提交评价
const handleSubmit = async () => {
  if (!canSubmit.value) {
    if (scoreDesc.value === 0 || scoreLogi.value === 0 || scoreServ.value === 0) {
      uni.showToast({
        title: '请完成所有评分',
        icon: 'none'
      })
    }
    return
  }

  if (submitting.value) return

  submitting.value = true
  uni.showLoading({ title: '发布中...' })

  try {
    // 构建提交数据
    const payload = {
      orderId: productInfo.value.orderId,
      orderItemId: productInfo.value.orderItemId,
      scoreDesc: scoreDesc.value,
      scoreLogi: scoreLogi.value,
      scoreServ: scoreServ.value,
      content: content.value.trim(),
      images: imageList.value
    }

    // 调用提交接口
    await submitReview(payload)

    uni.showToast({
      title: '发布成功',
      icon: 'success'
    })

    // 触发事件通知列表页更新
    uni.$emit('rate:submitted', {
      orderId: productInfo.value.orderId,
      orderItemId: productInfo.value.orderItemId,
      title: productInfo.value.title,
      specText: productInfo.value.specText,
      cover: productInfo.value.cover,
      scoreDesc: scoreDesc.value,
      scoreLogi: scoreLogi.value,
      scoreServ: scoreServ.value,
      content: content.value.trim(),
      images: imageList.value
    })

    // 延迟返回，确保 toast 显示
    setTimeout(() => {
      navigateBack()
    }, 1500)
  } catch (error) {
    console.error('提交评价失败:', error)
    uni.showToast({
      title: '发布失败，请重试',
      icon: 'none'
    })
  } finally {
    submitting.value = false
    uni.hideLoading()
  }
}

// 页面加载时接收参数
onLoad((options) => {
  productInfo.value = {
    orderId: options.orderId || '',
    orderItemId: options.orderItemId || '',
    goodsId: options.goodsId || '',
    title: decodeURIComponent(options.title || ''),
    specText: decodeURIComponent(options.specText || ''),
    cover: decodeURIComponent(options.cover || '')
  }
})
</script>

<style lang="scss" scoped>
.rate-form-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f9f9f9);
  display: flex;
  flex-direction: column;
  padding-bottom: calc(80px + env(safe-area-inset-bottom, 0px));
}

.order-nav-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rate-form-content {
  flex: 1;
  padding: var(--sp-md, 16px);
}

.rate-form-product-card {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  display: flex;
  gap: var(--sp-md, 16px);
  align-items: center;
}

.rate-form-product-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: var(--radius-md, 8px);
  background-color: var(--c-bg-secondary, #f7f8fa);
  flex-shrink: 0;
}

.rate-form-product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--sp-xs, 4px);
  min-width: 0;
}

.rate-form-product-title {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
  font-weight: var(--fw-medium, 500);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}

.rate-form-product-spec {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
}

.rate-form-rating-section {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
}

.rate-form-quick-rate-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--sp-sm, 8px);
  padding-top: var(--sp-sm, 8px);
  border-top: 1px solid var(--c-border-light, #f2f3f5);
}

.rate-form-quick-rate-btn {
  padding: 8px 16px;
  background-color: var(--c-bg-secondary, #f7f8fa);
  border-radius: var(--radius-sm, 4px);
  cursor: pointer;
  transition: background-color 0.2s;
  
  &:active {
    background-color: var(--c-border-light, #f2f3f5);
  }
}

.rate-form-quick-rate-text {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
}

.rate-form-text-section {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
}

.rate-form-textarea {
  width: 100%;
  min-height: 120px;
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
  line-height: 1.5;
  background-color: transparent;
  border: none;
  padding: 0;
}

.rate-form-char-count {
  text-align: right;
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
  margin-top: var(--sp-xs, 4px);
}

.rate-form-image-section {
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
}

.rate-form-section-title {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
  font-weight: var(--fw-medium, 500);
  display: block;
  margin-bottom: var(--sp-md, 16px);
}

.rate-form-image-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--sp-sm, 8px);
}

.rate-form-image-item {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: var(--radius-sm, 4px);
  overflow: hidden;
  background-color: var(--c-bg-secondary, #f7f8fa);
}

.rate-form-image-preview {
  width: 100%;
  height: 100%;
}

.rate-form-image-delete {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 32rpx;
  height: 32rpx;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.rate-form-image-delete-icon {
  color: #ffffff;
  font-size: 24rpx;
  line-height: 1;
  font-weight: 300;
}

.rate-form-image-upload {
  width: 100%;
  aspect-ratio: 1;
  border: 1px dashed var(--c-border, #ebedf0);
  border-radius: var(--radius-sm, 4px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--sp-xs, 4px);
  background-color: var(--c-bg-secondary, #f7f8fa);
  cursor: pointer;
  transition: border-color 0.2s;
  
  &:active {
    border-color: var(--c-primary, #1F82EC);
  }
}

.rate-form-upload-icon {
  width: 48rpx;
  height: 48rpx;
  opacity: 0.6;
}

.rate-form-upload-text {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
}

.rate-form-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  padding-bottom: calc(var(--sp-sm, 8px) + env(safe-area-inset-bottom, 0px));
  background-color: var(--c-bg-primary, #ffffff);
  border-top: 1px solid var(--c-border-light, #f2f3f5);
  z-index: 100;
}

.rate-form-submit-btn {
  width: 100%;
  height: 44px;
  background-color: #1F82EC;
  border-radius: var(--radius-md, 8px);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
  cursor: pointer;
  
  &:active {
    opacity: 0.8;
  }
  
  &-disabled {
    background-color: var(--c-border, #ebedf0);
    cursor: not-allowed;
    
    &:active {
      opacity: 1;
    }
  }
}

.rate-form-submit-btn-text {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-medium, 500);
  color: #ffffff;
}
</style>
