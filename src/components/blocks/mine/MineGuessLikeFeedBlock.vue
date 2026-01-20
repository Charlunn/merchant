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
import { ref, onMounted } from 'vue'
import ProductCard from '@/components/business/ProductCard.vue'
import { getProductList } from '@/services/product'

const products = ref([])

const loadProducts = async () => {
  try {
    // TODO: 替换为真实 API 调用
    // const data = await getProductList({ page: 1, pageSize: 6 })
    products.value = []
  } catch (error) {
    console.error('加载猜你喜欢失败', error)
  }
}

onMounted(() => {
  loadProducts()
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
