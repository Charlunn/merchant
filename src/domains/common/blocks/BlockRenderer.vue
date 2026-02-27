<template>
  <HomeBlocksRenderer v-if="scene === 'home'" :block="block" />
  <MessageBlocksRenderer v-else-if="scene === 'message'" :block="block" />
  <MineBlocksRenderer v-else-if="scene === 'mine'" :block="block" />
  <CommonBlocksRenderer v-else :block="block" />
</template>

<script setup>
import { computed } from "vue";
import HomeBlocksRenderer from "@/domains/public/blocks/HomeBlocksRenderer.vue";
import MessageBlocksRenderer from "@/domains/public/blocks/MessageBlocksRenderer.vue";
import MineBlocksRenderer from "@/domains/public/blocks/MineBlocksRenderer.vue";
import CommonBlocksRenderer from "./CommonBlocksRenderer.vue";

const props = defineProps({
  block: {
    type: Object,
    required: true,
    validator: (value) => {
      return value.id && value.type;
    },
  },
  scene: {
    type: String,
    default: "",
  },
});

const scene = computed(() => {
  return props.block.group || props.block.scene || props.scene || "common";
}
);
</script>

<style lang="scss" scoped>
// BlockRenderer 本身不包含样式，样式由各个 block 组件自行定义</style>

