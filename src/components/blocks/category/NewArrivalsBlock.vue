<template>
  <view class="new-arrivals-block-wrap" :style="wrapStyle">
    <view class="new-arrivals-panel" :style="panelStyle">
      <!-- 标题贴图 -->
      <view v-if="titleImage" class="new-arrivals-title-sticker" :style="titleStyle">
        <image :src="titleImage" class="new-arrivals-title-image" :style="titleImgStyle" mode="widthFix" />
      </view>

      <!-- 横向滚动商品列表 -->
      <scroll-view scroll-x class="new-arrivals-scroll" show-scrollbar="false">
        <view class="new-arrivals-cards" :style="cardsStyle">
          <view
            v-for="product in products"
            :key="product.id"
            class="new-arrivals-card"
            :style="cardStyle"
            @click="handleProductClick(product)"
          >
            <image
              :src="product.image"
              class="new-arrivals-card-image"
              :style="imageStyle"
              mode="aspectFill"
            />
            <view class="new-arrivals-card-info">
              <text class="new-arrivals-card-title">{{ product.title }}</text>
              <view class="new-arrivals-card-price-row">
                <text class="new-arrivals-card-price">{{ product.price }}</text>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { navigateTo } from "@/utils/router";

// 工具函数：lerp（线性插值）
const lerp = (start, end, t) => start + (end - start) * t;

// 工具函数：clamp（限制范围）
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// Props
const props = defineProps({
  // 商品列表
  products: {
    type: Array,
    default: () => [],
  },
  // 背景图路径
  backgroundImage: {
    type: String,
    default: "/static/category/new-arrivals-bg.png",
  },
  // 标题贴图路径（可选）
  titleImage: {
    type: String,
    default: "",
  },
  // 面板内边距
  panelPadding: {
    type: Number,
    default: 16,
  },
  // 卡片间距
  gap: {
    type: Number,
    default: 8,
  },
  // 屏幕宽度范围（用于计算进度）
  widthMin: {
    type: Number,
    default: 360,
  },
  widthMax: {
    type: Number,
    default: 900,
  },
  // 左右留白范围 [min, max] (px)
  sideInsetRange: {
    type: Array,
    default: () => [12, 24],
  },
  // 顶部预留空间范围 [min, max] (px)
  titleReserveRange: {
    type: Array,
    default: () => [22, 44],
  },
  // 底部预留空间范围 [min, max] (px)
  bottomReserveRange: {
    type: Array,
    default: () => [10, 20],
  },
  // 可见卡片数量范围 [min, max]
  showCountRange: {
    type: Array,
    default: () => [4.2, 5.2],
  },
  // 卡片宽度限制 [min, max] (px)
  cardWidthRange: {
    type: Array,
    default: () => [120, 200],
  },
  // 卡片高度比例（相对于宽度）
  cardHeightRatio: {
    type: Number,
    default: 1.2,
  },
  // 背景图模式：'cover' | '100% 100%'
  bgMode: {
    type: String,
    default: "cover",
  },
  // 标题贴图最大宽度范围 [min%, max%]
  titleMaxWidthRange: {
    type: Array,
    default: () => [60, 75],
  },
});

// 屏幕宽度
const windowWidth = ref(360);

// 计算进度 t = clamp((w - wMin)/(wMax - wMin), 0, 1)
const progress = computed(() => {
  const t = (windowWidth.value - props.widthMin) / (props.widthMax - props.widthMin);
  return clamp(t, 0, 1);
});

// 计算左右留白（px）
const sideInsetPx = computed(() => {
  const [min, max] = props.sideInsetRange;
  return Math.round(lerp(min, max, progress.value));
});

// 计算顶部预留空间（px）
const titleReservePx = computed(() => {
  const [min, max] = props.titleReserveRange;
  return Math.round(lerp(min, max, progress.value));
});

// 计算底部预留空间（px）
const bottomReservePx = computed(() => {
  const [min, max] = props.bottomReserveRange;
  return Math.round(lerp(min, max, progress.value));
});

// 计算可见卡片数量（平滑过渡）
const showCount = computed(() => {
  const [min, max] = props.showCountRange;
  return min + (max - min) * progress.value;
});

// 计算卡片宽度
const cardWidth = computed(() => {
  const viewport = windowWidth.value - sideInsetPx.value * 2 - props.panelPadding * 2;
  const count = showCount.value;
  const calculatedWidth = Math.floor((viewport - props.gap * (count - 1)) / count);
  const [minWidth, maxWidth] = props.cardWidthRange;
  return clamp(calculatedWidth, minWidth, maxWidth);
});

// 计算卡片高度
const cardHeight = computed(() => {
  return Math.floor(cardWidth.value * props.cardHeightRatio);
});

// 计算标题贴图最大宽度（相对于视窗的百分比）
const titleMaxWidthPercent = computed(() => {
  const [min, max] = props.titleMaxWidthRange;
  return lerp(min, max, progress.value);
});

// 计算标题贴图宽度（px）
const titleImgWidth = computed(() => {
  const viewport = windowWidth.value - sideInsetPx.value * 2 - props.panelPadding * 2;
  const imgWidth = Math.round(viewport * (titleMaxWidthPercent.value / 100));
  return imgWidth;
});

// 外层 wrapper 样式
const wrapStyle = computed(() => {
  return {
    paddingLeft: `${sideInsetPx.value}px`,
    paddingRight: `${sideInsetPx.value}px`,
    marginTop: "16px",
    marginBottom: "16px",
  };
});

// 面板样式
const panelStyle = computed(() => {
  const bgSize = props.bgMode === "cover" ? "cover" : "100% 100%";
  return {
    backgroundImage: `url(${props.backgroundImage})`,
    backgroundSize: bgSize,
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    paddingLeft: `${props.panelPadding}px`,
    paddingRight: `${props.panelPadding}px`,
    paddingTop: `${titleReservePx.value}px`,
    paddingBottom: `${bottomReservePx.value}px`,
  };
});

// 标题贴图容器样式（定位在顶部留白区域）
const titleStyle = computed(() => {
  return {
    top: "0",
    left: "0",
    right: "0",
    height: `${titleReservePx.value}px`,
  };
});

// 标题贴图图片样式（明确宽度，让 widthFix 模式能正确计算高度）
const titleImgStyle = computed(() => {
  return {
    width: `${titleImgWidth.value}px`,
    maxWidth: "100%",
    display: "block",
  };
});

// 卡片容器样式
const cardsStyle = computed(() => {
  return {
    gap: `${props.gap}px`,
  };
});

// 单个卡片样式
const cardStyle = computed(() => {
  return {
    width: `${cardWidth.value}px`,
    flexShrink: 0,
  };
});

// 图片样式
const imageStyle = computed(() => {
  return {
    height: `${cardHeight.value}px`,
  };
});

// 获取屏幕宽度
const updateWindowWidth = () => {
  try {
    const systemInfo = uni.getSystemInfoSync();
    windowWidth.value = systemInfo.windowWidth || 360;
  } catch (error) {
    console.error("获取屏幕宽度失败", error);
    windowWidth.value = 360;
  }
};

// 处理商品点击
const handleProductClick = (product) => {
  navigateTo("/pages-sub/trade/product/detail", {
    id: product.id,
    image: product.image || "",
  });
};

onMounted(() => {
  updateWindowWidth();
  // 监听屏幕旋转
  uni.onWindowResize(() => {
    updateWindowWidth();
  });
});
</script>

<style lang="scss" scoped>
.new-arrivals-block-wrap {
  width: 100%;
  box-sizing: border-box;
}

.new-arrivals-panel {
  position: relative;
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  min-height: 200px;
  box-sizing: border-box;
}

.new-arrivals-title-sticker {
  position: absolute;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.new-arrivals-title-image {
  display: block;
}

.new-arrivals-scroll {
  width: 100%;
  white-space: nowrap;
  position: relative;
  z-index: 1;
}

.new-arrivals-cards {
  display: inline-flex;
  align-items: flex-start;
}

.new-arrivals-card {
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transform: translateZ(0);
  -webkit-transform: translateZ(0);
}

.new-arrivals-card-image {
  width: 100%;
  display: block;
  object-fit: cover;
  background-color: #f5f5f5;
}

.new-arrivals-card-info {
  padding: 8px;
}

.new-arrivals-card-title {
  font-size: 12px;
  color: #323233;
  line-height: 1.4;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.new-arrivals-card-price-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  margin-top: 4px;
}

.new-arrivals-card-price {
  font-size: 16px;
  color: #1F82EC;
  font-weight: 700;
}
</style>
