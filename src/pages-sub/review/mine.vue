<template>
  <view class="page">
    <!-- header：头像/用户名/统计 -->
    <view class="page-header">
      <view class="user-info">
        <image
          :src="userInfo.avatar || 'https://img.yzcdn.cn/vant/cat.jpeg'"
          class="user-avatar"
          mode="aspectFill"
        />
        <text class="user-name">{{ userInfo.nickname || userInfo.username || '用户' }}</text>
      </view>
      <view class="user-stats">
        <view class="stat-item">
          <text class="stat-value">{{ stats.reviewedCount || 0 }}</text>
          <text class="stat-label">已评价</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ stats.likesCount || 0 }}</text>
          <text class="stat-label">获赞数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ stats.viewsCount || 0 }}</text>
          <text class="stat-label">浏览数</text>
        </view>
      </view>
    </view>
    
    <!-- tabs-sticky：吸顶容器 -->
    <view class="tabs-sticky">
      <SegmentNotchTabs
        v-model="activeTab"
        :tabs="['待评价', '已评价']"
        @change="handleTabChange"
      />
    </view>
    
    <!-- content：列表滚动区域 -->
    <view class="page-content">
      <!-- 待评价列表 -->
      <view v-if="activeTab === 0" class="review-list">
        <view
          v-for="item in pendingList"
          :key="item.id"
          class="pending-item card"
        >
          <image
            :src="item.productImage"
            class="pending-image"
            mode="aspectFill"
          />
          <view class="pending-content">
            <text class="pending-title">{{ item.productTitle }}</text>
            <text class="pending-hint">还会再次租赁吗,写个评价说说吧</text>
            <view class="pending-actions">
              <view class="pending-stars">
                <RatingStars :value="0" :readonly="true" />
              </view>
              <view class="pending-buttons">
                <button class="btn-quick-rate" @click="handleQuickRate(item)">一键评分</button>
                <button class="btn-go-review" @click="handleGoReview(item)">去评价</button>
              </view>
            </view>
          </view>
        </view>
        <view v-if="pendingList.length === 0" class="empty-state">
          <text>暂无待评价商品</text>
        </view>
      </view>
      
      <!-- 已评价列表 -->
      <view v-else class="review-list">
        <view
          v-for="item in reviewedList"
          :key="item.id"
          class="reviewed-item card"
        >
          <text class="reviewed-content">{{ item.content }}</text>
          <view class="reviewed-product">
            <image
              :src="item.productImage"
              class="reviewed-image"
              mode="aspectFill"
            />
            <view class="reviewed-product-info">
              <text class="reviewed-product-title">{{ item.productTitle }}</text>
              <text class="reviewed-product-subtitle">{{ item.productSubtitle }}</text>
            </view>
          </view>
          <view class="reviewed-footer">
            <view class="reviewed-rating">
              <RatingStars :value="item.rating" :readonly="true" />
            </view>
            <text class="reviewed-time">发布于{{ item.createTime }}</text>
            <text class="reviewed-more">⋯</text>
          </view>
        </view>
        <view v-if="reviewedList.length === 0" class="empty-state">
          <text>暂无评价记录</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/store/auth'
import SegmentNotchTabs from '@/components/ui/SegmentNotchTabs.vue'
import RatingStars from '@/components/ui/RatingStars.vue'
import { getPendingReviews, getMyReviews } from '@/services/review'
import { navigateTo } from '@/utils/router'

const authStore = useAuthStore()
const activeTab = ref(0)
const pendingList = ref([])
const reviewedList = ref([])
const stats = ref({
  reviewedCount: 0,
  likesCount: 0,
  viewsCount: 0
})

const userInfo = computed(() => authStore.userInfo || {})

const handleTabChange = async (index) => {
  activeTab.value = index
  await loadData()
}

const loadData = async () => {
  try {
    if (activeTab.value === 0) {
      const data = await getPendingReviews()
      pendingList.value = data || []
    } else {
      const data = await getMyReviews()
      reviewedList.value = data || []
      stats.value.reviewedCount = data?.length || 0
    }
  } catch (error) {
    // 静默处理错误
  }
}

const handleQuickRate = (item) => {
  // TODO: 实现一键评分
}

const handleGoReview = (item) => {
  navigateTo('/pages-sub/review/create', { productId: item.productId })
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f7f8fa);
  display: flex;
  flex-direction: column;
}

.page-header {
  flex-shrink: 0;
  padding: var(--sp-lg, 24px) var(--sp-md, 16px);
  background-color: var(--c-bg-primary, #ffffff);
  
  .user-info {
    display: flex;
    align-items: center;
    gap: var(--sp-md, 16px);
    margin-bottom: var(--sp-lg, 24px);
    
    .user-avatar {
      width: 120rpx;
      height: 120rpx;
      border-radius: 60rpx;
      background-color: var(--c-bg-secondary, #f7f8fa);
    }
    
    .user-name {
      font-size: var(--fs-lg, 18px);
      font-weight: var(--fw-semibold, 600);
      color: var(--c-text-primary, #323233);
    }
  }
  
  .user-stats {
    display: flex;
    gap: var(--sp-xl, 32px);
    
    .stat-item {
      display: flex;
      flex-direction: column;
      gap: var(--sp-xs, 4px);
      
      .stat-value {
        font-size: var(--fs-xl, 20px);
        font-weight: var(--fw-bold, 700);
        color: var(--c-text-primary, #323233);
      }
      
      .stat-label {
        font-size: var(--fs-sm, 12px);
        color: var(--c-text-secondary, #969799);
      }
    }
  }
}

.tabs-sticky {
  position: sticky;
  top: 0;
  z-index: 50;
  background-color: var(--c-bg-secondary, #f7f8fa);
  padding-top: var(--sp-md, 16px);
  padding-bottom: var(--sp-sm, 8px);
}

.page-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--sp-md, 16px);
}

.review-list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-md, 16px);
}

.pending-item {
  display: flex;
  gap: var(--sp-md, 16px);
  padding: var(--sp-md, 16px);
  
  .pending-image {
    width: 160rpx;
    height: 160rpx;
    border-radius: var(--radius-md, 8px);
    background-color: var(--c-bg-secondary, #f7f8fa);
    flex-shrink: 0;
  }
  
  .pending-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--sp-sm, 8px);
    
    .pending-title {
      font-size: var(--fs-base, 14px);
      color: var(--c-text-primary, #323233);
      line-height: var(--lh-normal, 1.5);
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }
    
    .pending-hint {
      font-size: var(--fs-sm, 12px);
      color: var(--c-text-secondary, #969799);
    }
    
    .pending-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: var(--sp-xs, 4px);
      
      .pending-stars {
        flex: 1;
      }
      
      .pending-buttons {
        display: flex;
        gap: var(--sp-sm, 8px);
        
        .btn-quick-rate,
        .btn-go-review {
          padding: var(--sp-xs, 4px) var(--sp-md, 16px);
          border-radius: var(--radius-md, 8px);
          font-size: var(--fs-sm, 12px);
          border: none;
          height: auto;
          line-height: 1.5;
        }
        
        .btn-quick-rate {
          background-color: var(--c-bg-secondary, #f7f8fa);
          color: var(--c-text-primary, #323233);
        }
        
        .btn-go-review {
          background-color: #ff6b35;
          color: #ffffff;
        }
      }
    }
  }
}

.reviewed-item {
  padding: var(--sp-md, 16px);
  display: flex;
  flex-direction: column;
  gap: var(--sp-md, 16px);
  
  .reviewed-content {
    font-size: var(--fs-base, 14px);
    color: var(--c-text-primary, #323233);
    line-height: var(--lh-relaxed, 1.75);
  }
  
  .reviewed-product {
    display: flex;
    gap: var(--sp-md, 16px);
    padding: var(--sp-md, 16px);
    background-color: var(--c-bg-secondary, #f7f8fa);
    border-radius: var(--radius-md, 8px);
    
    .reviewed-image {
      width: 120rpx;
      height: 120rpx;
      border-radius: var(--radius-md, 8px);
      background-color: var(--c-bg-tertiary, #ededed);
      flex-shrink: 0;
    }
    
    .reviewed-product-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--sp-xs, 4px);
      
      .reviewed-product-title {
        font-size: var(--fs-base, 14px);
        color: var(--c-text-primary, #323233);
        font-weight: var(--fw-medium, 500);
      }
      
      .reviewed-product-subtitle {
        font-size: var(--fs-sm, 12px);
        color: var(--c-text-secondary, #969799);
      }
    }
  }
  
  .reviewed-footer {
    display: flex;
    align-items: center;
    gap: var(--sp-md, 16px);
    
    .reviewed-rating {
      flex: 1;
    }
    
    .reviewed-time {
      font-size: var(--fs-sm, 12px);
      color: var(--c-text-secondary, #969799);
    }
    
    .reviewed-more {
      font-size: var(--fs-lg, 18px);
      color: var(--c-text-secondary, #969799);
      line-height: 1;
    }
  }
}

.empty-state {
  padding: var(--sp-xxl, 48px);
  text-align: center;
  
  text {
    font-size: var(--fs-base, 14px);
    color: var(--c-text-secondary, #969799);
  }
}
</style>