/** * 热租榜单区块组件 * 职责：展示热租榜单头部 + 横向滑动的商品卡片列表 *
使用者：首页 */
<template>
  <view class="hot-rank-tabs-block">
    <!-- 头部：左侧 HOT 图标 + 标题贴图 + 右侧导航 -->
    <view class="hot-rank-header">
      <view class="hot-rank-title-wrap">
        <image
          src="/static/icons/hot.png"
          class="hot-rank-hot-icon"
          mode="aspectFit"
        />
        <image
          src="/static/icons/list.png"
          class="hot-rank-title-image"
          mode="aspectFit"
        />
      </view>

      <view class="hot-rank-divider"></view>

      <!-- 右侧导航：横向滚动，视窗只显示约两个半 -->
      <scroll-view scroll-x class="hot-rank-nav-scroll" show-scrollbar="false">
        <view class="hot-rank-nav">
          <view
            v-for="(tab, index) in tabs"
            :key="tab.key"
            class="hot-rank-nav-item"
            :class="{ 'hot-rank-nav-item-active': index === activeIndex }"
            @click="handleTabClick(index)"
          >
            <text class="hot-rank-nav-text">{{ tab.label }}</text>
            <view
              v-if="index === activeIndex"
              class="hot-rank-nav-underline"
            ></view>
          </view>
        </view>
      </scroll-view>
    </view>
    
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <text>加载中...</text>
    </view>

    <!-- 错误状态 -->
    <view v-else-if="error" class="error-container">
      <text>{{ error }}</text>
      <button @click="fetchBrandHotSpu">重试</button>
    </view>


    <!-- 横向滑动商品卡片列表 -->
    <scroll-view
      scroll-x
      class="hot-rank-cards-scroll"
      :scroll-left="isProgrammaticScroll ? programScrollLeft : undefined"
      :scroll-with-animation="isProgrammaticScroll"
      show-scrollbar="false"
      @scroll="handleScroll"
      @touchstart="handleTouchStart"
      @touchend="handleTouchEnd"
      @touchcancel="handleTouchEnd"
    >
      <view class="hot-rank-cards">
        <view
          v-for="card in currentCards"
          :key="card.id"
          class="hot-rank-card"
          @click="handleCardClick(card)"
        >
          <image
            :src="card.image || '/static/icons/placeholder.png'"
            class="hot-rank-card-image"
            mode="aspectFill"
            :lazy-load="true"
            @error="handleImageError"
          />
          <view class="hot-rank-card-info">
            <text class="hot-rank-card-title">{{ card.title }}</text>
            <view class="hot-rank-card-price-row">
              <text class="hot-rank-card-price">{{ card.price }}</text>
              <text class="hot-rank-card-origin">{{ card.originPrice }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>

  <!-- 商品流区 -->
  <view class="product-feed-block">
    <view class="product-feed-container">
      <view class="product-feed-column product-feed-column-left">
        <view class="product-feed-left-wrapper">
          <CarouselCard
            class="product-feed-carousel"
            :posters="carouselPosters"
            :autoplay="true"
            :interval="3000"
            @click="handleCarouselClick"
          />
          <view class="product-feed-left-cards">
            <FeedProductCard
              v-for="(product, index) in leftProducts"
              :key="product.id || index"
              :product="product"
            />
          </view>
        </view>
      </view>
      <view class="product-feed-column product-feed-column-right">
        <FeedProductCard
          v-for="(product, index) in rightProducts"
          :key="product.id || index"
          :product="product"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, nextTick, computed } from "vue";
import { navigateTo } from "@/utils/router";
import CarouselCard from "@/components/business/CarouselCard.vue";
import FeedProductCard from "@/components/business/FeedProductCard.vue";
import { getBrandHotSpu } from "@/services/product.js";

// 导航标签（后续可由接口返回）
const tabs = ref([
  { key: "hot", label: "热租榜单" },
  { key: "popular", label: "爆款人气榜" },
  { key: "phone", label: "手机热租榜" },
  { key: "computer", label: "电脑热租榜" },
]);
// 加载状态
const loading = ref(false)
// 错误状态
const error = ref(null)
// 接口返回的原始数据
const hotSpuData = ref(null)

const activeIndex = ref(0);

const isUserDragging = ref(false);
const isProgrammaticScroll = ref(false);
const programScrollLeft = ref(0);

let scrollEndTimer = null;
let dragEndTimer = null;

// 占位图片地址（每个导航一个）
const placeholderImages = {
  hot: "https://img.yzcdn.cn/vant/ipad.jpeg",
  popular: "https://img.yzcdn.cn/vant/cat.jpeg",
  phone: "https://img.yzcdn.cn/vant/cat.jpeg",
  computer: "https://img.yzcdn.cn/vant/cat.jpeg",
};

// 图片加载错误处理
const handleImageError = (e) => {
  // 静默处理
};

// 获取品牌热租商品数据
const fetchBrandHotSpu = async () => {
  try {
    loading.value = true
    error.value = null
    
    // 构建请求参数（根据接口文档确定）
    const params = {
      
    }
    
    // 调用 API
    const response = await getBrandHotSpu(params)
    
    console.log('品牌热租商品数据:', response)
    // 保存原始数据
    hotSpuData.value = response
    
    // 处理数据，转换为组件需要的格式
    processHotSpuData(response)
    
  } catch (err) {
    console.error('获取品牌热租商品失败:', err)
    error.value = '获取数据失败，请重试'
  } finally {
    loading.value = false
  }
}

// 处理接口返回的数据
const processHotSpuData = (response) => {
  // 假设接口返回格式如下：
  // {
  //   code: 200,
  //   msg: "查询成功",
  //   data: {
  //     hot: [...], // 热租榜单数据
  //     popular: [...], // 爆款人气榜数据
  //     phone: [...], // 手机热租榜数据
  //     computer: [...] // 电脑热租榜数据
  //   }
  // }
  
  if (response.code === 200 && response.data) {
    const data = response.data
    
    // 遍历每个标签页，处理对应的数据
    tabs.value.forEach(tab => {
      const tabKey = tab.key
      const tabData = data[tabKey] || []
      
      // 将接口数据转换为卡片格式
      cardsByTab[tabKey] = tabData.map((item, index) => ({
        id: item.id || `${tabKey}-${index}`,
        image: item.mainImage || item.image || '/static/icons/placeholder.png',
        title: item.name || item.title || '商品名称',
        price: `¥ ${item.dailyRent || item.price}/天`,
        originPrice: item.originalPrice ? `¥ ${item.originalPrice}/天` : ''
      }))
    })
    
    // 更新当前显示的卡片
    updateCurrentCards()
  }
}

// 根据图片地址生成 6 张卡片
const createCards = (image, tabKey) => {
  return Array.from({ length: 6 }).map((_, index) => ({
    id: `${tabKey}-${index}`,
    image,
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  }));
};

// 每个导航对应的卡片列表（静态生成，避免滚动时重建）
const cardsByTab = {
  hot: createCards(placeholderImages.hot, "hot"),
  popular: createCards(placeholderImages.popular, "popular"),
  phone: createCards(placeholderImages.phone, "phone"),
  computer: createCards(placeholderImages.computer, "computer"),
};

// 当前导航下的卡片（使用 ref 避免 computed 在滚动时重建）
const currentCards = ref(cardsByTab.hot);

// 轮播图数据
const carouselPosters = ref([
  { image: "https://img.yzcdn.cn/vant/ipad.jpeg", link: "" },
  { image: "https://img.yzcdn.cn/vant/cat.jpeg", link: "" },
  { image: "https://img.yzcdn.cn/vant/ipad.jpeg", link: "" },
]);

// 商品流数据（左侧和右侧）
const feedProducts = ref([
  {
    id: "feed-1",
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-2",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-3",
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-4",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-5",
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-6",
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-7",
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-8",
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-9",
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-10",
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-11",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-12",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-13",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-14",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-15",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-16",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-17",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
  {
    id: "feed-18",
    image: "https://img.yzcdn.cn/vant/cat.jpeg",
    title: "全新 iPhone17 Pro 首月低至 5.21 元/天",
    price: "¥ 5.21/天",
    originPrice: "¥ 9.22/天",
  },
]);

// 左侧商品列表（轮播下面的，索引为奇数：1, 3, 5, 7...）
const leftProducts = computed(() => {
  return feedProducts.value.filter((_, index) => index % 2 === 1);
});

// 右侧商品列表（索引为偶数：0, 2, 4, 6...）
const rightProducts = computed(() => {
  return feedProducts.value.filter((_, index) => index % 2 === 0);
});

// 处理轮播图点击
const handleCarouselClick = (poster) => {
  if (poster.link) {
    navigateTo(poster.link);
  }
};

// 切换标签时更新卡片列表
const updateCurrentCards = () => {
  const tab = tabs.value[activeIndex.value];
  if (tab && cardsByTab[tab.key]) {
    currentCards.value = cardsByTab[tab.key];
  }
};

// 处理触摸开始
const handleTouchStart = () => {
  isUserDragging.value = true;
  if (dragEndTimer) {
    clearTimeout(dragEndTimer);
    dragEndTimer = null;
  }
  if (scrollEndTimer) {
    clearTimeout(scrollEndTimer);
    scrollEndTimer = null;
  }
};

// 处理触摸结束
const handleTouchEnd = () => {
  // 延迟释放拖拽锁，等待惯性滚动结束
  dragEndTimer = setTimeout(() => {
    isUserDragging.value = false;
  }, 100);
};

// 处理商品列表滚动事件
const handleScroll = (e) => {
  // 滚动中清除定时器
  if (scrollEndTimer) {
    clearTimeout(scrollEndTimer);
  }
  // 用户滚动时，禁止程序回写
  if (isUserDragging.value || isProgrammaticScroll.value) {
    return;
  }
};

// 切换 tab 时程序性滚动到第一张
const scrollToStartByTabChange = async () => {
  isProgrammaticScroll.value = true;
  programScrollLeft.value = 0;
  await nextTick();
  setTimeout(() => {
    isProgrammaticScroll.value = false;
  }, 120);
};

// 处理导航标签点击
const handleTabClick = (index) => {
  if (activeIndex.value === index) {
    return;
  }
  activeIndex.value = index;
  updateCurrentCards();
  scrollToStartByTabChange();
};

// 处理商品卡片点击
const handleCardClick = (card) => {
  navigateTo("/pages-sub/trade/product/detail", {
    id: card.id,
    image: card.image || "",
  });
};

onMounted(() => {
  updateCurrentCards();
  // 调用 API 获取数据
  fetchBrandHotSpu()
});
</script>

<style lang="scss" scoped>
.hot-rank-tabs-block {
  position: relative;
  z-index: 1;
  margin: var(--sp-md, 16px);
  margin-top: 40px;
  margin-bottom: 24px;
  background: linear-gradient(180deg, #ffe9d6 0%, #ffffff 40%);
  border-radius: 16px;
  padding: var(--sp-md, 16px);
  padding-bottom: var(--sp-sm, 8px);
  min-height: 280px;

  // 小屏手机：调整间距
  @media (max-width: 375px) {
    margin-top: 24px;
  }

  // 中等屏幕（iPhone 12/13等）
  @media (min-width: 376px) and (max-width: 414px) {
    margin-top: 24px;
  }

  // 大屏手机（iPhone Pro Max等）
  @media (min-width: 415px) and (max-width: 767px) {
    margin-top: 16px;
  }

  // iPad 机型：根据背景图高度调整
  @media (min-width: 768px) and (max-width: 1024px) {
    // iPad (768 x 1024)
    margin-top: 24px;
  }

  @media (min-width: 834px) and (max-width: 1112px) {
    // iPad Pro 10.5-inch (834 x 1112)
    margin-top: 24px;
  }

  @media (min-width: 1024px) {
    // iPad Pro 12.9-inch (1024 x 1366) 及更大
    margin-top: 24px;
  }
}

.hot-rank-header {
  display: flex;
  align-items: center;
  margin-bottom: var(--sp-md, 16px);
}

.hot-rank-title-wrap {
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
  flex-shrink: 0;
}

.hot-rank-hot-icon {
  width: 20px;
  height: 20px;
}

.hot-rank-title-image {
  height: 24px;
  width: 80px;
}

.hot-rank-divider {
  width: 2px; // 加粗，从1px改为2px
  height: 20px;
  background-color: rgba(0, 0, 0, 0.22); // 加深颜色，让分割线更明显
  margin: 0 var(--sp-md, 16px);
}

.hot-rank-nav-scroll {
  flex: 1;
  overflow: hidden;
}

.hot-rank-nav {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: var(--sp-sm, 12px);
  padding-right: var(--sp-sm, 8px);
}

.hot-rank-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  min-width: 60px; /* 控制单个导航宽度，使视窗大约显示两个半 */
  min-height: 31px;
  position: relative;
}

.hot-rank-nav-text {
  font-size: var(--fs-sm, 15px);
  font-weight: var(--fw-medium, 600);
  color: var(--c-text-secondary, #333333);
  white-space: nowrap;
}

.hot-rank-nav-underline {
  position: absolute;
  bottom: 0;
  width: 24px;
  height: 3px;
  border-radius: 999px;
  background-color: #ff6b35;
}

.hot-rank-nav-item-active .hot-rank-nav-text {
  color: #ff6b35;
  font-weight: var(--fw-medium, 500);
}

.hot-rank-cards-scroll {
  width: calc(100% + var(--sp-md, 16px) * 2);
  margin-left: calc(-1 * var(--sp-md, 16px));
  padding-left: var(--sp-md, 16px);
  padding-right: var(--sp-md, 16px);
  white-space: nowrap;
  -webkit-overflow-scrolling: touch;
  will-change: scroll-position;
}

.hot-rank-cards {
  display: inline-flex;
  flex-direction: row;
  gap: var(--sp-sm, 8px);
}

.hot-rank-card {
  flex: 0 0 calc((100vw - var(--sp-md, 16px) * 4 - var(--sp-sm, 8px)) / 3.65);
  width: calc((100vw - var(--sp-md, 16px) * 4 - var(--sp-sm, 8px)) / 3.65);
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: var(--sp-sm, 8px);
  transform: translateZ(0);
  -webkit-transform: translateZ(0);
}

.hot-rank-card-image {
  width: 100%;
  height: 150px;
  min-height: 150px;
  display: block;
  object-fit: cover;
  background-color: #f5f5f5;
}

.hot-rank-card-info {
  padding: var(--sp-xs, 4px) var(--sp-sm, 8px) var(--sp-sm, 8px);
}

.hot-rank-card-title {
  font-size: var(--fs-xs, 12px);
  color: var(--c-text-primary, #323233);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-word;
  word-wrap: break-word;
  white-space: normal;
  min-height: 34px;
  width: 100%;
}

.hot-rank-card-price-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  margin-top: 2px;
}

.hot-rank-card-price {
  font-size: var(--fs-base, 16px);
  color: #ff6b35;
  font-weight: var(--fw-bold, 700);
}

.hot-rank-card-origin {
  font-size: var(--fs-xs, 12px);
  color: var(--c-text-secondary, #969799);
  text-decoration: line-through;
}

.product-feed-block {
  margin: var(--sp-md, 16px);
  margin-top: 0;
}

.product-feed-container {
  display: flex;
  gap: var(--sp-sm, 16px);
  width: calc(100% + var(--sp-md, 16px) * 2);
  margin-left: calc(-1 * var(--sp-md, 16px));
  padding-left: var(--sp-md, 16px);
  padding-right: var(--sp-md, 16px);
}

.product-feed-column {
  display: flex;
  flex-direction: column;
  gap: var(--sp-sm, 16px);
}

.product-feed-column-left {
  flex: 0 0 calc((100vw - var(--sp-md, 16px) * 3) / 2);
  width: calc((100vw - var(--sp-md, 16px) * 3) / 2);
}

.product-feed-column-right {
  flex: 0 0 calc((100vw - var(--sp-md, 16px) * 3) / 2);
  width: calc((100vw - var(--sp-md, 16px) * 3) / 2);
}

.product-feed-left-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--sp-sm, 16px);
}

.product-feed-carousel {
  width: 100%;
}

.product-feed-left-cards {
  display: flex;
  flex-direction: column;
  gap: var(--sp-sm, 16px);
}

.loading-container,
.error-container {
  padding: 40rpx 0;
  text-align: center;
  color: #666;
}

.error-container {
  color: #ff4d4f;
  
  button {
    margin-top: 20rpx;
    padding: 0 40rpx;
  }
}
</style>
