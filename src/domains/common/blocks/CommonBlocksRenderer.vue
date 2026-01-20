<template>
  <UnknownBlock :type="blockType" />
</template>

<script setup>
import UnknownBlock from '@/shared/ui/UnknownBlock.vue'

const props = defineProps({
  block: {
    type: Object,
    required: true
  }
})

const blockType = props.block.type
</script>

<style lang="scss" scoped>
</style>
