/**
 * 评分星星组件
 * 职责：显示和选择评分（星星）
 * 使用者：评价相关页面
 */
<template>
  <view class="rating-stars">
    <view
      v-for="(star, index) in starList"
      :key="index"
      class="rating-star"
      :class="{ 'rating-star-active': index < value }"
      @click="handleStarClick(index + 1)"
    >
      <text class="rating-star-icon">{{ readonly ? '★' : '☆' }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: {
    type: Number,
    default: 0
  },
  max: {
    type: Number,
    default: 5
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:value', 'change'])

const starList = computed(() => {
  return Array(props.max).fill(0)
})

const handleStarClick = (rating) => {
  if (props.readonly) return
  emit('update:value', rating)
  emit('change', rating)
}
</script>

<style lang="scss" scoped>
.rating-stars {
  display: flex;
  gap: var(--sp-xs, 4px);
}

.rating-star {
  color: var(--c-text-tertiary, #c8c9cc);
  cursor: pointer;
  
  &-active {
    color: #ffd700; // 金色星星，后续可替换为图标
  }
  
  &-icon {
    font-size: var(--fs-base, 14px);
    line-height: 1;
  }
}
</style>
