<template>
  <ConversationListBlock
    v-if="blockType === 'conversation-list'"
    v-bind="blockProps"
  />
  <UnknownBlock v-else :type="blockType" />
</template>

<script setup>
import { computed } from 'vue'
import ConversationListBlock from '@/components/blocks/message/ConversationListBlock.vue'
import UnknownBlock from '@/shared/ui/UnknownBlock.vue'

const props = defineProps({
  block: {
    type: Object,
    required: true
  }
})

const blockType = computed(() => props.block.type)
const blockProps = computed(() => props.block.props || props.block.data || {})
</script>

<style lang="scss" scoped>
</style>
