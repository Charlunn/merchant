/**
 * 单选框组组件
 * 职责：提供单选框组功能
 * 使用者：需要单选选择的表单
 */
<template>
  <view class="radio-group">
    <view
      v-for="(option, index) in options"
      :key="index"
      class="radio-group-item"
      :class="{ 'radio-group-item-active': option.value === modelValue }"
      @click="handleSelect(option.value)"
    >
      <view class="radio-group-item-radio">
        <view v-if="option.value === modelValue" class="radio-group-item-dot"></view>
      </view>
      <text class="radio-group-item-text">{{ option.label }}</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  options: {
    type: Array,
    required: true
  },
  modelValue: {
    type: [String, Number],
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const handleSelect = (value) => {
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<style lang="scss" scoped>
.radio-group {
  display: flex;
  flex-direction: column;
  gap: var(--sp-md, 16px);
  
  &-item {
    display: flex;
    align-items: center;
    gap: var(--sp-sm, 8px);
    cursor: pointer;
    
    &-radio {
      width: 20px;
      height: 20px;
      border: 2px solid var(--c-border, #ebedf0);
      border-radius: var(--radius-full, 9999px);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    &-active &-radio {
      border-color: var(--c-primary, #1F82EC);
    }
    
    &-dot {
      width: 10px;
      height: 10px;
      background-color: var(--c-primary, #1F82EC);
      border-radius: var(--radius-full, 9999px);
    }
    
    &-text {
      font-size: var(--fs-base, 14px);
      flex: 1;
    }
  }
}
</style>
