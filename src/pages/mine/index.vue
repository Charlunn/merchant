<template>
  <view class="mine-page">
    <view class="hero-wrap">
      <!-- 自定义导航栏（占位，非 fixed，无返回键） -->
      <view class="mine-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
        <view class="mine-navbar-inner">
          <view class="mine-navbar-placeholder"></view>
          <text class="mine-navbar-title">我的</text>
          <view class="mine-navbar-placeholder"></view>
        </view>
      </view>

      <BlockRenderer
        v-for="block in heroBlocks"
        :key="block.id"
        :block="block"
        scene="mine"
      />
    </view>
    <view class="content-wrap">
      <BlockRenderer
        v-for="block in contentBlocks"
        :key="block.id"
        :block="block"
        scene="mine"
      />
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import BlockRenderer from "@/domains/common/blocks/BlockRenderer.vue";

const heroBlocks = ref([]);
const contentBlocks = ref([]);
const statusBarHeight = ref(0);

const loadBlocks = async () => {
  try {
    heroBlocks.value = [
      { id: "mine-header-block", type: "mine-header", props: {} },
    ];
    contentBlocks.value = [
      { id: "mine-order-status-block", type: "mine-order-status", props: {} },
      { id: "mine-menu-block", type: "mine-menu", props: {} },
      { id: "mine-guess-like-feed-block", type: "mine-guess-like-feed", props: {} },
    ];
  } catch (error) {
    console.error("加载区块配置失败", error);
  }
};

onMounted(() => {
  // 获取状态栏高度
  try {
    const systemInfo = uni.getSystemInfoSync();
    statusBarHeight.value = systemInfo.statusBarHeight || 0;
  } catch (error) {
    statusBarHeight.value = 0;
  }
  
  loadBlocks();
});
</script>

<style lang="scss" scoped>
.mine-page {
  min-height: 100vh;
  background-color: #F9F9F9;
  padding-bottom: 120rpx; // 为 tabBar 预留空间
}

.hero-wrap {
  background: linear-gradient(180deg, #FBDFD6 0%, #F9F9F9 85%);
  padding-bottom: 50rpx; // 延伸渐变区域
  padding-left: 18rpx;
  padding-right: 18rpx;
}

// 自定义导航栏（占位，非 fixed，无返回键）
.mine-navbar {
  width: 100%;
  background: transparent; // 透明背景，让渐变穿透
}

.mine-navbar-inner {
  height: 56px; // navH = 56（与分类页保持一致）
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-md, 16px);
  position: relative;
}

.mine-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  white-space: nowrap;
}

.mine-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

.content-wrap {
  padding: 0 18rpx;
  margin-top: -50rpx; // 让第一张卡片有一部分在渐变区域内
}
</style>
