<template>
  <view class="category-page">
    <!-- 自定义导航栏 -->
    <view class="category-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="category-navbar-inner">
        <view class="category-navbar-placeholder"></view>
        <text class="category-navbar-title">分类</text>
        <view class="category-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 两栏布局容器 -->
    <view class="category-container">
      <!-- 左侧导航 -->
      <!-- 注意：不绑定 :scroll-into-view 或 :scroll-top，避免点击导航时触发自动滚动 -->
      <scroll-view
        class="left-nav"
        scroll-y
        :show-scrollbar="false"
        :enhanced="false"
      >
        <view
          v-for="(category, index) in categories"
          :key="category.id"
          :id="`nav-${index}`"
          class="nav-item"
          :class="{ 'nav-item-active': activeIndex === index }"
          @click="handleNavClick(index)"
        >
          <text class="nav-item-text">{{ category.name }}</text>
        </view>
      </scroll-view>

      <!-- 右侧内容 -->
      <scroll-view class="right-panel" scroll-y :show-scrollbar="false">
        <view
          v-if="currentCategory"
          class="content-section"
        >
          <view class="content-section-title">{{ currentCategory.title || currentCategory.name }}</view>
          <view class="content-grid">
            <view
              v-for="(item, itemIndex) in currentCategory.items"
              :key="item.id || itemIndex"
              class="grid-item"
              @click="handleItemClick(item, currentCategory)"
            >
              <view class="grid-item-image-wrapper">
                <image
                  :src="item.image || item.icon"
                  class="grid-item-image"
                  mode="aspectFit"
                />
              </view>
              <text class="grid-item-title">{{ item.name || item.title }}</text>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";

// 状态栏高度
const statusBarHeight = ref(0);

// 当前激活的分类索引
const activeIndex = ref(0);

// 当前显示的分类
const currentCategory = computed(() => {
  return categories.value[activeIndex.value] || null;
});

// 分类数据（mock，后续可从服务获取）
const categories = ref([
  {
    id: 1,
    name: "全新手机",
    title: "爆款品牌",
    items: [
      { id: 1, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "华为", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "小米", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "Samsung", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "vivo", image: "/static/brands/phone/vivo.png" },
      { id: 6, name: "oppo", image: "/static/brands/phone/oppo.png" },
      { id: 7, name: "魅族", image: "/static/brands/phone/meizu.png" },
      { id: 8, name: "荣耀", image: "/static/brands/phone/honor.png" },
      { id: 9, name: "红米", image: "/static/brands/phone/redmi.png" },
      { id: 10, name: "一加", image: "/static/brands/phone/iqoo.png" },
      { id: 11, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 12, name: "华为", image: "/static/brands/phone/huawei.png" },
      { id: 13, name: "小米", image: "/static/brands/phone/xiaomi.png" },
      { id: 14, name: "Samsung", image: "/static/brands/phone/samsung.png" },
      { id: 15, name: "vivo", image: "/static/brands/phone/vivo.png" },
      { id: 16, name: "oppo", image: "/static/brands/phone/oppo.png" },
      { id: 17, name: "魅族", image: "/static/brands/phone/meizu.png" },
      { id: 18, name: "荣耀", image: "/static/brands/phone/honor.png" },
      { id: 19, name: "红米", image: "/static/brands/phone/redmi.png" },
      { id: 20, name: "一加", image: "/static/brands/phone/iqoo.png" },
    ],
  },
  {
    id: 2,
    name: "二手手机",
    title: "爆款品牌",
    items: [
      { id: 1, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "华为", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "小米", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "Samsung", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "vivo", image: "/static/brands/phone/vivo.png" },
      { id: 6, name: "oppo", image: "/static/brands/phone/oppo.png" },
      { id: 7, name: "魅族", image: "/static/brands/phone/meizu.png" },
      { id: 8, name: "荣耀", image: "/static/brands/phone/honor.png" },
      { id: 9, name: "红米", image: "/static/brands/phone/redmi.png" },
      { id: 10, name: "一加", image: "/static/brands/phone/iqoo.png" },
      { id: 11, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 12, name: "华为", image: "/static/brands/phone/huawei.png" },
    ],
  },
  {
    id: 3,
    name: "摄影航拍",
    title: "爆款品牌",
    items: [
      { id: 1, name: "DJI", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "佳能", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "尼康", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "索尼", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "富士", image: "/static/brands/phone/vivo.png" },
      { id: 6, name: "GoPro", image: "/static/brands/phone/oppo.png" },
      { id: 7, name: "大疆", image: "/static/brands/phone/apple.png" },
      { id: 8, name: "佳能", image: "/static/brands/phone/huawei.png" },
      { id: 9, name: "尼康", image: "/static/brands/phone/xiaomi.png" },
      { id: 10, name: "索尼", image: "/static/brands/phone/samsung.png" },
    ],
  },
  {
    id: 4,
    name: "平板电脑",
    title: "爆款品牌",
    items: [
      { id: 1, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "华为", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "小米", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "Samsung", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 6, name: "华为", image: "/static/brands/phone/huawei.png" },
      { id: 7, name: "小米", image: "/static/brands/phone/xiaomi.png" },
      { id: 8, name: "Samsung", image: "/static/brands/phone/samsung.png" },
      { id: 9, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 10, name: "华为", image: "/static/brands/phone/huawei.png" },
    ],
  },
  {
    id: 5,
    name: "电脑设备",
    title: "爆款品牌",
    items: [
      { id: 1, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "联想", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "戴尔", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "HP", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 6, name: "联想", image: "/static/brands/phone/huawei.png" },
      { id: 7, name: "戴尔", image: "/static/brands/phone/xiaomi.png" },
      { id: 8, name: "HP", image: "/static/brands/phone/samsung.png" },
    ],
  },
  {
    id: 6,
    name: "直播设备",
    title: "爆款品牌",
    items: [
      { id: 1, name: "罗技", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "Blue", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "森海塞尔", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "罗技", image: "/static/brands/phone/apple.png" },
      { id: 5, name: "Blue", image: "/static/brands/phone/huawei.png" },
      { id: 6, name: "森海塞尔", image: "/static/brands/phone/xiaomi.png" },
    ],
  },
  {
    id: 7,
    name: "游戏装备",
    title: "爆款品牌",
    items: [
      { id: 1, name: "Nintendo", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "PlayStation", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "Xbox", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "Nintendo", image: "/static/brands/phone/apple.png" },
      { id: 5, name: "PlayStation", image: "/static/brands/phone/huawei.png" },
      { id: 6, name: "Xbox", image: "/static/brands/phone/xiaomi.png" },
    ],
  },
  {
    id: 8,
    name: "智能科技",
    title: "爆款品牌",
    items: [
      { id: 1, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "小米", image: "/static/brands/phone/xiaomi.png" },
      { id: 3, name: "华为", image: "/static/brands/phone/huawei.png" },
      { id: 4, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 5, name: "小米", image: "/static/brands/phone/xiaomi.png" },
      { id: 6, name: "华为", image: "/static/brands/phone/huawei.png" },
    ],
  },
  {
    id: 9,
    name: "耳机影音",
    title: "爆款品牌",
    items: [
      { id: 1, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "Sony", image: "/static/brands/phone/samsung.png" },
      { id: 3, name: "Bose", image: "/static/brands/phone/vivo.png" },
      { id: 4, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 5, name: "Sony", image: "/static/brands/phone/samsung.png" },
      { id: 6, name: "Bose", image: "/static/brands/phone/vivo.png" },
    ],
  },
  {
    id: 10,
    name: "手表饰品",
    title: "爆款品牌",
    items: [
      { id: 1, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "华为", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "小米", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "Apple", image: "/static/brands/phone/apple.png" },
      { id: 5, name: "华为", image: "/static/brands/phone/huawei.png" },
      { id: 6, name: "小米", image: "/static/brands/phone/xiaomi.png" },
      { id: 7, name: "Samsung", image: "/static/brands/phone/samsung.png" },
      { id: 8, name: "Apple", image: "/static/brands/phone/apple.png" },
    ],
  },
  {
    id: 11,
    name: "家电家纺",
    title: "爆款品牌",
    items: [
      { id: 1, name: "美的", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "格力", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "海尔", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "美的", image: "/static/brands/phone/apple.png" },
      { id: 5, name: "格力", image: "/static/brands/phone/huawei.png" },
      { id: 6, name: "海尔", image: "/static/brands/phone/xiaomi.png" },
    ],
  },
  {
    id: 12,
    name: "美妆个护",
    title: "爆款品牌",
    items: [
      { id: 1, name: "品牌A", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "品牌B", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "品牌C", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "品牌D", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "品牌E", image: "/static/brands/phone/vivo.png" },
      { id: 6, name: "品牌F", image: "/static/brands/phone/oppo.png" },
    ],
  },
  {
    id: 13,
    name: "旅行户外",
    title: "爆款品牌",
    items: [
      { id: 1, name: "品牌C", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "品牌D", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "品牌E", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "品牌F", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "品牌G", image: "/static/brands/phone/vivo.png" },
      { id: 6, name: "品牌H", image: "/static/brands/phone/oppo.png" },
    ],
  },
  {
    id: 14,
    name: "运动健身",
    title: "爆款品牌",
    items: [
      { id: 1, name: "品牌E", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "品牌F", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "品牌G", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "品牌H", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "品牌I", image: "/static/brands/phone/vivo.png" },
      { id: 6, name: "品牌J", image: "/static/brands/phone/oppo.png" },
      { id: 7, name: "品牌K", image: "/static/brands/phone/apple.png" },
      { id: 8, name: "品牌L", image: "/static/brands/phone/huawei.png" },
    ],
  },
  {
    id: 15,
    name: "汽车用品",
    title: "爆款品牌",
    items: [
      { id: 1, name: "品牌I", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "品牌J", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "品牌K", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "品牌L", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "品牌M", image: "/static/brands/phone/vivo.png" },
      { id: 6, name: "品牌N", image: "/static/brands/phone/oppo.png" },
      { id: 7, name: "品牌O", image: "/static/brands/phone/apple.png" },
      { id: 8, name: "品牌P", image: "/static/brands/phone/huawei.png" },
    ],
  },
  {
    id: 16,
    name: "母婴用品",
    title: "爆款品牌",
    items: [
      { id: 1, name: "品牌L", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "品牌M", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "品牌N", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "品牌O", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "品牌P", image: "/static/brands/phone/vivo.png" },
    ],
  },
  {
    id: 17,
    name: "宠物用品",
    title: "爆款品牌",
    items: [
      { id: 1, name: "品牌Q", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "品牌R", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "品牌S", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "品牌T", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "品牌U", image: "/static/brands/phone/vivo.png" },
      { id: 6, name: "品牌V", image: "/static/brands/phone/oppo.png" },
      { id: 7, name: "品牌W", image: "/static/brands/phone/apple.png" },
      { id: 8, name: "品牌X", image: "/static/brands/phone/huawei.png" },
    ],
  },
  {
    id: 18,
    name: "图书文具",
    title: "爆款品牌",
    items: [
      { id: 1, name: "品牌S", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "品牌T", image: "/static/brands/phone/huawei.png" },
      { id: 3, name: "品牌U", image: "/static/brands/phone/xiaomi.png" },
      { id: 4, name: "品牌V", image: "/static/brands/phone/samsung.png" },
      { id: 5, name: "品牌W", image: "/static/brands/phone/vivo.png" },
      { id: 6, name: "品牌X", image: "/static/brands/phone/oppo.png" },
      { id: 7, name: "品牌Y", image: "/static/brands/phone/apple.png" },
      { id: 8, name: "品牌Z", image: "/static/brands/phone/huawei.png" },
    ],
  },
]);

// 左侧导航点击
// 注意：只更新选中态（activeIndex），不触发左侧 scroll-view 自动滚动
// 如需滚动定位，请使用用户手动滚动，不要添加 :scroll-into-view、:scroll-top 或 scrollTo 等逻辑
const handleNavClick = (index) => {
  if (activeIndex.value === index) return;
  
  activeIndex.value = index;
  // 只更新选中态，不触发左侧自动滚动
};

// 处理item点击
const handleItemClick = (item, category) => {
  const categoryId = category?.id || ''
  const categoryName = category?.name || category?.title || '商品列表'
  const brandId = item?.id || ''
  const brandName = item?.name || item?.title || ''
  
  let url = '/pages-sub/product-list/index'
  const params = []
  if (categoryId) {
    params.push(`categoryId=${encodeURIComponent(categoryId)}`)
  }
  if (categoryName) {
    params.push(`categoryName=${encodeURIComponent(categoryName)}`)
  }
  if (brandId) {
    params.push(`brandId=${encodeURIComponent(brandId)}`)
  }
  if (brandName) {
    params.push(`brandName=${encodeURIComponent(brandName)}`)
  }
  if (params.length > 0) {
    url += '?' + params.join('&')
  }
  
  uni.navigateTo({
    url,
    fail() {
      uni.showToast({ title: '页面跳转失败', icon: 'none' })
    }
  })
};

// 初始化
onMounted(() => {
  // 获取状态栏高度
  try {
    const systemInfo = uni.getSystemInfoSync();
    statusBarHeight.value = systemInfo.statusBarHeight || 0;
  } catch (error) {
    statusBarHeight.value = 0;
  }
  
  // 初始化完成
});
</script>

<style lang="scss" scoped>
.category-page {
  width: 100%;
  height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  box-sizing: border-box;
}

// 自定义导航栏
.category-navbar {
  width: 100%;
  background-color: #ffffff;
  flex-shrink: 0;
}

.category-navbar-inner {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  position: relative;
}

.category-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18px;
  font-weight: 700;
  color: #323233;
  white-space: nowrap;
}

.category-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

// 两栏布局容器
.category-container {
  flex: 1;
  min-height: 0;
  display: flex;
  width: 100%;
  overflow: hidden;
  background-color: #f5f5f5;
}

// 左侧导航
.left-nav {
  width: 240rpx;
  flex-shrink: 0;
  background-color: #f5f5f5;
  height: 100%;
  min-height: 0;
  overflow: visible; // 允许水滴指示器向左侧露出，不被裁切
  /* 隐藏滚动条 */
  ::-webkit-scrollbar {
    display: none;
  }
  scrollbar-width: none;
}

.nav-item {
  position: relative;
  height: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 32rpx;
  cursor: pointer;
  transition: all 0.2s;
  background-color: transparent;
  border-radius: 24rpx 0 0 24rpx;
  margin-right: 16rpx;
  
  // 水滴/半圆指示器（贴着屏幕左边缘）
  &::before {
    content: '';
    position: absolute;
    left: -24rpx;
    top: 50%;
    transform: translateY(-50%);
    width: 40rpx;
    height: 40rpx;
    background-color: #ff6b35;
    border-radius: 999rpx;
    opacity: 0;
    transition: opacity 0.2s ease, transform 0.2s ease;
  }
}

.nav-item-active {
  background-color: #ffffff;
  margin-right: 0; // 选中项无缝抵拢右侧白底，消除灰缝
  
  .nav-item-text {
    color: #323233;
    font-weight: 700;
  }
  
  // 选中时显示水滴指示器
  &::before {
    opacity: 1;
  }
}

.nav-item-text {
  font-size: 32rpx;
  color: #7a7e83;
  line-height: 1.4;
  text-align: center;
  transition: color 0.2s;
  position: relative;
  z-index: 1;
}

// 右侧内容
.right-panel {
  flex: 1;
  min-height: 0;
  height: 100%;
  background-color: #ffffff;
  padding: 0 24rpx;
  /* 隐藏滚动条 */
  ::-webkit-scrollbar {
    display: none;
  }
  scrollbar-width: none;
}

.content-section {
  padding: 32rpx 0;
  
  &:first-child {
    padding-top: 24rpx;
  }
}

.content-section-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #323233;
  margin-bottom: 24rpx;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24rpx 16rpx;
}

.grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.grid-item-image-wrapper {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  background-color: #f7f8fa;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-bottom: 12rpx;
}

.grid-item-image {
  width: 100rpx;
  height: 100rpx;
}

.grid-item-title {
  font-size: 22rpx;
  color: #323233;
  text-align: center;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

// 响应式适配
// 小屏（<=360px）
@media (max-width: 360px) {
  .left-nav {
    width: 220rpx;
  }
  
  .nav-item {
    height: 92rpx;
    padding: 0 28rpx;
    font-size: 30rpx;
  }
  
  .content-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx 12rpx;
  }
  
  .grid-item-image-wrapper {
    width: 100rpx;
    height: 100rpx;
  }
  
  .grid-item-image {
    width: 80rpx;
    height: 80rpx;
  }
}

// 大屏（>=415px）
@media (min-width: 415px) {
  .left-nav {
    width: 260rpx;
  }
  
  .content-grid {
    gap: 28rpx 20rpx;
  }
  
  .grid-item-image-wrapper {
    width: 140rpx;
    height: 140rpx;
  }
  
  .grid-item-image {
    width: 120rpx;
    height: 120rpx;
  }
}

// 平板（>=768px）
@media (min-width: 768px) {
  .left-nav {
    width: 280rpx;
  }
  
  .content-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 32rpx 24rpx;
  }
  
  .grid-item-image-wrapper {
    width: 160rpx;
    height: 160rpx;
  }
  
  .grid-item-image {
    width: 140rpx;
    height: 140rpx;
  }
}
</style>
