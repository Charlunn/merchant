/** * 商品流区块组件 *
职责：展示商品流（第一个为轮播图在左侧，后续商品卡片左右交替），支持无限下拉分页
* 使用者：首页 */
<template>
  <view class="product-feed-block">
    <scroll-view
      scroll-y
      class="product-feed-scroll"
      @scrolltolower="handleLoadMore"
    >
      <view class="product-feed-list">
        <!-- 每行显示两个item，左右交替排列 -->
        <template v-for="(row, rowIndex) in feedRows" :key="rowIndex">
          <view class="product-feed-row">
            <!-- 左侧item -->
            <view class="product-feed-item product-feed-item-left">
              <CarouselCard
                v-if="row.left && row.left.type === 'carousel'"
                :posters="row.left.posters"
                :autoplay="true"
                :interval="3000"
                @click="handleCarouselClick"
              />
              <view
                v-else-if="row.left"
                class="product-feed-card-wrapper product-feed-card-wrapper-left"
              >
                <FeedProductCard :product="row.left" />
              </view>
            </view>
            <!-- 右侧item -->
            <view class="product-feed-item product-feed-item-right">
              <CarouselCard
                v-if="row.right && row.right.type === 'carousel'"
                :posters="row.right.posters"
                :autoplay="true"
                :interval="3000"
                @click="handleCarouselClick"
              />
              <FeedProductCard v-else-if="row.right" :product="row.right" />
            </view>
          </view>
        </template>
      </view>

      <view v-if="loading" class="product-feed-loading">
        <text>加载中...</text>
      </view>
      <view v-if="noMore" class="product-feed-nomore">
        <text>没有更多了</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import CarouselCard from "@/components/business/CarouselCard.vue";
import FeedProductCard from "@/components/business/FeedProductCard.vue";
// TODO: 后续对接真实接口
// import { getHomeProductFeed, getHomeCarousel } from "../../../services/product";

const props = defineProps({
  // 轮播图数据（后续由接口返回）
  carousel: {
    type: Array,
    default: () => [],
  },
});

// 轮播图数据
const carouselPosters = computed(() => {
  if (props.carousel && props.carousel.length > 0) {
    return props.carousel;
  }
  // 默认占位数据
  return [
    { image: "https://img.yzcdn.cn/vant/cat.jpeg", link: "" },
    { image: "https://img.yzcdn.cn/vant/cat.jpeg", link: "" },
    { image: "https://img.yzcdn.cn/vant/cat.jpeg", link: "" },
  ];
});

// 商品列表
const productList = ref([]);
const loading = ref(false);
const noMore = ref(false);
const page = ref(1);
const pageSize = 20;

// 合并轮播和商品列表，统一排列
const feedItems = computed(() => {
  const items = [];

  // 如果有轮播图，添加到列表开头
  if (carouselPosters.value.length > 0) {
    items.push({
      type: "carousel",
      posters: carouselPosters.value,
    });
  }

  // 添加所有商品
  items.push(...productList.value);

  return items;
});

// 将items按行分组，每行两个（左一个，右一个）
const feedRows = computed(() => {
  const rows = [];
  const items = feedItems.value;

  for (let i = 0; i < items.length; i += 2) {
    rows.push({
      left: items[i] || null,
      right: items[i + 1] || null,
    });
  }

  return rows;
});

/**
 * 加载轮播图数据（后续对接接口）
 */
const loadCarousel = async () => {
  try {
    // TODO: 后续对接真实接口
    // const data = await getHomeCarousel()
    // return data || []
  } catch (error) {
    console.error("加载轮播图失败", error);
    return [];
  }
};

/**
 * 加载商品流数据
 */
const loadFeedData = async () => {
  if (loading.value || noMore.value) return;

  loading.value = true;
  try {
    // TODO: 后续对接真实接口
    // const data = await getHomeProductFeed({ page: page.value, pageSize });

    // 模拟数据（后续由接口返回）
    const placeholderImages = [
      "https://img.yzcdn.cn/vant/ipad.jpeg",
      "https://img.yzcdn.cn/vant/cat.jpeg",
      "https://img.yzcdn.cn/vant/cat.jpeg",
      "https://img.yzcdn.cn/vant/cat.jpeg",
    ];

    const mockData = {
      list: Array.from({ length: pageSize }).map((_, i) => ({
        id: (page.value - 1) * pageSize + i + 1,
        image: placeholderImages[i % placeholderImages.length], // 循环使用占位图片
        title: `全新 iPhone17 Pro 首月低至 5.21 元/天 赠送壳膜 顺丰包邮`,
        price: "¥ 5.21/天",
        originPrice: "¥ 9.22/天",
      })),
      hasMore: page.value < 5, // 模拟5页数据
    };

    if (page.value === 1) {
      productList.value = mockData.list || [];
    } else {
      productList.value.push(...(mockData.list || []));
    }

    noMore.value = !mockData.hasMore;
    page.value++;
  } catch (error) {
    console.error("加载商品流失败", error);
  } finally {
    loading.value = false;
  }
};

const handleLoadMore = () => {
  loadFeedData();
};

const handleCarouselClick = (poster) => {
  // console.log("点击轮播图", poster);
  // TODO: 处理轮播图点击事件
  if (poster.link) {
    // navigateTo(poster.link)
  }
};

onMounted(() => {
  loadFeedData();
});
</script>

<style lang="scss" scoped>
.product-feed-block {
  position: relative;
  z-index: 1; // 与导航、榜单同一层级
  flex: 1;
  min-height: 0;
  margin: var(--sp-md, 16px);
  margin-top: 16px; // 增加与上方区块的间距，往下放
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  padding-bottom: calc(var(--sp-sm, 8px) + env(safe-area-inset-bottom, 0px));

  // 小屏手机：调整间距
  @media (max-width: 375px) {
    margin-top: 16px;
  }

  // 中等屏幕（iPhone 12/13等）
  @media (min-width: 376px) and (max-width: 414px) {
    margin-top: 16px;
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

.product-feed-scroll {
  height: 100%;
}

.product-feed-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.product-feed-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  width: 100%;
  align-items: start;
}

.product-feed-item {
  display: flex;
  flex-direction: column;

  &-left {
    align-items: flex-start;
  }

  &-right {
    align-items: flex-end;
  }
}

.product-feed-card-wrapper {
  width: 100%;

  &-left {
    margin-top: 18px;
  }
}

.product-feed-loading,
.product-feed-nomore {
  padding: var(--sp-md, 16px);
  text-align: center;
  color: var(--c-text-secondary, #969799);
  font-size: var(--fs-sm, 12px);
}
</style>
