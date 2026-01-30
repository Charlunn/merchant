<template>
  <view class="product-review-preview-card" @click="handleClick">
    <view class="product-review-preview-header">
      <text class="product-review-preview-title">评价{{ formatCount(reviewData.totalCount) }}</text>
      <text class="product-review-preview-arrow">›</text>
    </view>
    <view class="product-review-preview-list">
      <view
        v-for="(item, index) in reviewData.list"
        :key="item.id || index"
        class="product-review-preview-item"
      >
        <view class="product-review-preview-item-left">
          <image
            :src="item.userAvatar"
            class="product-review-preview-avatar"
            mode="aspectFill"
          />
          <view class="product-review-preview-content">
            <text class="product-review-preview-name">{{ item.userName }}</text>
            <text class="product-review-preview-text">{{ item.content }}</text>
          </view>
        </view>
        <view v-if="item.images && item.images.length > 0" class="product-review-preview-image">
          <image
            :src="item.images[0]"
            class="product-review-preview-thumb"
            mode="aspectFill"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onMounted } from "vue";
import { navigateTo } from "@/utils/router";
import { useProductReviews } from "@/domains/product/useProductReviews";

const props = defineProps({
  productId: {
    type: String,
    required: true,
  },
});

const { reviewData, loadPreview } = useProductReviews(() => props.productId);

const formatCount = (count) => {
  if (count >= 10000) {
    return Math.floor(count / 10000) + "万+";
  } else if (count >= 1000) {
    return Math.floor(count / 1000) + "千+";
  } else if (count >= 100) {
    return count + "+";
  }
  return count.toString();
};

const handleClick = () => {
  if (props.productId) {
    navigateTo("/pages-sub/trade/product/reviews", { id: props.productId });
  }
};

onMounted(() => {
  loadPreview(3);
});
</script>

<style lang="scss" scoped>
.product-review-preview-card {
  width: 100%;
  background-color: #ffffff;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 16px;
}

.product-review-preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.product-review-preview-title {
  font-size: 14px;
  color: #969799;
}

.product-review-preview-arrow {
  font-size: 20px;
  color: #c8c9cc;
}

.product-review-preview-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-review-preview-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.product-review-preview-item-left {
  flex: 1;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.product-review-preview-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: #f7f8fa;
}

.product-review-preview-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.product-review-preview-name {
  font-size: 12px;
  color: #969799;
  line-height: 1.5;
}

.product-review-preview-text {
  font-size: 14px;
  color: #323233;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-review-preview-image {
  flex-shrink: 0;
  width: 60px;
  height: 60px;
}

.product-review-preview-thumb {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  background-color: #f7f8fa;
}
</style>
