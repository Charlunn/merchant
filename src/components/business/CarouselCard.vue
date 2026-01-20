/** * 轮播图卡片组件 * 职责：展示轮播图（165*217.5），自定义指示器样式 *
使用者：商品流第一个位置 */
<template>
  <view class="carousel-card">
    <swiper
      class="carousel-card-swiper"
      :indicator-dots="false"
      :autoplay="autoplay"
      :interval="interval"
      :circular="circular"
      :current="currentIndex"
      @change="handleSwiperChange"
    >
      <swiper-item v-for="(poster, index) in posters" :key="index">
        <image
          :src="poster.image"
          class="carousel-card-image"
          mode="aspectFill"
          @click="handleClick(poster)"
        />
      </swiper-item>
    </swiper>
    <!-- 自定义指示器 -->
    <view v-if="posters.length > 1" class="carousel-card-indicators">
      <view
        v-for="(item, index) in posters"
        :key="index"
        class="carousel-card-indicator"
        :class="{ 'carousel-card-indicator-active': index === currentIndex }"
      ></view>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";

const props = defineProps({
  posters: {
    type: Array,
    default: () => [],
  },
  autoplay: {
    type: Boolean,
    default: true,
  },
  interval: {
    type: Number,
    default: 3000,
  },
  circular: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(["click"]);

const currentIndex = ref(0);

const handleSwiperChange = (e) => {
  currentIndex.value = e.detail.current;
};

const handleClick = (poster) => {
  emit("click", poster);
};
</script>

<style lang="scss" scoped>
.carousel-card {
  width: 100%;
  aspect-ratio: 165 / 217.5;
  max-width: 100%;
  border-radius: var(--radius-md, 8px);
  overflow: hidden;
  position: relative;
  background-color: var(--c-bg-secondary, #f7f8fa);

  &-swiper {
    width: 100%;
    height: 100%;
  }

  &-image {
    width: 100%;
    height: 100%;
  }

  &-indicators {
    position: absolute;
    bottom: 8px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 4px;
    z-index: 10;
  }

  &-indicator {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: rgba(255, 255, 255, 0.5);
    transition: all 0.3s ease;

    &-active {
      width: 16px;
      height: 6px;
      border-radius: 3px;
      background-color: rgba(255, 255, 255, 0.9);
    }
  }
}
</style>
