<template>
  <view class="page">
    <!-- hero-wrap：导航栏和头像区，带背景渐变 -->
    <view class="hero-wrap">
      <!-- 自定义导航栏（占位，非 fixed，有返回键） -->
      <view class="review-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
        <view class="review-navbar-inner">
          <view class="review-navbar-back" @click="handleBack">
            <text class="review-navbar-back-icon">‹</text>
          </view>
          <text class="review-navbar-title">我的评价</text>
          <view class="review-navbar-placeholder"></view>
        </view>
      </view>
      
      <!-- header：头像/用户名/统计 -->
      <view class="page-header">
        <image
          :src="userInfo.avatar || 'https://img.yzcdn.cn/vant/cat.jpeg'"
          class="user-avatar"
          mode="aspectFill"
        />
        <view class="header-info">
          <text class="user-name">{{ userInfo.nickname || userInfo.username || '用户' }}</text>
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
      </view>
    </view>
    
    <!-- content-wrap：tabs 和列表内容 -->
    <view class="content-wrap">
      <!-- tabs-sticky：吸顶容器 -->
      <view class="tabs-sticky">
        <view class="segment-tabs-container">
          <view 
            class="segment-tab" 
            :class="{ 'segment-tab-active': activeTab === 0 }"
            @click="handleTabChange(0)"
          >
            <text class="segment-tab-text">待评价</text>
          </view>
          <view 
            class="segment-tab" 
            :class="{ 'segment-tab-active': activeTab === 1 }"
            @click="handleTabChange(1)"
          >
            <text class="segment-tab-text">已评价</text>
          </view>
        </view>
      </view>
      
      <!-- content：列表滚动区域 -->
      <view class="page-content">
      <!-- 待评价列表 -->
      <view v-if="activeTab === 0" class="review-list">
        <view
          v-for="item in pendingList"
          :key="item.id"
          class="pending-item card"
        ><view class="image-content">
            <image
              :src="item.productImage"
              class="pending-image"
              mode="aspectFill"
            />
            <view class="One-Click-buttons">
                  <button class="btn-quick-rate" @click="handleQuickRate(item)">一键评分</button>
                </view></view>
          <view class="pending-content">
            <text class="pending-title">{{ item.productTitle }}</text>
            <text class="pending-hint">还会再次租赁吗,写个评价说说吧</text>
            <view class="pending-actions">
              <view class="pending-stars">
                <RatingStars v-model:value="item.rating" />
              </view>
              <view class="pending-buttons">
                <!-- <button class="btn-quick-rate" @click="handleQuickRate(item)">一键评分</button> -->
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
            <text class="reviewed-more" @click.stop="handleShowActions(item)">⋯</text>
          </view>
        </view>
        <view v-if="reviewedList.length === 0" class="empty-state">
          <text>暂无评价记录</text>
        </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/store/auth'
import RatingStars from '@/components/ui/RatingStars.vue'
import { getPendingReviews, getMyReviews, deleteReview } from '@/services/review'
import { navigateTo } from '@/utils/router'
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { useSmartBack } from '@/composables/useSmartBack'

onMounted(() => {
  loadData()
})

const authStore = useAuthStore()
const statusBarHeight = useStatusBarHeight()
const handleBack = useSmartBack()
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
      // 初始化评分字段，默认为0
      pendingList.value = (data || []).map(item => ({ ...item, rating: 0 }))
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
  navigateTo('/pages-sub/ops/review/create', { productId: item.productId })
}

const handleShowActions = (item) => {
  uni.showActionSheet({
    itemList: ['删除'],
    itemColor: '#ff4d4f',
    success: (res) => {
      if (res.tapIndex === 0) {
        uni.showModal({
          title: '提示',
          content: '确定要删除这条评价吗？',
          success: async (modalRes) => {
            if (modalRes.confirm) {
              await deleteReviewItem(item)
            }
          }
        })
      }
    }
  })
}

const deleteReviewItem = async (item) => {
  try {
    uni.showLoading({ title: '删除中' })
    await deleteReview(item.id)
    uni.showToast({ title: '删除成功', icon: 'success' })
    // 更新列表
    reviewedList.value = reviewedList.value.filter(r => r.id !== item.id)
    stats.value.reviewedCount = reviewedList.value.length
  } catch (error) {
    uni.showToast({ title: '删除失败', icon: 'none' })
    console.error(error)
  } finally {
    uni.hideLoading()
  }
}

</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  background-color: #F9F9F9;
}

// hero-wrap：导航栏和头像区，带背景渐变
.hero-wrap {
  background: linear-gradient(180deg, #FBDFD6 0%, #F9F9F9 85%);
  padding-bottom: 50rpx; // 延伸渐变区域
  padding-left: 18rpx;
  padding-right: 18rpx;
}

// 自定义导航栏（占位，非 fixed，有返回键）
.review-navbar {
  width: 100%;
  background: transparent; // 透明背景，让渐变穿透
}

.review-navbar-inner {
  height: 56px; // navH = 56（与分类页保持一致）
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-md, 16px);
  position: relative;
}

.review-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  white-space: nowrap;
}

.review-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.review-navbar-back-icon {
  font-size: 32px;
  color: var(--c-text-primary, #323233);
  line-height: 1;
}

.review-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

.page-header {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
  padding: 44rpx 14rpx 0;
  background: transparent; // 透明背景，让渐变穿透
  gap: var(--sp-md, 16px);
  
  .user-avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 60rpx;
    background-color: var(--c-bg-secondary, #f7f8fa);
    flex-shrink: 0;
  }
  
  .header-info {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--sp-sm, 8px);
    
    .user-name {
      font-size: var(--fs-lg, 18px);
      font-weight: var(--fw-semibold, 600);
      color: var(--c-text-primary, #323233);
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
}

.content-wrap {
  padding: 0;
  margin-top: 0; // 内容区贴边，紧贴hero-wrap底部
}

.tabs-sticky {
  position: sticky;
  top: 0;
  z-index: 50;
  background-color: #fdf2f2;
  padding-top: 0;
}

.segment-tabs-container {
  display: flex;
  align-items: flex-end;
  height: 44px;
  background-color: transparent;
  padding: 0;
  margin: 0;
}

.segment-tab {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  border-radius: 12px 12px 0 0;
  
  &:first-child {
    flex: 1;
  }
  
  &:last-child {
    flex: 2;
  }
  
  &-text {
    font-size: var(--fs-base, 14px);
    color: #969799;
    font-weight: 500;
  }
  
  &-active {
    background-color: #ffffff;
    
    .segment-tab-text {
      color: var(--c-text-primary, #323233);
      font-weight: var(--fw-bold, 700);
      font-size: 16px;
    }
  }
}

/* 视觉连接处理 (Notch/Flare) */
/* 当左侧选中时，右下角添加连接弧 */
.segment-tab:first-child.segment-tab-active::after {
  content: '';
  position: absolute;
  bottom: 0;
  right: -10px;
  width: 10px;
  height: 10px;
  background: radial-gradient(circle at top right, transparent 10px, #ffffff 10px);
  z-index: 1;
}

/* 当右侧选中时，左下角添加连接弧 */
.segment-tab:last-child.segment-tab-active::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: -10px;
  width: 10px;
  height: 10px;
  background: radial-gradient(circle at top left, transparent 10px, #ffffff 10px);
  z-index: 1;
}

.page-content {
  flex: 1;
  overflow-y: auto;
  background-color: #ffffff; 
  padding: var(--sp-md, 16px) 0;
  /* 确保内容区域与Tab无缝连接，可能需要调整padding-top如果视觉上有断层 */
  padding-top: var(--sp-md, 16px);
}

.review-list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-md, 16px);
  margin-bottom: auto;
}

.pending-item {
  display: flex;
  gap: var(--sp-md, 16px);
  padding: var(--sp-md, 16px);
  border-bottom: 1px solid #f7f8fa;
  
  .pending-image {
    width: 120rpx;
    height: 120rpx;
    border-radius: var(--radius-md, 8px);
    background-color: var(--c-bg-secondary, #f7f8fa);
    flex-shrink: 0;
  }
  
  .image-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--sp-xs, 4px);
    flex-shrink: 0;
    
    .One-Click-buttons {
      width: 100%;
      
      .btn-quick-rate {
        width: 100%;
        height: auto;
        font-size: 24rpx;
        padding: 12rpx 0;
        line-height: 1.2;
        background-color: var(--c-bg-secondary, #f7f8fa);
        color: var(--c-text-primary, #323233);
        border-radius: 8rpx;
        border: none;
        min-height: 64rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        
        &::after {
          border: none;
        }
      }
    }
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
      line-clamp: 2;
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
      .One-Click-buttons{
         .btn-quick-rate {
          width: 20px;
          height: 20px;
          background-color: var(--c-bg-secondary, #f7f8fa);
          color: var(--c-text-primary, #323233);
        }
      }
      .pending-buttons {
        display: flex;
        gap: var(--sp-sm, 8px);
        
        .btn-quick-rate,
        .btn-go-review {
          padding: 12rpx 32rpx;
          border-radius: 8rpx;
          font-size: 24rpx;
          border: none;
          height: auto;
          line-height: 1.5;
          min-height: 64rpx;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .btn-quick-rate {
          background-color: var(--c-bg-secondary, #f7f8fa);
          color: var(--c-text-primary, #323233);
        }
        .btn-go-review {
          background-color: #FFEFDF;
          color: #ff6b35;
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
  border-bottom: 1px solid #f7f8fa;

  &:last-child {
    border-bottom: none;
  }
  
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