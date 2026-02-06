<template>
  <view class="more-recommend-block">
    <!-- 标题贴图 -->
    <view v-if="titleImage" class="more-recommend-title">
      <image :src="titleImage" class="more-recommend-title-image" :style="titleImgStyle" mode="widthFix" />
    </view>

    <!-- 商品网格 -->
    <view class="more-recommend-grid">
      <view
        v-for="item in items"
        :key="item.id"
        class="more-recommend-item"
        @tap="handleItemClick(item)"
      >
        <image :src="item.image" class="more-recommend-item-image" mode="aspectFill" @error="(e)=>console.warn('[moreReco img error]', item?.id, item?.name, item?.image, e)" />
        <view class="more-recommend-item-content">
          <text class="more-recommend-item-title">{{ item.title }}</text>
          <view class="more-recommend-item-footer">
            <text class="more-recommend-item-price">{{ item.price }}</text>
            <text v-if="item.originPrice" class="more-recommend-item-origin-price">{{ item.originPrice }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading || finished" class="more-recommend-status">
      <text v-if="loading" class="more-recommend-status-text">加载中…</text>
      <text v-else-if="finished" class="more-recommend-status-text">没有更多了</text>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";

const props = defineProps({
  // 标题贴图路径
  titleImage: {
    type: String,
    default: "",
  },
  // 商品列表
  items: {
    type: Array,
    default: () => [],
  },
  // 加载中状态
  loading: {
    type: Boolean,
    default: false,
  },
  // 加载完成状态
  finished: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["item-click"]);

// 屏幕宽度
const windowWidth = ref(360);

// 标题贴图样式（明确宽度，让 widthFix 模式能正确计算高度）
const titleImgStyle = computed(() => {
  const maxWidthPx = Math.min(windowWidth.value * 0.7, 260);
  return {
    width: `${maxWidthPx}px`,
    maxWidth: "100%",
    display: "block",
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
const handleItemClick = (item) => {
  emit("item-click", item);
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
.more-recommend-block {
  width: 100%;
  padding: 16px 12px;
  box-sizing: border-box;
}

.more-recommend-title {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
}

.more-recommend-title-image {
  display: block;
}

.more-recommend-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  width: 100%;
}

.more-recommend-item {
  background-color: #ffffff;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transform: translateZ(0);
  -webkit-transform: translateZ(0);
}

.more-recommend-item-image {
  width: 100%;
  height: 120px;
  display: block;
  object-fit: cover;
  background-color: #f5f5f5;
}

.more-recommend-item-content {
  padding: 8px;
}

.more-recommend-item-title {
  font-size: 12px;
  color: #323233;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
  min-height: 34px;
}

.more-recommend-item-footer {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 4px;
}

.more-recommend-item-price {
  font-size: 14px;
  color: #ff6b35;
  font-weight: 700;
}

.more-recommend-item-origin-price {
  font-size: 12px;
  color: #969799;
  text-decoration: line-through;
  font-weight: 400;
}

.more-recommend-status {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px 0;
}

.more-recommend-status-text {
  font-size: 14px;
  color: #969799;
}
</style>
