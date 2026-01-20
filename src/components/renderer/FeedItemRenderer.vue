/**
 * Feed 项渲染器组件
 * 职责：根据 item 类型渲染对应的 Feed 项组件（商品卡片、海报轮播等）
 * 使用者：商品流组件
 */
<template>
  <PosterCarouselCard v-if="item.type === 'poster'" :posters="item.posters" @click="handleClick" />
  <ProductCard v-else-if="item.type === 'product'" :product="item" @click="handleClick" />
</template>

<script setup>
import PosterCarouselCard from '@/components/business/PosterCarouselCard.vue'
import ProductCard from '@/components/business/ProductCard.vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['click'])

const handleClick = (data) => {
  emit('click', data)
}
</script>
