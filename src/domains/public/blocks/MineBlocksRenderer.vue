<template>
  <MineHeaderBlock
    v-if="blockType === 'mine-header'"
    v-bind="blockProps"
  />
  <MineEntryBlock
    v-else-if="blockType === 'mine-entry'"
    v-bind="blockProps"
  />
  <MineOrderStatusBlock
    v-else-if="blockType === 'mine-order-status'"
    v-bind="blockProps"
  />
  <MineMenuBlock
    v-else-if="blockType === 'mine-menu'"
    v-bind="blockProps"
  />
  <MineLoginPromptBlock
    v-else-if="blockType === 'mine-login-prompt'"
    v-bind="blockProps"
  />
  <MineGuessLikeFeedBlock
    v-else-if="blockType === 'mine-guess-like-feed'"
    v-bind="blockProps"
  />
  <MineAssetsBlock
    v-else-if="blockType === 'mine-assets'"
    v-bind="blockProps"
  />
  <UnknownBlock v-else :type="blockType" />
</template>

<script setup>
import { computed } from 'vue'
import MineHeaderBlock from '@/components/blocks/mine/MineHeaderBlock.vue'
import MineEntryBlock from '@/components/blocks/mine/MineEntryBlock.vue'
import MineOrderStatusBlock from '@/components/blocks/mine/MineOrderStatusBlock.vue'
import MineMenuBlock from '@/components/blocks/mine/MineMenuBlock.vue'
import MineLoginPromptBlock from '@/components/blocks/mine/MineLoginPromptBlock.vue'
import MineGuessLikeFeedBlock from '@/components/blocks/mine/MineGuessLikeFeedBlock.vue'
import MineAssetsBlock from '@/components/blocks/mine/MineAssetsBlock.vue'
import UnknownBlock from '@/shared/ui/UnknownBlock.vue'

const props = defineProps({
  block: {
    type: Object,
    required: true,
  },
});

const blockType = computed(() => props.block.type)
const blockProps = computed(() => props.block.props || props.block.data || {})
</script>

<style lang="scss" scoped></style>
