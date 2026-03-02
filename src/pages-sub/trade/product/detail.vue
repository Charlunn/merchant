<template>
  <view
    class="product-detail-page"
    :class="{ 'product-detail-page-locked': showSelector || showParamsModal }"
  >
    <view class="product-detail-swiper-container">
      <swiper
        class="product-detail-swiper"
        :style="{ height: swiperHeight + 'px' }"
        :indicator-dots="productImages.length > 1"
        indicator-color="rgba(255, 255, 255, 0.5)"
        indicator-active-color="#ffffff"
        :autoplay="false"
        :circular="true"
      >
        <swiper-item v-for="(image, index) in productImages" :key="index">
          <image
            :src="image"
            class="product-detail-swiper-image"
            :style="{ height: swiperHeight + 'px' }"
            mode="aspectFill"
            :lazy-load="false"
            @error="handleSwiperImageError"
            @load="handleSwiperImageLoad"
            @click="handlePreviewImage(index, productImages)"
          />
        </swiper-item>
      </swiper>

      <view class="product-detail-back" @click="handleBack">
        <text class="product-detail-back-icon">‹</text>
      </view>
    </view>

    <view class="product-detail-content-wrapper">
      <view class="product-detail-info-container">
        <view class="product-detail-price-card">
          <image
            src="/static/product/official-badge.png"
            class="product-detail-official-image"
            mode="aspectFit"
            @error="handleImageError"
          />
          <view class="product-detail-price-header">
            <view class="product-detail-price-left">
              <text class="product-detail-price-current">{{ priceText }}</text>
              <text v-if="originPriceText" class="product-detail-price-origin">{{ originPriceText }}</text>
            </view>
          </view>
          <view class="product-detail-price-content">
            <text class="product-detail-title">{{ titleText }}</text>
            <view class="product-detail-tags">
              <text class="product-detail-tag">99新</text>
              <text class="product-detail-tag">iPhone</text>
            </view>
            <view class="product-detail-deposit-row">
              <view v-if="creditFree" class="product-detail-deposit-tag">信用免押</view>
              <text v-if="depositText" class="product-detail-deposit-amount">{{ depositText }}</text>
            </view>
          </view>
        </view>

        <view class="product-detail-info-card">
          <view class="product-detail-info-item" @click="handleSelectClick">
            <text class="product-detail-info-label">选择</text>
            <view class="product-detail-info-right">
              <text class="product-detail-info-value">{{ selectedText }}</text>
              <view class="product-detail-info-expand">›</view>
            </view>
          </view>
          <view class="product-detail-info-item" @click="handleDeliveryClick">
            <text class="product-detail-info-label">配送</text>
            <view class="product-detail-info-right">
              <text class="product-detail-info-value">{{
                deliveryText
              }}</text>
              <text class="product-detail-info-arrow">›</text>
            </view>
          </view>
          <view class="product-detail-info-item">
            <text class="product-detail-info-label">归还</text>
            <view class="product-detail-info-right">
              <text class="product-detail-info-value">满180天归还包邮</text>
            </view>
          </view>
          <view class="product-detail-info-item" @click="handleParamsClick">
            <text class="product-detail-info-label">参数</text>
            <view class="product-detail-info-right">
              <text class="product-detail-info-value"
                >苹果 | iPhone17pormax | 全网通 | 25...</text
              >
              <text class="product-detail-info-arrow">›</text>
            </view>
          </view>
          <view class="product-detail-info-item">
            <text class="product-detail-info-label">服务</text>
            <view class="product-detail-info-right">
              <text class="product-detail-info-value">包邮</text>
            </view>
          </view>
        </view>

        <view class="product-detail-store-card">
          <view class="product-detail-store-left" @click="handleShopClick">
            <view class="product-detail-store-avatar">
              <image
                src="https://img.yzcdn.cn/vant/cat.jpeg"
                class="product-detail-store-logo"
                mode="aspectFill"
              />
            </view>
            <text class="product-detail-store-name">Apple产品影音数码专营店</text>
          </view>
          <view 
            class="product-detail-store-follow" 
            :class="{ 'product-detail-store-followed': isFollowed }"
            @click.stop="handleFollowClick"
          >
            {{ isFollowed ? '已收藏' : '收藏' }}
          </view>
        </view>

        <ProductReviewPreview :productId="productId" />

        <view class="product-detail-image-container">
          <image
            v-for="(img, index) in detailImages"
            :key="index"
            :src="img"
            class="product-detail-image-item"
            mode="widthFix"
            @click="handlePreviewDetailImage(index, detailImages)"
          />
        </view>
      </view>
    </view>

    <view class="product-detail-bottom-nav">
      <view class="product-detail-nav-left">
        <view class="product-detail-nav-item" @tap="handleNavHomeClick">
          <image
            src="/static/nav/home.png"
            class="product-detail-nav-icon"
            mode="aspectFit"
          />
          <text class="product-detail-nav-text">首页</text>
        </view>
        <view class="product-detail-nav-item" @tap="handleNavServiceClick">
          <image
            src="/static/nav/service.png"
            class="product-detail-nav-icon"
            mode="aspectFit"
          />
          <text class="product-detail-nav-text">客服</text>
        </view>
        <view class="product-detail-nav-item" @tap="handleNavFavoriteClick">
          <image
            :src="isProductFavorited ? '/static/nav/favorite_active.png' : '/static/nav/favorite.png'"
            class="product-detail-nav-icon"
            mode="aspectFit"
          />
          <text class="product-detail-nav-text">收藏</text>
        </view>
      </view>
      <view class="product-detail-nav-button" @tap="handleRentClick">去租赁</view>
    </view>

    <ProductSelector
      v-model:show="showSelector"
      :stock="999"
      :selected="selectedOptions"
      :spuId="productId"
      :modelOptions="selectorModelOptions"
      :rentalOptions="selectorRentalOptions"
      :colorOptions="selectorColorOptions"
      :storageOptions="selectorStorageOptions"
      :periodOptions="selectorPeriodOptions"
      :baseDailyRent="baseDailyRent"
      :depositAmount="depositAmount"
      :goodsName="titleText"
      :merchantId="shopId"
      :orderAddressText="orderAddressText"
      :defaultAddressText="defaultAddressText"
      @confirm="handleSelectorConfirm"
      @update:selected="selectedOptions = $event"
      @addressClick="goAddressPage"
    />

    <ProductParamsModal
      v-model:show="showParamsModal"
      :params="productParams"
      title="关键参数"
    />
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import { navigateBack, navigateTo } from "@/utils/router";
import ProductSelector from "@/components/business/ProductSelector.vue";
import ProductParamsModal from "@/components/business/ProductParamsModal.vue";
import ProductReviewPreview from "@/components/business/ProductReviewPreview.vue";
import { useAddressStore } from "@/store/address";
import { useShopStore } from "@/store/shop";
import { setWithTTL, getWithTTL } from "@/utils/native/storage";
import { getSpuDetail, parseSpuDetailResponse } from "@/services/product";

const addressStore = useAddressStore();
const shopStore = useShopStore();
const statusBarHeight = ref(0);
const safeTop = ref(0);
const productId = ref("");
const showSelector = ref(false);
const showParamsModal = ref(false);
const selectedOptions = ref(null);
const selectedAddress = ref(null); // 本单选择的地址信息（优先级最高）
const hasManualSelected = ref(false); // 用户是否手动选择过地址
const shopId = ref('1') // mock shopId，后续从商品数据中获取

// 使用 shop store 的收藏状态（响应式）
const isFollowed = computed(() => shopStore.isShopFavorited(shopId.value))
const isProductFavorited = ref(false) // 商品收藏状态（独立于店铺收藏）

const SWIPER_BASE_HEIGHT = 375;

const productImages = ref([]);

const detailImages = ref([]);

const titleText = ref("");
const priceText = ref("");
const originPriceText = ref("");
const creditFree = ref(false);
const depositText = ref("");
const depositAmount = ref(0);

const baseDailyRent = ref(0);
const selectorColorOptions = ref([]);
const selectorStorageOptions = ref([]);
const selectorModelOptions = ref([]);
const selectorPeriodOptions = ref([]);
const selectorRentalOptions = ref([]);

const swiperHeight = computed(() => {
  return SWIPER_BASE_HEIGHT + safeTop.value;
});

const selectedText = computed(() => {
  const rental =
    selectedOptions.value?.rental ||
    selectorRentalOptions.value?.[0]?.label ||
    selectorRentalOptions.value?.[0]?.value ||
    "";
  const color =
    selectedOptions.value?.color ||
    selectorColorOptions.value?.[0]?.label ||
    selectorColorOptions.value?.[0]?.value ||
    "";
  if (!rental && !color) return "请选择";
  const left = rental || "";
  const right = color || "";
  return `${left}; ${right ? `${right}...` : '...'}`;
});

// 从地址中提取省市区文本
const extractProvinceCityDistrict = (address) => {
  // 优先使用结构化字段拼接：province + city + district（存在什么拼什么）
  if (address?.province || address?.city || address?.district) {
    return [address.province, address.city, address.district].filter(Boolean).join(" ");
  }
  // 兜底：从 fullRegion 提取
  if (address?.fullRegion) {
    // fullRegion 可能已经是完整省市区格式，直接返回（必要时简单清理空格）
    return address.fullRegion.replace(/\s+/g, " ").trim();
  }
  // 兜底：从 addressText/address 字符串用正则提取
  if (address?.addressText || address?.address) {
    const addrStr = address.addressText || address.address;
    const match = addrStr.match(/(.+?(省|自治区|特别行政区|市))(.+?市)?(.+?(区|县|旗))/);
    if (match) {
      // match[1] 省, match[3] 市（可选）, match[4] 区县旗
      const parts = [match[1], match[3], match[4]].filter(Boolean);
      return parts.join(" ");
    }
  }
  return null;
};

const deliveryCityDistrictText = computed(() => {
  // 优先级1：用户刚选择的地址
  if (selectedAddress.value) {
    const regionText = extractProvinceCityDistrict(selectedAddress.value);
    if (regionText) {
      return regionText;
    }
  }
  
  // 优先级2：默认地址兜底
  const defaultAddress = addressStore.getDefaultAddress();
  if (defaultAddress) {
    const regionText = extractProvinceCityDistrict(defaultAddress);
    if (regionText) {
      return regionText;
    }
  }
  
  // 优先级3：无地址提示
  return "请选择配送地址";
});

const deliveryText = computed(() => {
  const cityDistrict = deliveryCityDistrictText.value;
  if (cityDistrict === "请选择配送地址") {
    return cityDistrict;
  }
  return `${cityDistrict}, 付款后24小时内`;
});

// ProductSelector 弹窗内的本单地址展示文本
const orderAddressText = computed(() => {
  // 若用户已手动选择地址，提取省市区/地址文本
  if (hasManualSelected.value && selectedAddress.value) {
    const regionText = extractProvinceCityDistrict(selectedAddress.value);
    if (regionText) {
      return regionText;
    }
    // 兜底：使用完整地址文本
    const addressText = selectedAddress.value.addressText || selectedAddress.value.fullRegion || selectedAddress.value.address;
    return addressText || "";
  }
  return "";
});

// ProductSelector 弹窗内的默认地址展示文本
const defaultAddressText = computed(() => {
  // 从 addressStore 获取默认地址并提取省市区文本
  const defaultAddress = addressStore.getDefaultAddress();
  if (defaultAddress) {
    const regionText = extractProvinceCityDistrict(defaultAddress);
    if (regionText) {
      return regionText;
    }
    // 兜底：使用完整地址文本
    const addressText = defaultAddress.detail 
      ? [defaultAddress.province, defaultAddress.city, defaultAddress.district, defaultAddress.detail].filter(Boolean).join(" ")
      : (defaultAddress.address || "");
    return addressText || "";
  }
  return "";
});

const handleBack = () => {
  navigateBack();
};

// const handleImageError = (e) => {
//   console.error("图片加载失败:", e);
// };

// const handleSwiperImageError = (e) => {
//   console.error("轮播图加载失败:", e);
// };

// const handleSwiperImageLoad = (e) => {
//   console.log("轮播图加载成功");
// };

const handleSelectClick = () => {
  showSelector.value = true;
};

const handleRentClick = () => {
  // 点击"去租赁"按钮，打开选择器弹窗
  showSelector.value = true;
};

const handleSelectorConfirm = (result) => {
  selectedOptions.value = result;
  // console.log("选择结果:", result);
  
  // 持久化保存选择结果（按 productId）
  if (productId.value) {
    const storageKey = `product_selector_${productId.value}`;
    setWithTTL(storageKey, result, 100 * 365 * 24 * 60 * 60 * 1000); // 100年永久存储
  }
};

const handleDeliveryClick = () => {
  navigateTo("/pages-sub/trade/address/index", { from: "product-detail" });
};

const handleParamsClick = () => {
  showParamsModal.value = true;
};

const handleShopClick = () => {
  navigateTo('/pages-sub/ops/shop/index', { shopId: shopId.value })
}

const handleFollowClick = async () => {
  const newState = await shopStore.toggleFavorite(shopId.value)
  uni.showToast({
    title: newState ? '已收藏' : '已取消收藏',
    icon: 'none'
  })
}

// 预览轮播图
const handlePreviewImage = (index, images) => {
  if (!images || images.length === 0) return
  uni.previewImage({
    current: index,
    urls: images
  })
}

// 预览详情图片
const handlePreviewDetailImage = (index, images) => {
  if (!images || images.length === 0) return
  uni.previewImage({
    current: index,
    urls: images
  })
}

// 底部导航栏点击事件
const handleNavHomeClick = () => {
  // console.log('点击首页')
  // 首页是 tabBar 页面，需要使用 switchTab
  uni.switchTab({
    url: '/pages/home/index'
  })
}

const handleNavServiceClick = () => {
  // console.log('点击客服')
  // 跳转到消息页的客服聊天页
  navigateTo('/pages-sub/user/chat/index', {
    shopName: '客服',
    shopId: shopId.value
  })
}

const handleNavFavoriteClick = () => {
  // console.log('点击收藏，当前状态:', isProductFavorited.value)
  // 切换商品收藏状态
  isProductFavorited.value = !isProductFavorited.value
  uni.showToast({
    title: isProductFavorited.value ? '已收藏商品' : '已取消收藏',
    icon: 'none'
  })
}

// 计算属性：商品参数列表（来源于接口 attributes）
const attrs = ref([]);
const productParams = computed(() => {
  if (!attrs.value || attrs.value.length === 0) return [];
  return attrs.value.map(a => ({ label: a.attrName || "", value: a.attrValue || "" }));
});

// ProductSelector 内地址点击跳转
const goAddressPage = () => {
  navigateTo("/pages-sub/trade/address/index", { from: "product-detail" });
};

// 监听地址选择事件（本单选择地址，不影响默认地址）
const handleAddressSelected = (addressInfo) => {
  selectedAddress.value = addressInfo;
  hasManualSelected.value = true;
  
  // 同时更新 selectedOptions 中的地址信息（用于 ProductSelector 回显）
  if (!selectedOptions.value) {
    selectedOptions.value = {};
  }
  selectedOptions.value.addressId = addressInfo.id;
  selectedOptions.value.addressText = addressInfo.addressText || addressInfo.fullRegion || addressInfo.address;
  
  // 持久化保存本单地址（独立存储，不影响默认地址）
  if (productId.value) {
    const orderAddressKey = `order_address_${productId.value}`;
    setWithTTL(orderAddressKey, addressInfo, 100 * 365 * 24 * 60 * 60 * 1000);
  }
  
  // 持久化保存更新后的 selectedOptions
  if (productId.value) {
    const storageKey = `product_selector_${productId.value}`;
    setWithTTL(storageKey, selectedOptions.value, 100 * 365 * 24 * 60 * 60 * 1000);
  }
};

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync();
  statusBarHeight.value = systemInfo.statusBarHeight || 0;

  const safeArea = systemInfo.safeArea;
  if (safeArea) {
    safeTop.value = safeArea.top || systemInfo.statusBarHeight || 0;
  } else {
    safeTop.value = systemInfo.statusBarHeight || 0;
  }

  // 监听地址选择事件（先 off 防止重复监听）
  uni.$off("addressSelected", handleAddressSelected);
  uni.$on("addressSelected", handleAddressSelected);
});

onShow(async () => {
  // 加载店铺收藏状态
  await shopStore.loadFavoriteShops()
  
  // 每次显示页面时，如果用户没有手动选择过地址，尝试加载默认地址
  // 若已选择本单地址，也允许刷新默认地址（但不覆盖本单地址）
  if (!hasManualSelected.value) {
    await addressStore.loadAddresses();
  } else {
    // 即使已选择本单地址，也刷新默认地址（用于切换默认后更新显示）
    await addressStore.loadAddresses();
  }
});

onUnmounted(() => {
  // 移除事件监听
  uni.$off("addressSelected", handleAddressSelected);
});

onLoad(async (options) => {
  productId.value = options.id || "";

  // 加载商品详情
  if (productId.value) {
    try {
      const resp = await getSpuDetail(productId.value);
      const detail = parseSpuDetailResponse(resp);
      if (detail) {
        titleText.value = detail.name || "";
        const daily = detail.dailyRent ?? detail.rentalPrice;
        priceText.value = daily != null ? `¥${daily}/天` : "";
        baseDailyRent.value = Number(daily) || 0;
        originPriceText.value = detail.originalPrice != null ? `¥${detail.originalPrice}/天` : "";
        creditFree.value = !!detail.creditFree;
        depositAmount.value = Number(detail.deposit) || 0;
        depositText.value = detail.deposit != null ? `商品押金 ¥${depositAmount.value}` : "";
        productImages.value = detail.images || [];
        detailImages.value = detail.images || [];
        attrs.value = detail.attributes || [];
        // 规格选项映射到选择器
        const opt = detail.optionMap || {};
        const toOpts = (arr) => Array.from(arr || []).map(v => ({ label: v, value: v }));
        selectorColorOptions.value = detail.colorOptions?.length ? detail.colorOptions : toOpts(opt["颜色"]);
        selectorStorageOptions.value = detail.storageOptions?.length ? detail.storageOptions : toOpts(opt["内存"]);
        selectorModelOptions.value = detail.modelOptions || [];
        selectorPeriodOptions.value = detail.periodOptions || [];
        selectorRentalOptions.value = detail.rentalOptions || [];
        if (detail.merchantId) {
          shopId.value = String(detail.merchantId)
        }
      }
    } catch (e) {
      // ignore
    }
  }
  // 设置默认选项，避免显示 undefined
  if (!selectedOptions.value) {
    selectedOptions.value = {
      rental: selectorRentalOptions.value?.[0]?.value,
      color: selectorColorOptions.value?.[0]?.value,
      model: selectorModelOptions.value?.[0]?.value,
      storage: selectorStorageOptions.value?.[0]?.value,
      period: (selectorPeriodOptions.value.find(opt => opt.value !== 'custom') || selectorPeriodOptions.value?.[0])?.value,
    };
  }

  // 加载本单地址（如果存在）
  if (productId.value) {
    const orderAddressKey = `order_address_${productId.value}`;
    const savedOrderAddress = await getWithTTL(orderAddressKey);
    if (savedOrderAddress) {
      selectedAddress.value = savedOrderAddress;
      hasManualSelected.value = true;
    }
  }

  // 加载上次保存的选择结果
  if (productId.value) {
    const storageKey = `product_selector_${productId.value}`;
    const saved = await getWithTTL(storageKey);
    if (saved) {
      selectedOptions.value = saved;
      // 如果 selectedOptions 中有地址信息，但本单地址未加载，则同步
      if (saved.addressId && !selectedAddress.value) {
        selectedAddress.value = {
          id: saved.addressId,
          addressText: saved.addressText,
        };
        hasManualSelected.value = true;
      }
    }
  }

  uni.hideNavigationBarLoading();
  uni.setNavigationBarTitle({ title: "" });
  uni.setNavigationBarColor({
    frontColor: "#ffffff",
    backgroundColor: "#00000000",
    animation: {
      duration: 0,
      timingFunc: "easeIn",
    },
  });
});

</script>

<style lang="scss" scoped>
.product-detail-page {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.product-detail-page-locked {
  overflow: hidden;
  position: fixed;
  width: 100%;
  height: 100vh;
}

.product-detail-swiper-container {
  width: 100%;
  position: relative;
  z-index: 1;
  margin-top: calc(-1 * env(safe-area-inset-top));
  padding-top: env(safe-area-inset-top);
}

.product-detail-swiper {
  width: 100%;
  position: relative;
}

.product-detail-swiper-image {
  width: 100%;
  background-color: #f5f5f5;
  cursor: pointer;
}

.product-detail-back {
  position: absolute;
  left: 0;
  top: calc(env(safe-area-inset-top, 0px) + 40px);
  width: 72px;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.product-detail-back-icon {
  font-size: 50px;
  color: #333333;
  line-height: 72px;
  font-weight: 300;
}

.product-detail-content-wrapper {
  margin-top: 16px;
  padding: 0 16px;
  padding-bottom: 140px;
  position: relative;
  z-index: 1;
}

.product-detail-info-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.product-detail-price-card {
  width: 100%;
  background-color: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
}

.product-detail-price-header {
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  padding: 25px 16px 16px 16px;
  padding-right: 170px;
  background: linear-gradient(180deg, #fd644f 0%, #f28e26 100%);
  border-radius: 16px;
  min-height: 100px;
}

.product-detail-price-left {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.product-detail-price-current {
  font-size: 26px;
  color: #ffffff;
  font-weight: 500;
  line-height: 1.2;
}

.product-detail-price-origin {
  font-size: 14px;
  color: #ffffff;
  text-decoration: line-through;
  opacity: 0.8;
}

.product-detail-official-image {
  position: absolute;
  top: -20px;
  right: 20px;
  height: 120px;
  width: auto;
  max-width: 200px;
  min-width: 140px;
  z-index: 10;
  display: block;
  border-radius: 0 16px 0 0;
}

.product-detail-price-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: -20px;
  background-color: #ffffff;
  border-radius: 16px;
  position: relative;
  z-index: 5;
}

.product-detail-title {
  font-size: 20px;
  color: #323233;
  line-height: 1.5;
}

.product-detail-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.product-detail-tag {
  font-size: 14px;
  font-weight: 500;
  color: #ff6b35;
  border: none;
  border-radius: 999px;
  padding: 6px 12px;
  background-color: #ffe9d6;
}

.product-detail-deposit-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-detail-deposit-tag {
  font-size: 14px;
  color: #ffffff;
  background-color: #ff6b35;
  border-radius: 10px;
  padding: 2px 10px;
}

.product-detail-deposit-amount {
  font-size: 14px;
  color: #969799;
}

.product-detail-info-card {
  width: 100%;
  background-color: #ffffff;
  border-radius: 16px;
  padding: 0 16px;
}

.product-detail-info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.product-detail-info-item:last-child {
  border-bottom: none;
}

.product-detail-info-label {
  font-size: 14px;
  color: #969799;
  flex-shrink: 0;
  width: 60px;
}

.product-detail-info-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  justify-content: flex-start;
}

.product-detail-info-value {
  font-size: 14px;
  color: #323233;
  text-align: left;
  flex: 1;
}

.product-detail-info-arrow {
  font-size: 20px;
  color: #c8c9cc;
  flex-shrink: 0;
}

.product-detail-info-expand {
  font-size: 20px;
  color: #c8c9cc;
  flex-shrink: 0;
}

.product-detail-store-card {
  width: 100%;
  background-color: #ffffff;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.product-detail-store-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.product-detail-store-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #e8f4ff;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 4px;
  position: relative;
  flex-shrink: 0;
}

.product-detail-store-logo {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  flex-shrink: 0;
}

.product-detail-store-badge {
  position: absolute;
  right: 2px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
}

.product-detail-store-badge-en {
  font-size: 7px;
  color: #323233;
  writing-mode: vertical-rl;
  text-orientation: upright;
  line-height: 1;
  letter-spacing: -0.5px;
}

.product-detail-store-badge-cn {
  font-size: 7px;
  color: #323233;
  writing-mode: vertical-rl;
  text-orientation: upright;
  line-height: 1;
  letter-spacing: -0.5px;
}

.product-detail-store-name {
  font-size: 14px;
  color: #323233;
  flex: 1;
}

.product-detail-store-follow {
  // 统一按钮宽度：以"已收藏"状态为准（固定宽度，避免切换时抖动）
  min-width: 88px; // 确保"已收藏"和"收藏"按钮宽度一致
  padding: 8px 20px;
  background-color: #ff6b35;
  color: #ffffff;
  border-radius: 20px;
  font-size: 14px;
  flex-shrink: 0;
  cursor: pointer;
  text-align: center;
  box-sizing: border-box;

  &.product-detail-store-followed {
    background-color: #f0f0f0;
    color: #969799;
  }
}

.product-detail-image-container {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.product-detail-image-item {
  width: 100%;
  display: block;
  cursor: pointer;
}

.product-detail-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  width: 100%;
  background-color: #ffffff;
  padding: 12px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.08);
  z-index: 100;
}

.product-detail-nav-left {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
}

.product-detail-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.product-detail-nav-icon {
  width: 20px;
  height: 20px;
}

.product-detail-nav-text {
  font-size: 12px;
  color: #323233;
}

.product-detail-nav-button {
  padding: 12px 40px;
  background-color: #ff6b35;
  color: #ffffff;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 500;
  flex-shrink: 0;
}
</style>
