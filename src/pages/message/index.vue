<template>
  <view class="page with-tabbar">
    <BlockRenderer
      v-for="block in blocks"
      :key="block.id"
      :block="block"
      scene="message"
    />
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import BlockRenderer from "@/domains/common/blocks/BlockRenderer.vue";

const blocks = ref([]);

const loadBlocks = async () => {
  try {
    blocks.value = [{ id: "conversation-list-block", type: "conversation-list", props: {} }];
  } catch (error) {
    console.error("加载区块配置失败", error);
  }
};

onMounted(() => {
  loadBlocks();
});
</script>

<style lang="scss" scoped></style>
