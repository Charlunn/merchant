/** * 标签页组件 * 职责：提供标签页切换功能 * 使用者：需要标签切换的页面/组件 */
<template>
  <view class="tabs">
    <view class="tabs-header">
      <view
        v-for="(tab, index) in tabs"
        :key="index"
        class="tabs-item"
        :class="{ 'tabs-item-active': index === activeIndex }"
        @click="handleTabClick(index)"
      >
        <text class="tabs-item-text">{{ tab.label }}</text>
      </view>
    </view>
    <view class="tabs-content">
      <slot :activeIndex="activeIndex" />
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  tabs: {
    type: Array,
    required: true,
  },
  modelValue: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(["update:modelValue", "change"]);

const activeIndex = ref(props.modelValue);

watch(
  () => props.modelValue,
  (val) => {
    activeIndex.value = val;
  }
);

const handleTabClick = (index) => {
  activeIndex.value = index;
  emit("update:modelValue", index);
  emit("change", index);
};
</script>

<style lang="scss" scoped>
.tabs {
  &-header {
    display: flex;
    background-color: var(--c-bg-primary, #ffffff);
    border-bottom: 1px solid var(--c-border, #ebedf0);
  }

  &-item {
    flex: 1;
    padding: var(--sp-md, 16px);
    text-align: center;
    cursor: pointer;

    &-active {
      color: var(--c-primary, #3cc51f);
      border-bottom: 2px solid var(--c-primary, #3cc51f);
    }

    &-text {
      font-size: var(--fs-base, 14px);
      font-weight: var(--fw-medium, 500);
    }
  }

  &-content {
    // 内容区域样式由使用者自定义
  }
}
</style>
