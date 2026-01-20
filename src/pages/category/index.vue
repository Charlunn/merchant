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
      <scroll-view
        class="left-nav"
        scroll-y
        :scroll-into-view="leftIntoId"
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
          <view class="nav-item-indicator" v-if="activeIndex === index"></view>
          <text class="nav-item-text">{{ category.name }}</text>
        </view>
      </scroll-view>

      <!-- 右侧内容 -->
      <view class="right-panel">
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
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from "vue";

// 状态栏高度
const statusBarHeight = ref(0);

// 当前激活的分类索引
const activeIndex = ref(0);

// scroll-into-view 控制（仅用于左侧导航自动滚动）
const leftIntoId = ref("");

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
    ],
  },
  {
    id: 12,
    name: "美妆个护",
    title: "爆款品牌",
    items: [
      { id: 1, name: "品牌A", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "品牌B", image: "/static/brands/phone/huawei.png" },
    ],
  },
  {
    id: 13,
    name: "旅行户外",
    title: "爆款品牌",
    items: [
      { id: 1, name: "品牌C", image: "/static/brands/phone/apple.png" },
      { id: 2, name: "品牌D", image: "/static/brands/phone/huawei.png" },
    ],
  },
]);

// 左侧导航点击
const handleNavClick = (index) => {
  if (activeIndex.value === index) return;
  
  activeIndex.value = index;
  
  // 让左侧高亮项自动滚动到可视区
  nextTick(() => {
    leftIntoId.value = `nav-${index}`;
    // 清除scroll-into-view，避免下次点击无效
    setTimeout(() => {
      leftIntoId.value = "";
    }, 300);
  });
};

// 处理item点击
const handleItemClick = (item, category) => {
  console.log("点击分类项", item, category);
  // TODO: 跳转到对应分类的商品列表页
  // uni.navigateTo({
  //   url: `/pages-sub/product/list?categoryId=${category.id}&brandId=${item.id}`
  // });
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
  /* 减去tabbar高度，小程序tabbar高度约50px */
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
  display: flex;
  width: 100%;
  overflow: hidden;
  background-color: #f5f5f5;
}

// 左侧导航
.left-nav {
  width: 180rpx;
  flex-shrink: 0;
  background-color: #ffffff;
  height: 100%;
  /* 隐藏滚动条 */
  ::-webkit-scrollbar {
    display: none;
  }
  scrollbar-width: none;
}

.nav-item {
  position: relative;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16rpx;
  cursor: pointer;
  transition: color 0.2s;
}

.nav-item-active {
  .nav-item-text {
    color: #ff6b35;
    font-weight: 600;
  }
}

.nav-item-indicator {
  position: absolute;
  left: 24rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 12rpx;
  height: 12rpx;
  background-color: #ff6b35;
  border-radius: 50%;
}

.nav-item-text {
  font-size: 26rpx;
  color: #7a7e83;
  line-height: 1.4;
  text-align: center;
  transition: color 0.2s;
}

// 右侧内容
.right-panel {
  flex: 1;
  height: 100%;
  background-color: #ffffff;
  padding: 0 24rpx;
  overflow-y: auto;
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
    width: 170rpx;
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
    width: 200rpx;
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
    width: 240rpx;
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
