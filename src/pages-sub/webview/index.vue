/** * WebView 页 * 职责：显示网页内容 * 使用者：需要展示网页的场景 */
<template>
  <view class="page">
    <web-view :src="url"></web-view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";

const url = ref("");

onLoad((options) => {
  url.value = options.url || "";
});
</script>

<style lang="scss" scoped>
.page {
  width: 100%;
  height: 100vh;
}
</style>
