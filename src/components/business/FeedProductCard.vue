/** * 商品流商品卡片组件 * 职责：展示商品信息卡片（165*250） * 使用者：商品流 */
<template>
  <view class="feed-product-card" @click="handleClick">
    <image
      :src="product.image"
      class="feed-product-card-image"
      mode="aspectFill"
    />
    <view class="feed-product-card-content">
      <text class="feed-product-card-title">{{ product.title }}</text>
      <view class="feed-product-card-price-row">
        <text class="feed-product-card-price">{{ product.price }}</text>
        <text class="feed-product-card-origin">{{ product.originPrice }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { navigateTo } from "@/utils/router";

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
});

console.log("商品流商品卡片组件", props.product);

const handleClick = () => {
  if (props.product.id) {
    navigateTo("/pages-sub/trade/product/detail", {
      id: props.product.id,
      image: props.product.image || "",
    });
  } else {
    // console.log("点击商品", props.product);
  }
};
</script>

<style lang="scss" scoped>
.feed-product-card {
  width: 100%;
  aspect-ratio: 165 / 250;
  max-width: 100%;
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  overflow: hidden;
  cursor: pointer;
  display: flex;
  flex-direction: column;

  &-image {
    width: 100%;
    aspect-ratio: 165 / 180;
    background-color: var(--c-bg-secondary, #f7f8fa);
    flex-shrink: 0;
  }

  &-content {
    flex: 1;
    padding: var(--sp-xs, 4px) var(--sp-sm, 8px) var(--sp-sm, 8px);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 0;
  }

  &-title {
    font-size: var(--fs-xs, 14px);
    color: var(--c-text-primary, #323233);
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-bottom: var(--sp-xs, 4px);
  }

  &-price-row {
    display: flex;
    flex-direction: row;
    align-items: baseline;
    gap: var(--sp-xs, 4px);
  }

  &-price {
    font-size: var(--fs-base, 16px);
    color: #ff6b35;
    font-weight: var(--fw-bold, 700);
  }

  &-origin {
    font-size: var(--fs-xs, 14px);
    color: var(--c-text-secondary, #969799);
    text-decoration: line-through;
  }
}
</style>
