/** * 首页（新架构） * 职责：首页展示，使用区块配置驱动渲染（Registry 架构） *
使用者：用户 */
<template>
  <view class="page with-tabbar">
    <BlockRenderer
      v-for="block in blocks"
      :key="block.id"
      :block="block"
      scene="home"
    />
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import BlockRenderer from "@/domains/common/blocks/BlockRenderer.vue";
import { getHomeBlocks } from "@/services/home";
import { toHomePageBlocks } from "@/shared/adapters/homeBlocksAdapter";
import { DATA_MODE } from "@/config/dataMode";

const blocks = ref([]);

const loadBlocks = async () => {
  if (DATA_MODE === "mock") {
    blocks.value = await getHomeBlocks();
    // console.log(
    //   "[HomePage] MOCK 模式，blocks类型:",
    //   blocks.value.map((b) => b.type)
    // );
    return;
  }

  try {
    const rawBlocks = await getHomeBlocks();
    if (rawBlocks && rawBlocks.length > 0) {
      const vmBlocks = toHomePageBlocks(rawBlocks);
      const typeMap = {
        HeroBanner: "home-hero",
        IconNav: "category-nav",
        RankTabs: "hot-rank-tabs",
        ProductFeed: "product-feed",
      };
      const orderMap = {
        "home-hero": 1,
        "category-nav": 2,
        "hot-rank-tabs": 3,
        "product-feed": 4,
      };
      blocks.value = vmBlocks
        .map((vm) => {
          let props = vm.props || {};
          if (vm.type === "IconNav" && props.items) {
            props = { categories: props.items };
          }
          return {
            id: vm.id,
            type: typeMap[vm.type] || vm.type.toLowerCase(),
            props,
          };
        })
        .filter((block) => block.type !== "product-feed")
        .sort((a, b) => {
          const orderA = orderMap[a.type] || 999;
          const orderB = orderMap[b.type] || 999;
          return orderA - orderB;
        });
      // console.log(
      //   "[HomePage] API 模式，blocks类型:",
      //   blocks.value.map((b) => b.type)
      // );
      const hasCategoryNav = blocks.value.some(
        (b) => b.type === "category-nav"
      );
      if (!hasCategoryNav) {
        console.warn(
          "[HomePage] ⚠️ 接口未返回 category-nav 区块，导航可能不显示"
        );
      }
      return;
    }

    blocks.value = [
      {
        id: "home-hero-block",
        type: "home-hero",
        props: {
          backgroundImage: "/static/home/hero-bg.png",
        },
      },
      {
        id: "category-nav-block",
        type: "category-nav",
        props: {},
      },
      {
        id: "hot-rank-tabs-block",
        type: "hot-rank-tabs",
        props: {},
      },
    ];
  } catch (error) {
    console.error("加载区块配置失败", error);
    blocks.value = [
      {
        id: "home-hero-block",
        type: "home-hero",
        props: {
          backgroundImage: "/static/home/hero-bg.png",
        },
      },
      {
        id: "category-nav-block",
        type: "category-nav",
        props: {},
      },
      {
        id: "hot-rank-tabs-block",
        type: "hot-rank-tabs",
        props: {},
      },
    ];
  }
};

onMounted(() => {
  loadBlocks();
});
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
</style>
