<template>
  <HomePage />
</template>

<script setup>
import { onLoad, onShow } from "@dcloudio/uni-app";
import { useAddressStore } from "@/store/address";
import { useCategoryTreeStore } from "@/store/categoryTree";
import HomePage from "@/domains/public/pages/HomePage.vue";

const addressStore = useAddressStore();
const categoryTreeStore = useCategoryTreeStore();

// 页面加载时：确保分类树已加载（只请求一次）
onLoad(async () => {
  // 先从 storage 恢复缓存
  categoryTreeStore.hydrateFromStorage();
  
  // 确保分类树已加载（如果缓存有效则不请求）
  try {
    await categoryTreeStore.ensureLoaded(false);
  } catch (error) {
    console.error('[HomePage] 加载分类树失败', error);
  }
});

// 页面显示时刷新地址状态（从地址选择页返回时）
onShow(async () => {
  await addressStore.loadAddresses();
  await addressStore.loadSelectionState();
});
</script>
