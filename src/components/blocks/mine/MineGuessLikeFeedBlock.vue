/**
 * 我的页面猜你喜欢商品流区块组件
 * 职责：展示猜你喜欢商品列表
 * 使用者：我的页面
 */
<template>
  <view class="mine-guess-like-feed-block">
    <view class="mine-guess-like-header">
      <text class="mine-guess-like-title">猜你喜欢</text>
    </view>
    <view class="mine-guess-like-list">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
      />
    </view>
  </view>
</template>

<script setup>
import { onMounted } from 'vue'
import ProductCard from '@/components/business/ProductCard.vue'
import { useProductList } from '@/domains/product/useProductList'

const { products, loadProducts } = useProductList()

onMounted(() => {
  loadProducts({ page: 1, pageSize: 6 })
})
</script>

<style lang="scss" scoped>
.mine-guess-like-feed-block {
  background-color: var(--c-bg-secondary, #f7f8fa);
  padding: var(--sp-md, 16px);
}

.mine-guess-like-header {
  margin-bottom: var(--sp-md, 16px);
}

.mine-guess-like-title {
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
}

.mine-guess-like-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--sp-md, 16px);
}
</style>
