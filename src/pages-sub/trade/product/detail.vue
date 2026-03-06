<template>
  <view class="page">
    <!-- Header -->
    <view class="header" :style="{ paddingTop: safeTop + 'px' }">
      <view class="nav-bar">
        <view class="back-btn" @click="handleBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="title">商品详情</text>
      </view>
    </view>

    <!-- Content -->
    <scroll-view scroll-y class="content" :style="{ marginTop: (safeTop + 44) + 'px' }">
      
      <!-- Basic Info Card -->
      <view class="card">
        <view class="card-title">商品基本信息</view>
        
        <view class="info-row">
          <text class="label">商品名称</text>
          <text class="value">{{ titleText }}</text>
        </view>
        
        <view class="info-row">
          <text class="label">商品价格</text>
          <text class="value price">{{ priceText }}</text>
        </view>
        
        <view class="info-row">
          <text class="label">成新度</text>
          <text class="value">99新</text>
        </view>
        
        <view class="info-row">
          <text class="label">商品押金</text>
          <text class="value">¥{{ depositAmount }}</text>
        </view>
        
        <view class="info-row checkbox-row">
          <view class="checkbox" :class="{ checked: creditFree }">
            <text class="checkmark" v-if="creditFree">✓</text>
          </view>
          <text class="checkbox-label">微信分满550及以上免押</text>
        </view>
        
        <view class="info-row">
          <text class="label">商品库存</text>
          <text class="value">{{ stock }}</text>
        </view>
      </view>

      <!-- Tags Card -->
      <view class="card">
        <view class="card-title">商品标签</view>
        <view class="tags-container">
          <view class="tag">iPhone</view>
          <view class="tag">99新</view>
          <view class="tag">信用免押</view>
        </view>
      </view>

      <!-- Images Card -->
      <view class="card">
        <view class="card-title">商品图片</view>
        <view class="images-grid">
          <image 
            v-for="(img, index) in productImages" 
            :key="index" 
            :src="img" 
            class="grid-image" 
            mode="aspectFill"
            @click="handlePreviewImage(index, productImages)"
          />
        </view>
      </view>

      <!-- Specs Card -->
      <view class="card">
        <view class="card-title">商品规格</view>
        
        <view class="spec-row">
          <text class="spec-label">商品型号</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorModelOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>

        <view class="spec-row">
          <text class="spec-label">租赁方案</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorRentalOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>

        <view class="spec-row">
          <text class="spec-label">颜色</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorColorOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>

        <view class="spec-row">
          <text class="spec-label">内存</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorStorageOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>

        <view class="spec-row">
          <text class="spec-label">租期</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorPeriodOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>
      </view>

      <!-- Service & Policy Card -->
      <view class="card">
        <view class="card-title">服务与政策</view>
        
        <view class="info-row">
          <text class="label">配送信息</text>
          <text class="value">付款后24小时内发货</text>
        </view>
        
        <view class="info-row">
          <text class="label">归还政策</text>
          <text class="value">满180天归还包邮</text>
        </view>
        
        <view class="info-row">
          <text class="label">参数信息</text>
          <text class="value params-text">苹果 | iPhone17 pro | 全网通 | 256G、512G | 官方未公布 | 双卡双待 | 面容识别 | 2025年9月19日 | 120Hz | 6.3英寸 | 租赁服务设备零售机 | A19仿生芯片 | Type-C | 支持 | 国行</text>
        </view>
        
        <view class="info-row">
          <text class="label">服务内容</text>
          <text class="value">包邮</text>
        </view>
      </view>

    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { navigateBack } from "@/utils/router";
import { getSpuDetail, parseSpuDetailResponse } from "@/services/product";

const safeTop = ref(0);
const titleText = ref("");
const priceText = ref("");
const creditFree = ref(true); // Default checked as per screenshot
const depositAmount = ref(1234);
const stock = ref(1234);
const productImages = ref([]);

// Options for chips
const selectorModelOptions = ref([]);
const selectorRentalOptions = ref([]);
const selectorColorOptions = ref([]);
const selectorStorageOptions = ref([]);
const selectorPeriodOptions = ref([]);

const handleBack = () => {
  navigateBack();
};

const handlePreviewImage = (index, images) => {
  if (!images || images.length === 0) return
  uni.previewImage({
    current: index,
    urls: images
  })
}

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync();
  const safeArea = systemInfo.safeArea;
  if (safeArea) {
    safeTop.value = safeArea.top || systemInfo.statusBarHeight || 0;
  } else {
    safeTop.value = systemInfo.statusBarHeight || 0;
  }
});

onLoad(async (options) => {
  const productId = options.id || "";
  
  if (productId) {
    try {
      const resp = await getSpuDetail(productId);
      const detail = parseSpuDetailResponse(resp);
      if (detail) {
        titleText.value = detail.name || "Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新品上新";
        const daily = detail.dailyRent ?? detail.rentalPrice;
        priceText.value = daily != null ? `¥${daily}/天` : "¥5.21/天";
        depositAmount.value = Number(detail.deposit) || 1234;
        
        // Mock images if empty
        if (detail.images && detail.images.length > 0) {
          productImages.value = detail.images;
        } else {
          productImages.value = [
            '/static/images/iphone17.png',
            '/static/images/iphone17.png',
            '/static/images/iphone17.png',
            '/static/images/iphone17.png',
            '/static/images/iphone17.png'
          ];
        }

        const opt = detail.optionMap || {};
        const toOpts = (arr) => Array.from(arr || []).map(v => ({ label: v, value: v }));
        
        selectorColorOptions.value = detail.colorOptions?.length ? detail.colorOptions : (opt["颜色"] ? toOpts(opt["颜色"]) : [
          { label: '银色' }, { label: '星宇橙' }, { label: '深蓝色' }, { label: '随机颜色' }
        ]);
        
        selectorStorageOptions.value = detail.storageOptions?.length ? detail.storageOptions : (opt["内存"] ? toOpts(opt["内存"]) : [
          { label: '256G' }, { label: '512G' }, { label: '1TB' }
        ]);
        
        selectorModelOptions.value = detail.modelOptions?.length ? detail.modelOptions : [
          { label: 'iPhone17' }, { label: 'iPhone17 por' }, { label: 'iPhone17 por max' }
        ];
        
        selectorRentalOptions.value = detail.rentalOptions?.length ? detail.rentalOptions : [
          { label: '随租随还/随时购买' }, 
          { label: '到期可归还/续租/购买' },
          { label: '随租随还(1个月起)/随时购买' },
          { label: '随租随还(6个月起)/随时购买' }
        ];

        selectorPeriodOptions.value = detail.periodOptions?.length ? detail.periodOptions : [
          { label: '90天' }, { label: '180天' }, { label: '365天' }, { label: '400天' }
        ];
      }
    } catch (e) {
      // Fallback mock data if fetch fails
      setupMockData();
    }
  } else {
    setupMockData();
  }
});

const setupMockData = () => {
  titleText.value = "Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新品上新";
  priceText.value = "¥5.21/天";
  depositAmount.value = 1234;
  stock.value = 1234;
  productImages.value = [
    '/static/icons/iPhoneIcon.png',
    '/static/icons/iPhoneIcon.png',
    '/static/icons/iPhoneIcon.png',
    '/static/icons/iPhoneIcon.png',
    '/static/icons/iPhoneIcon.png'
  ];
  
  selectorModelOptions.value = [
    { label: 'iPhone17' }, { label: 'iPhone17 por' }, { label: 'iPhone17 por max' }
  ];
  selectorRentalOptions.value = [
    { label: '随租随还/随时购买' }, 
    { label: '到期可归还/续租/购买' },
    { label: '随租随还(1个月起)/随时购买' },
    { label: '随租随还(6个月起)/随时购买' }
  ];
  selectorColorOptions.value = [
    { label: '银色' }, { label: '星宇橙' }, { label: '深蓝色' }, { label: '随机颜色' }
  ];
  selectorStorageOptions.value = [
    { label: '256G' }, { label: '512G' }, { label: '1TB' }
  ];
  selectorPeriodOptions.value = [
    { label: '90天' }, { label: '180天' }, { label: '365天' }, { label: '400天' }
  ];
};
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f6f7;
}

.header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  z-index: 100;
  border-bottom: 1rpx solid #eee;
}

.nav-bar {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.back-btn {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 32px;
  color: #333;
  font-weight: 300;
}

.title {
  font-size: 17px;
  font-weight: 600;
  color: #333;
}

.content {
  padding: 20rpx;
  box-sizing: border-box;
  padding-bottom: 40rpx;
}

.card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 30rpx;
}

.info-row {
  display: flex;
  margin-bottom: 24rpx;
}

.info-row:last-child {
  margin-bottom: 0;
}

.label {
  width: 140rpx;
  font-size: 26rpx;
  color: #999;
  flex-shrink: 0;
}

.value {
  flex: 1;
  font-size: 26rpx;
  color: #333;
  line-height: 1.4;
}

.value.price {
  color: #333;
}

.checkbox-row {
  display: flex;
  align-items: center;
  margin-left: 140rpx; /* Align with value column */
}

.checkbox {
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid #333;
  border-radius: 4rpx;
  margin-right: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #333; /* Checked state */
}

.checkbox.checked {
  background-color: #333;
  border-color: #333;
}

.checkmark {
  color: #fff;
  font-size: 24rpx;
  line-height: 1;
}

.checkbox-label {
  font-size: 26rpx;
  color: #333;
}

/* Tags */
.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.tag {
  border: 1rpx solid #1890ff;
  color: #1890ff;
  font-size: 24rpx;
  padding: 6rpx 20rpx;
  border-radius: 8rpx;
}

/* Images Grid */
.images-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.grid-image {
  width: 100%;
  height: 200rpx;
  border-radius: 8rpx;
  background-color: #f0f0f0;
}

/* Specs */
.spec-row {
  display: flex;
  margin-bottom: 30rpx;
}

.spec-row:last-child {
  margin-bottom: 0;
}

.spec-label {
  width: 140rpx;
  font-size: 26rpx;
  color: #999;
  flex-shrink: 0;
  padding-top: 10rpx;
}

.chips-container {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.chip {
  border: 1rpx solid #1890ff;
  color: #1890ff;
  font-size: 24rpx;
  padding: 10rpx 24rpx;
  border-radius: 8rpx;
  background-color: #fff;
}

/* Params Text */
.params-text {
  font-size: 24rpx;
  color: #666;
  line-height: 1.6;
  text-align: justify;
}
</style>
