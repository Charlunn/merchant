/**
 * 开关组件
 * 职责：提供开关切换功能
 * 使用者：设置页面等
 */
<template>
  <view class="switch" :class="{ 'switch-active': modelValue }" @click="handleToggle">
    <view class="switch-handle"></view>
  </view>
</template>

<script setup>
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const handleToggle = () => {
  const newValue = !props.modelValue
  emit('update:modelValue', newValue)
  emit('change', newValue)
}
</script>

<style lang="scss" scoped>
.switch {
  position: relative;
  width: 44px;
  height: 22px;
  background-color: var(--c-text-tertiary, #c8c9cc);
  border-radius: var(--radius-full, 9999px);
  cursor: pointer;
  transition: background-color 0.3s;
  
  &-active {
    background-color: var(--c-primary, #3cc51f);
  }
  
  &-handle {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 18px;
    height: 18px;
    background-color: #ffffff;
    border-radius: var(--radius-full, 9999px);
    transition: transform 0.3s;
  }
  
  &-active &-handle {
    transform: translateX(22px);
  }
}
</style>
