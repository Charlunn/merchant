/**
 * 评价项组件
 * 职责：展示单条评价信息
 * 使用者：评价列表
 */
<template>
  <view class="review-item">
    <view class="review-item-header">
      <image :src="review.userAvatar" class="review-item-avatar" mode="aspectFill" />
      <view class="review-item-user">
        <text class="review-item-name">{{ review.userName }}</text>
        <view class="review-item-rating">
          <RatingStars :value="review.rating" :readonly="true" />
        </view>
      </view>
      <text class="review-item-time">{{ review.createTime }}</text>
    </view>
    <text class="review-item-content">{{ review.content }}</text>
    <view v-if="review.images && review.images.length > 0" class="review-item-images">
      <image
        v-for="(img, index) in displayImages"
        :key="index"
        :src="img"
        class="review-item-image"
        mode="aspectFill"
        @click="handleImageClick(index)"
      />
    </view>
    <view v-if="review.tags && review.tags.length" class="review-item-tags">
      <text
        v-for="(tag, index) in review.tags"
        :key="index"
        class="review-item-tag"
      >
        {{ tag }}
      </text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import RatingStars from '@/components/ui/RatingStars.vue'

const props = defineProps({
  review: {
    type: Object,
    required: true
  }
})

// 最多显示6张图片
const displayImages = computed(() => {
  if (!props.review.images) return []
  return props.review.images.slice(0, 6)
})

const handleImageClick = (index) => {
  if (!props.review.images || props.review.images.length === 0) return;
  
  uni.previewImage({
    urls: props.review.images,
    current: index,
    fail: () => {
      // 静默处理错误
    }
  });
}
</script>

<style lang="scss" scoped>
.review-item {
  background-color: var(--c-bg-primary, #ffffff);
  padding: var(--sp-md, 16px);
  margin-bottom: var(--sp-md, 16px);
  border-radius: var(--radius-md, 8px);
  
  &-header {
    display: flex;
    align-items: flex-start;
    margin-bottom: var(--sp-sm, 8px);
    gap: var(--sp-sm, 8px);
  }
  
  &-avatar {
    width: 40px;
    height: 40px;
    border-radius: var(--radius-full, 9999px);
    background-color: var(--c-bg-secondary, #f7f8fa);
  }
  
  &-user {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--sp-xs, 4px);
  }
  
  &-name {
    font-size: var(--fs-base, 14px);
    font-weight: var(--fw-medium, 500);
    color: var(--c-text-primary, #323233);
  }
  
  &-rating {
    display: flex;
    align-items: center;
  }
  
  &-time {
    font-size: var(--fs-sm, 12px);
    color: var(--c-text-secondary, #969799);
    flex-shrink: 0;
    margin-left: auto;
  }
  
  &-content {
    font-size: var(--fs-base, 14px);
    color: var(--c-text-primary, #323233);
    line-height: var(--lh-relaxed, 1.75);
    margin-bottom: var(--sp-sm, 8px);
  }
  
  &-images {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-xs, 4px);
    margin-bottom: var(--sp-sm, 8px);
  }
  
  &-image {
    width: calc((100% - 8px) / 3);
    aspect-ratio: 1;
    border-radius: var(--radius-sm, 4px);
    background-color: var(--c-bg-secondary, #f7f8fa);
    cursor: pointer;
    transition: opacity 0.2s;
    
    &:active {
      opacity: 0.8;
    }
  }
  
  &-tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-xs, 4px);
  }
  
  &-tag {
    font-size: var(--fs-xs, 10px);
    padding: var(--sp-xs, 4px) var(--sp-sm, 8px);
    background-color: var(--c-bg-secondary, #f7f8fa);
    border-radius: var(--radius-sm, 4px);
    color: var(--c-text-secondary, #969799);
  }
}
</style>
