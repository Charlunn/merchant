<template>
  <view class="hot-rent-block-wrap" :style="wrapStyle">
    <view class="hot-rent-panel" :style="panelStyle">
      <!-- 标题贴图 -->
      <view v-if="titleImage" class="hot-rent-title-sticker" :style="titleStyle">
        <image :src="titleImage" class="hot-rent-title-image" :style="titleImgStyle" mode="widthFix" />
      </view>

      <!-- 第一排（更大卡片） -->
      <scroll-view scroll-x class="hot-rent-row-scroll" show-scrollbar="false">
        <view class="hot-rent-row-cards" :style="row1CardsStyle">
          <view
            v-for="product in row1Products"
            :key="product.id"
            class="hot-rent-card hot-rent-card--big"
            :style="row1CardStyle"
            @click="handleProductClick(product)"
          >
            <image
              :src="product.image"
              class="hot-rent-card-image"
              :style="row1ImageStyle"
              mode="aspectFill"
            />
            <view class="hot-rent-card-info">
              <text class="hot-rent-card-title">{{ product.title }}</text>
              <view class="hot-rent-card-price-row">
                <text class="hot-rent-card-price">{{ product.price }}</text>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>

      <!-- 第二排（更小卡片） -->
      <scroll-view scroll-x class="hot-rent-row-scroll" show-scrollbar="false">
        <view class="hot-rent-row-cards" :style="row23CardsStyle">
          <view
            v-for="product in row2Products"
            :key="product.id"
            class="hot-rent-card hot-rent-card--small"
            :style="row23CardStyle"
            @click="handleProductClick(product)"
          >
            <image
              :src="product.image"
              class="hot-rent-card-image"
              :style="row23ImageStyle"
              mode="aspectFill"
            />
            <view class="hot-rent-card-info">
              <text class="hot-rent-card-title">{{ product.title }}</text>
              <view class="hot-rent-card-price-row">
                <text class="hot-rent-card-price">{{ product.price }}</text>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>

      <!-- 第三排（更小卡片） -->
      <scroll-view scroll-x class="hot-rent-row-scroll" show-scrollbar="false">
        <view class="hot-rent-row-cards" :style="row23CardsStyle">
          <view
            v-for="product in row3Products"
            :key="product.id"
            class="hot-rent-card hot-rent-card--small"
            :style="row23CardStyle"
            @click="handleProductClick(product)"
          >
            <image
              :src="product.image"
              class="hot-rent-card-image"
              :style="row23ImageStyle"
              mode="aspectFill"
            />
            <view class="hot-rent-card-info">
              <text class="hot-rent-card-title">{{ product.title }}</text>
              <view class="hot-rent-card-price-row">
                <text class="hot-rent-card-price">{{ product.price }}</text>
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
  // 第一排商品列表
  row1Products: {
    type: Array,
    default: () => [],
  },
  // 第二排商品列表
  row2Products: {
    type: Array,
    default: () => [],
  },
  // 第三排商品列表
  row3Products: {
    type: Array,
    default: () => [],
  },
  // 背景图路径
  backgroundImage: {
    type: String,
    default: "/static/category/hot-rentals-bg.png",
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
  // 第一排可见卡片数量范围 [min, max]
  row1ShowCountRange: {
    type: Array,
    default: () => [4.2, 5.2],
  },
  // 第二、三排可见卡片数量范围 [min, max]
  row23ShowCountRange: {
    type: Array,
    default: () => [5.2, 6.2],
  },
  // 第一排卡片宽度限制 [min, max] (px)
  row1CardWidthRange: {
    type: Array,
    default: () => [120, 200],
  },
  // 第二、三排卡片宽度限制 [min, max] (px)
  row23CardWidthRange: {
    type: Array,
    default: () => [100, 180],
  },
  // 第一排卡片高度比例（相对于宽度）
  row1CardHeightRatio: {
    type: Number,
    default: 1.2,
  },
  // 第二、三排卡片高度比例（相对于宽度）
  row23CardHeightRatio: {
    type: Number,
    default: 1.05,
  },
  // 背景图模式：'cover' | '100% 100%'
  bgMode: {
    type: String,
    default: "cover",
  },
  // 行间距
  rowGap: {
    type: Number,
    default: 8,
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

// 计算第一排可见卡片数量
const row1ShowCount = computed(() => {
  const [min, max] = props.row1ShowCountRange;
  return min + (max - min) * progress.value;
});

// 计算第二、三排可见卡片数量
const row23ShowCount = computed(() => {
  const [min, max] = props.row23ShowCountRange;
  return min + (max - min) * progress.value;
});

// 计算第一排卡片宽度
const row1CardWidth = computed(() => {
  const viewport = windowWidth.value - sideInsetPx.value * 2 - props.panelPadding * 2;
  const count = row1ShowCount.value;
  const calculatedWidth = Math.floor((viewport - props.gap * (count - 1)) / count);
  const [minWidth, maxWidth] = props.row1CardWidthRange;
  return clamp(calculatedWidth, minWidth, maxWidth);
});

// 计算第二、三排卡片宽度
const row23CardWidth = computed(() => {
  const viewport = windowWidth.value - sideInsetPx.value * 2 - props.panelPadding * 2;
  const count = row23ShowCount.value;
  const calculatedWidth = Math.floor((viewport - props.gap * (count - 1)) / count);
  const [minWidth, maxWidth] = props.row23CardWidthRange;
  return clamp(calculatedWidth, minWidth, maxWidth);
});

// 计算第一排卡片高度
const row1CardHeight = computed(() => {
  return Math.floor(row1CardWidth.value * props.row1CardHeightRatio);
});

// 计算第二、三排卡片高度
const row23CardHeight = computed(() => {
  return Math.floor(row23CardWidth.value * props.row23CardHeightRatio);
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
    gap: `${props.rowGap}px`,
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

// 第一排卡片容器样式
const row1CardsStyle = computed(() => {
  return {
    gap: `${props.gap}px`,
  };
});

// 第二、三排卡片容器样式
const row23CardsStyle = computed(() => {
  return {
    gap: `${props.gap}px`,
  };
});

// 第一排单个卡片样式
const row1CardStyle = computed(() => {
  return {
    width: `${row1CardWidth.value}px`,
    flexShrink: 0,
  };
});

// 第二、三排单个卡片样式
const row23CardStyle = computed(() => {
  return {
    width: `${row23CardWidth.value}px`,
    flexShrink: 0,
  };
});

// 第一排图片样式
const row1ImageStyle = computed(() => {
  return {
    height: `${row1CardHeight.value}px`,
  };
});

// 第二、三排图片样式
const row23ImageStyle = computed(() => {
  return {
    height: `${row23CardHeight.value}px`,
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
.hot-rent-block-wrap {
  width: 100%;
  box-sizing: border-box;
}

.hot-rent-panel {
  position: relative;
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.hot-rent-title-sticker {
  position: absolute;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.hot-rent-title-image {
  display: block;
}

.hot-rent-row-scroll {
  width: 100%;
  white-space: nowrap;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
}

.hot-rent-row-cards {
  display: inline-flex;
  align-items: flex-start;
}

.hot-rent-card {
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transform: translateZ(0);
  -webkit-transform: translateZ(0);
}

.hot-rent-card-image {
  width: 100%;
  display: block;
  object-fit: cover;
  background-color: #f5f5f5;
}

.hot-rent-card-info {
  padding: 8px;
}

.hot-rent-card-title {
  font-size: 12px;
  color: #323233;
  line-height: 1.4;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.hot-rent-card-price-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  margin-top: 4px;
}

.hot-rent-card-price {
  font-size: 16px;
  color: #ff6b35;
  font-weight: 700;
}
</style>
