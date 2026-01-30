<template>
  <HomeHeroBlock
    v-if="blockType === 'home-hero'"
    v-bind="blockProps"
  />
  <CategoryNavBlock
    v-else-if="blockType === 'category-nav'"
    v-bind="blockProps"
  />
  <HotRankTabsBlock
    v-else-if="blockType === 'hot-rank-tabs'"
    v-bind="blockProps"
  />
  <ProductFeedBlock
    v-else-if="blockType === 'product-feed'"
    v-bind="blockProps"
  />
  <UnknownBlock v-else :type="blockType" />
</template>

<script setup>
import { computed } from 'vue'
import HomeHeroBlock from '@/components/blocks/home/HomeHeroBlock.vue'
import CategoryNavBlock from '@/components/blocks/home/CategoryNavBlock.vue'
import HotRankTabsBlock from '@/components/blocks/home/HotRankTabsBlock.vue'
import ProductFeedBlock from '@/components/blocks/home/ProductFeedBlock.vue'
import UnknownBlock from '@/shared/ui/UnknownBlock.vue'

const props = defineProps({
  block: {
    type: Object,
    required: true
  }
})

const blockType = computed(() => props.block.type)
const blockProps = computed(() => props.block.props || props.block.data || {})
</script>

<style lang="scss" scoped>
</style>
