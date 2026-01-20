<template>
  <view class="product-reviews-page">
    <view class="product-reviews-content">
      <Tabs
        v-model="activeTabIndex"
        :tabs="tabs"
        @change="handleTabChange"
        class="product-reviews-tabs"
      >
        <template #default>
          <scroll-view
            class="product-reviews-scroll"
            scroll-y
            @scrolltolower="handleLoadMore"
            :refresher-enabled="false"
          >
            <view class="product-reviews-list">
              <ReviewItem
                v-for="(item, index) in reviewList"
                :key="item.id || index"
                :review="item"
              />
              <view v-if="loading" class="product-reviews-loading">
                <text>加载中...</text>
              </view>
              <view v-else-if="!hasMore && reviewList.length > 0" class="product-reviews-end">
                <text>没有更多了</text>
              </view>
              <view v-else-if="reviewList.length === 0" class="product-reviews-empty">
                <text>暂无评价</text>
              </view>
            </view>
          </scroll-view>
        </template>
      </Tabs>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import Tabs from "@/components/ui/Tabs.vue";
import ReviewItem from "@/components/business/ReviewItem.vue";
import { getProductReviews } from "@/services/review";

const productId = ref("");
const activeTabIndex = ref(0);
const reviewData = ref({
  totalCount: 0,
  tabs: [],
  list: [],
  page: 1,
  pageSize: 10,
  hasMore: false,
});
const loading = ref(false);

const tabs = computed(() => {
  return reviewData.value.tabs.map((tab) => ({
    label: tab.label,
    value: tab.value,
  }));
});

const reviewList = computed(() => {
  return reviewData.value.list || [];
});

const hasMore = computed(() => {
  return reviewData.value.hasMore;
});

const currentTab = computed(() => {
  if (reviewData.value.tabs.length > 0 && activeTabIndex.value < reviewData.value.tabs.length) {
    return reviewData.value.tabs[activeTabIndex.value].value;
  }
  return "all";
});

const loadReviews = async (reset = false) => {
  if (!productId.value || loading.value) return;

  loading.value = true;
  const page = reset ? 1 : reviewData.value.page;

  try {
    const result = await getProductReviews(productId.value, {
      tab: currentTab.value,
      page: page,
      limit: reviewData.value.pageSize,
    });

    if (reset) {
      reviewData.value = {
        ...result,
        page: result.page || page,
        pageSize: result.pageSize || reviewData.value.pageSize,
      };
    } else {
      reviewData.value.list = [...reviewData.value.list, ...result.list];
      reviewData.value.page = result.page || reviewData.value.page;
      reviewData.value.hasMore = result.hasMore;
      reviewData.value.tabs = result.tabs;
    }
  } catch (error) {
    // 静默处理错误
  } finally {
    loading.value = false;
  }
};

const handleTabChange = (index) => {
  activeTabIndex.value = index;
  loadReviews(true);
};

const handleLoadMore = () => {
  if (hasMore.value && !loading.value) {
    reviewData.value.page += 1;
    loadReviews(false);
  }
};

onLoad((options) => {
  productId.value = options.id || "";
  if (productId.value) {
    loadReviews(true);
  }
});
</script>

<style lang="scss" scoped>
.product-reviews-page {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.product-reviews-content {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.product-reviews-scroll {
  flex: 1;
  min-height: 0;
}

.product-reviews-list {
  padding: 16px;
}

.product-reviews-loading,
.product-reviews-end,
.product-reviews-empty {
  text-align: center;
  padding: 20px;
  font-size: 14px;
  color: #969799;
}

:deep(.product-reviews-tabs) {
  background-color: #ffffff;
}

:deep(.product-reviews-tabs .tabs-header) {
  flex-wrap: wrap;
  padding: 12px 16px;
  gap: 8px;
  border-bottom: none;
  background-color: #ffffff;
}

:deep(.product-reviews-tabs .tabs-item) {
  flex: 0 0 auto;
  padding: 6px 16px;
  border-radius: 16px;
  background-color: #f7f8fa;
  border: none;
  margin-right: 8px;
  margin-bottom: 8px;
  min-width: auto;
}

:deep(.product-reviews-tabs .tabs-item-active) {
  background-color: #ff6b35;
  color: #ffffff;
  border-bottom: none;
}

:deep(.product-reviews-tabs .tabs-item-active .tabs-item-text) {
  color: #ffffff;
  font-weight: 500;
}
</style>
