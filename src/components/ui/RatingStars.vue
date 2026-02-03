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
      <image 
        class="rating-star-icon" 
        src="/static/icons/star.png"
        mode="aspectFit"
      />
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

const emit = defineEmits(['update:value', 'change', 'doubleClick'])

const starList = computed(() => {
  return Array(props.max).fill(0)
})

// 确认检测：记录上次点击的评分
let lastClickRating = 0

const handleStarClick = (rating) => {
  if (props.readonly) return
  
  // 如果再次点击同一颗星，认为是确认提交
  if (lastClickRating === rating && props.value === rating) {
    // 触发确认事件（提交评价）
    emit('doubleClick', rating)
    // 重置记录
    lastClickRating = 0
  } else {
    // 第一次点击或点击不同的星：立即更新显示（渲染选了几颗星）
    emit('update:value', rating)
    emit('change', rating)
    // 记录当前点击的评分
    lastClickRating = rating
  }
}
</script>

<style lang="scss" scoped>
.rating-stars {
  display: flex;
  gap: var(--sp-xs, 4px);
}

.rating-star {
  cursor: pointer;
  
  .rating-star-icon {
    width: 32rpx;
    height: 30rpx;
    opacity: 0.3; // 未选中状态：降低透明度
    filter: grayscale(100%); // 未选中状态：灰色
  }
  
  &-active {
    .rating-star-icon {
      opacity: 1;
      filter: none; // 选中状态：显示原图
    }
  }
}
</style>
