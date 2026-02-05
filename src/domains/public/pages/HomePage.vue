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

// 获取默认区块配置（降级方案）
const getDefaultBlocks = () => [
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

const loadBlocks = async () => {
  if (DATA_MODE === "mock") {
    try {
      blocks.value = await getHomeBlocks();
      // console.log(
      //   "[HomePage] MOCK 模式，blocks类型:",
      //   blocks.value.map((b) => b.type)
      // );
    } catch (error) {
      console.error("[HomePage] MOCK 模式加载失败，使用默认区块", error);
      blocks.value = getDefaultBlocks();
    }
    return;
  }

  // API 模式：尝试从后端获取数据，失败则显示默认内容
  try {
    const rawBlocks = await getHomeBlocks();
    
    // 如果返回空数据或无效数据，使用默认区块
    if (!rawBlocks || !Array.isArray(rawBlocks) || rawBlocks.length === 0) {
      console.warn("[HomePage] API 返回空数据，使用默认区块");
      blocks.value = getDefaultBlocks();
      return;
    }

    // 尝试转换数据
    let vmBlocks;
    try {
      vmBlocks = toHomePageBlocks(rawBlocks);
    } catch (adapterError) {
      console.error("[HomePage] 数据转换失败，使用默认区块", adapterError);
      blocks.value = getDefaultBlocks();
      return;
    }

    // 如果转换后没有有效区块，使用默认区块
    if (!vmBlocks || vmBlocks.length === 0) {
      console.warn("[HomePage] 转换后无有效区块，使用默认区块");
      blocks.value = getDefaultBlocks();
      return;
    }

    // 映射和排序区块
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

    // 如果最终没有区块，使用默认区块
    if (blocks.value.length === 0) {
      console.warn("[HomePage] 处理后无有效区块，使用默认区块");
      blocks.value = getDefaultBlocks();
      return;
    }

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
  } catch (error) {
    console.error("[HomePage] 加载区块配置失败，使用默认区块", error);
    blocks.value = getDefaultBlocks();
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
