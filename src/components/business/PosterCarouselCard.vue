/**
 * 海报轮播卡片组件
 * 职责：展示海报轮播（swiper）
 * 使用者：首页商品流第一个位置
 */
<template>
  <view class="poster-carousel">
    <swiper
      class="poster-carousel-swiper"
      :indicator-dots="posters.length > 1"
      :autoplay="autoplay"
      :interval="interval"
      :circular="circular"
    >
      <swiper-item v-for="(poster, index) in posters" :key="index">
        <image :src="poster.image" class="poster-carousel-image" mode="aspectFill" @click="handleClick(poster)" />
      </swiper-item>
    </swiper>
  </view>
</template>

<script setup>
defineProps({
  posters: {
    type: Array,
    default: () => []
  },
  autoplay: {
    type: Boolean,
    default: true
  },
  interval: {
    type: Number,
    default: 3000
  },
  circular: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['click'])

const handleClick = (poster) => {
  emit('click', poster)
}
</script>

<style lang="scss" scoped>
.poster-carousel {
  width: 100%;
  height: 180px;
  margin-bottom: var(--sp-md, 16px);
  border-radius: var(--radius-md, 8px);
  overflow: hidden;
  
  &-swiper {
    width: 100%;
    height: 100%;
  }
  
  &-image {
    width: 100%;
    height: 100%;
    background-color: var(--c-bg-secondary, #f7f8fa);
  }
}
</style>
