/** * 角标组件 * 职责：显示数字角标或点状角标 * 使用者：需要显示角标的地方 */
<template>
  <view class="badge" :class="{ 'badge-dot': dot, 'badge-hidden': !show }">
    <text v-if="!dot" class="badge-text">{{ displayText }}</text>
  </view>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  count: {
    type: Number,
    default: 0,
  },
  dot: {
    type: Boolean,
    default: false,
  },
  max: {
    type: Number,
    default: 99,
  },
});

const show = computed(() => {
  return props.dot || props.count > 0;
});

const displayText = computed(() => {
  if (props.count > props.max) {
    return `${props.max}+`;
  }
  return props.count.toString();
});
</script>

<style lang="scss" scoped>
.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background-color: var(--c-error, #ee0a24);
  color: #ffffff;
  border-radius: var(--radius-full, 9999px);
  font-size: var(--fs-xs, 10px);
  line-height: 1;

  &-dot {
    min-width: 8px;
    width: 8px;
    height: 8px;
    padding: 0;
  }

  &-hidden {
    display: none;
  }

  &-text {
    font-size: inherit;
  }
}
</style>
