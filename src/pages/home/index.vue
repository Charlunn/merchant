<template>
  <HomePage />
</template>

<script setup>
import { onShow } from "@dcloudio/uni-app";
import { useAddressStore } from "@/store/address";
import HomePage from "@/domains/public/pages/HomePage.vue";

const addressStore = useAddressStore();

// 页面显示时刷新地址状态（从地址选择页返回时）
onShow(async () => {
  await addressStore.loadAddresses();
  await addressStore.loadSelectionState();
});
</script>
