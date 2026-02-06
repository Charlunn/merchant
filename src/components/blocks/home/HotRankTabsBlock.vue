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

    <!-- 使用可复用组件处理 loading/timeout/error/empty 状态 -->
    <ConnectionRetryPanel
      v-if="currentStatus !== 'success'"
      :status="currentStatus"
      @retry="handleRetry"
    />

    <!-- Success 状态：横向滑动商品卡片列表 -->
    <scroll-view
      v-else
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
              <text v-if="card.originPrice" class="hot-rank-card-origin">{{ card.originPrice }}</text>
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
import { ref, reactive, onMounted, nextTick, computed } from "vue";
import { navigateTo } from "@/utils/router";
import CarouselCard from "@/components/business/CarouselCard.vue";
import FeedProductCard from "@/components/business/FeedProductCard.vue";
import ConnectionRetryPanel from "@/components/global/ConnectionRetryPanel.vue";
import { getBrandHotSpu, parseHotSpuResponse } from "@/services/product.js";

// 导航标签映射 (前端Key -> 后端Type ID)
// 根据报错信息 "Failed to convert... to Integer"，后端需要 Integer 类型的 type 参数
// 假设映射关系如下 (需要根据实际后端定义调整，通常 1=热租, 2=爆款, 3=手机, 4=电脑)
const TAB_TYPE_MAP = {
  hot: 1,      // 热租榜单
  popular: 2,  // 爆款人气榜
  phone: 3,    // 手机热租榜
  computer: 4  // 电脑热租榜
};

// 导航标签（后续可由接口返回）
const tabs = ref([
  { key: "hot", label: "热租榜单" },
  { key: "popular", label: "爆款人气榜" },
  { key: "phone", label: "手机热租榜" },
  { key: "computer", label: "电脑热租榜" },
]);

const activeIndex = ref(0);

// 请求超时阈值（毫秒）
const REQUEST_TIMEOUT_MS = 1200;

// 每个 tab 的状态管理
const statusByTab = reactive({
  hot: 'loading',
  popular: 'loading',
  phone: 'loading',
  computer: 'loading'
});

// 每个 tab 的错误信息
const errorMsgByTab = reactive({
  hot: '',
  popular: '',
  phone: '',
  computer: ''
});

// 每个 tab 的请求序列号（用于防止竞态）
const requestSeqByTab = reactive({
  hot: 0,
  popular: 0,
  phone: 0,
  computer: 0
});

// 每个 tab 的超时定时器
const timeoutTimerByTab = {};

const isUserDragging = ref(false);
const isProgrammaticScroll = ref(false);
const programScrollLeft = ref(0);

let scrollEndTimer = null;
let dragEndTimer = null;

// 图片加载错误处理
const handleImageError = (e) => {
  // 静默处理
};

// 获取品牌热租商品数据
const fetchBrandHotSpu = async (tabKey) => {
  // 进入函数时：增加请求序列号
  requestSeqByTab[tabKey]++;
  const seq = requestSeqByTab[tabKey];
  
  // 清理旧超时定时器（若存在）
  if (timeoutTimerByTab[tabKey]) {
    clearTimeout(timeoutTimerByTab[tabKey]);
    timeoutTimerByTab[tabKey] = null;
  }
  
  // 设置 loading 状态
  statusByTab[tabKey] = 'loading';
  errorMsgByTab[tabKey] = '';
  cardsByTab[tabKey] = []; // 确保加载时不显示旧数据
  
  // 若当前 tabKey 是正在显示的 tab，立即刷新 UI
  if (tabs.value[activeIndex.value]?.key === tabKey) {
    updateCurrentCards();
  }
  
  // 启动超时定时器
  timeoutTimerByTab[tabKey] = setTimeout(() => {
    if (requestSeqByTab[tabKey] === seq && statusByTab[tabKey] === 'loading') {
      statusByTab[tabKey] = 'timeout';
      errorMsgByTab[tabKey] = '连接超时，请重试';
      if (tabs.value[activeIndex.value]?.key === tabKey) {
        updateCurrentCards();
      }
    }
  }, REQUEST_TIMEOUT_MS);
  
  try {
    // 构建请求参数
    const params = {
      categoryId: TAB_TYPE_MAP[tabKey] || 1
    }
    
    // 发起请求
    const response = await getBrandHotSpu(params)
    
    // 成功回写时必须校验 seq（防止切 tab/重复请求导致旧结果覆盖）
    if (requestSeqByTab[tabKey] !== seq) {
      return; // 不更新 UI
    }
    
    // 清理超时定时器
    if (timeoutTimerByTab[tabKey]) {
      clearTimeout(timeoutTimerByTab[tabKey]);
      timeoutTimerByTab[tabKey] = null;
    }
    
    console.log(`品牌热租商品数据 [${tabKey}]:`, response)
    
    // 使用服务层提供的解析器处理数据
    const cards = parseHotSpuResponse(response)
    
    // 根据解析结果更新状态
    if (cards.length > 0) {
      cardsByTab[tabKey] = cards;
      statusByTab[tabKey] = 'success';
    } else {
      cardsByTab[tabKey] = [];
      statusByTab[tabKey] = 'empty';
      errorMsgByTab[tabKey] = '暂无数据';
    }
    
    // 若是当前 tabKey，刷新
    if (tabs.value[activeIndex.value]?.key === tabKey) {
      updateCurrentCards();
    }
    
  } catch (err) {
    // catch 失败：校验 seq
    if (requestSeqByTab[tabKey] !== seq) {
      return;
    }
    
    // 清理超时定时器
    if (timeoutTimerByTab[tabKey]) {
      clearTimeout(timeoutTimerByTab[tabKey]);
      timeoutTimerByTab[tabKey] = null;
    }
    
    console.error('获取品牌热租商品失败:', err)
    
    // 请求失败：清空卡片，设置错误状态
    cardsByTab[tabKey] = [];
    statusByTab[tabKey] = 'error';
    errorMsgByTab[tabKey] = '连接超时，请重试';
    
    // 若是当前 tabKey，刷新
    if (tabs.value[activeIndex.value]?.key === tabKey) {
      updateCurrentCards();
    }
  }
}

// 每个导航对应的卡片列表（使用reactive包装，使其响应式）
const cardsByTab = reactive({
  hot: [],
  popular: [],
  phone: [],
  computer: [],
});

// 当前 tab 的 key
const currentTabKey = computed(() => {
  return tabs.value?.[activeIndex.value]?.key || 'hot';
});

// 当前 tab 的状态
const currentStatus = computed(() => {
  return statusByTab[currentTabKey.value] || 'loading';
});

// 当前 tab 的错误信息
const currentErrorMsg = computed(() => {
  return errorMsgByTab[currentTabKey.value] || '';
});

// 当前 tab 的消息（用于显示）
const currentMsg = computed(() => {
  return errorMsgByTab[currentTabKey.value] || '';
});

// 当前导航下的卡片（真实数据）
const currentCards = computed(() => {
  return cardsByTab[currentTabKey.value] || [];
});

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

// 切换标签时更新卡片列表（保留以兼容现有调用，实际由 computed 自动响应）
const updateCurrentCards = () => {
  // computed 属性会自动响应 statusByTab 和 cardsByTab 的变化
};

// 重试当前 tab
const handleRetry = () => {
  const tabKey = currentTabKey.value;
  fetchBrandHotSpu(tabKey);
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
  
  // 切换 Tab 时获取数据
  const tabKey = tabs.value[index].key
  fetchBrandHotSpu(tabKey)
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
  // 调用 API 获取数据 (默认获取第一个 Tab)
  if (tabs.value.length > 0) {
    fetchBrandHotSpu(tabs.value[0].key)
  }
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

</style>
