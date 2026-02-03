/**
 * 评分行组件
 * 职责：显示一行评分（标签 + 5颗星星）
 * 使用者：评价填写页
 */
<template>
  <view class="rate-form-star-row">
    <text class="rate-form-star-label">{{ label }}</text>
    <view class="rate-form-stars">
      <view
        v-for="(star, index) in starList"
        :key="index"
        class="rate-form-star"
        :class="{ 'rate-form-star-active': index < modelValue }"
        @click="handleStarClick(index + 1)"
      >
        <image 
          class="rate-form-star-icon" 
          src="/static/icons/star.png"
          mode="aspectFit"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  modelValue: {
    type: Number,
    default: 0
  },
  max: {
    type: Number,
    default: 5
  }
})

const emit = defineEmits(['update:modelValue'])

const starList = computed(() => {
  return Array(props.max).fill(0)
})

const handleStarClick = (rating) => {
  emit('update:modelValue', rating)
}
</script>

<style lang="scss" scoped>
.rate-form-star-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--sp-md, 16px) 0;
}

.rate-form-star-label {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
  flex-shrink: 0;
}

.rate-form-stars {
  display: flex;
  gap: var(--sp-xs, 4px);
}

.rate-form-star {
  cursor: pointer;
  
  .rate-form-star-icon {
    width: 32rpx;
    height: 30rpx;
    opacity: 0.3;
    filter: grayscale(100%);
  }
  
  &-active {
    .rate-form-star-icon {
      opacity: 1;
      filter: none;
    }
  }
}
</style>
