<template>
  <view class="stub-block">
    <text class="stub-block-text">
      未实现的区块类型：{{ type || "unknown" }}
    </text>
  </view>
</template>

<script setup lang="ts">
/**
 * StubBlock
 * 说明：
 * - 当 BlockRenderer 没能在 registry 中找到 block.type 对应的组件时，统一回退到本组件；
 * - 仅用于开发阶段的可视化提示，线上可以根据需要隐藏或弱化样式。
 */

const props = defineProps<{
  type?: string;
}>();
</script>

<style scoped lang="scss">
.stub-block {
  padding: var(--sp-md, 16px);
  margin: var(--sp-sm, 8px) var(--sp-md, 16px);
  background-color: rgba(0, 0, 0, 0.02);
  border-radius: var(--radius-md, 8px);
  border: 1px dashed var(--c-border, #ebedf0);
}

.stub-block-text {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
}
</style>

