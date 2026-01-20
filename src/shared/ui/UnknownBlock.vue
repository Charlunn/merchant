<template>
  <view class="unknown-block">
    <text class="unknown-block-text">
      未知区块类型：{{ type || "unknown" }}
    </text>
  </view>
</template>

<script setup>
const props = defineProps({
  type: {
    type: String,
    default: ''
  }
})

if (process.env.NODE_ENV === 'development') {
  console.warn(`[UnknownBlock] 未知的区块类型: ${props.type || 'unknown'}`)
}
</script>

<style lang="scss" scoped>
.unknown-block {
  padding: var(--sp-md, 16px);
  margin: var(--sp-sm, 8px) var(--sp-md, 16px);
  background-color: rgba(0, 0, 0, 0.02);
  border-radius: var(--radius-md, 8px);
  border: 1px dashed var(--c-border, #ebedf0);
}

.unknown-block-text {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-secondary, #969799);
}
</style>
