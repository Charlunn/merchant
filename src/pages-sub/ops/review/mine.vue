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
              <text class="stat-value">{{ stats.pendingCount || 0 }}</text>
              <text class="stat-label">待评价</text>
            </view>
            <view class="stat-item">
              <text class="stat-value">{{ stats.reviewedCount || 0 }}</text>
              <text class="stat-label">已评价</text>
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
                <RatingStars 
                  v-model:value="item.rating" 
                  @doubleClick="(rating) => handleStarDoubleClick(item, rating)"
                />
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
          <text class="reviewed-content">{{ item.content || '暂无评价内容' }}</text>
          
          <!-- 评价图片 -->
          <view v-if="item.images && item.images.length > 0" class="reviewed-images">
            <view
              v-for="(img, imgIndex) in item.images"
              :key="imgIndex"
              class="reviewed-image-item"
              @click="handlePreviewReviewImage(item.images, imgIndex)"
            >
              <image
                :src="img"
                class="reviewed-image-thumb"
                mode="aspectFill"
              />
            </view>
          </view>
          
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useAuthStore } from '@/store/auth'
import RatingStars from '@/components/ui/RatingStars.vue'
import { getPendingReviews, getMyReviews, deleteReview, submitReview, getProductReviews } from '@/services/review'
import { navigateTo } from '@/utils/router'
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { useSmartBack } from '@/composables/useSmartBack'
import { setWithTTL, getWithTTL } from '@/utils/native/storage'

// 本地存储键：已评价的商品ID列表
const STORAGE_KEY_RATED_ITEMS = 'review_rated_items'
// 本地存储键：已评价的完整数据列表
const STORAGE_KEY_REVIEWED_LIST = 'review_reviewed_list'

onMounted(() => {
  loadData()
  // 监听评价提交事件
  uni.$on('rate:submitted', handleRateSubmitted)
})

onUnmounted(() => {
  // 移除事件监听
  uni.$off('rate:submitted', handleRateSubmitted)
})

// 页面显示时，如果当前在待评价Tab，重新加载待评价数据（作为兜底，确保列表最新）
onShow(() => {
  // 只在待评价Tab时重新加载，避免覆盖已评价列表的事件更新
  if (activeTab.value === 0) {
    loadData()
  }
})

const authStore = useAuthStore()
const statusBarHeight = useStatusBarHeight()
const handleBack = useSmartBack()
const activeTab = ref(0)
const pendingList = ref([])
const reviewedList = ref([])
const stats = ref({
  pendingCount: 0,
  reviewedCount: 0,
  viewsCount: 0
})

const userInfo = computed(() => authStore.userInfo || {})

const handleTabChange = async (index) => {
  activeTab.value = index
  await loadData()
}

// 获取已评价的商品ID列表（从本地存储）
const getRatedItems = async () => {
  try {
    const ratedItems = await getWithTTL(STORAGE_KEY_RATED_ITEMS)
    return ratedItems || []
  } catch (error) {
    console.warn('[我的评价页] 读取已评价列表失败:', error)
    return []
  }
}

// 保存已评价的商品ID到本地存储
const saveRatedItem = async (orderId, orderItemId) => {
  try {
    const ratedItems = await getRatedItems()
    // 使用 orderItemId 作为唯一标识，如果没有则使用 orderId
    const itemId = orderItemId || orderId
    if (itemId && !ratedItems.includes(itemId)) {
      ratedItems.push(itemId)
      // 保存到本地存储，TTL 设置为 1 年
      await setWithTTL(STORAGE_KEY_RATED_ITEMS, ratedItems, 365 * 24 * 60 * 60 * 1000)
      console.log('[我的评价页] ✅ 已保存到本地存储:', itemId)
    }
  } catch (error) {
    console.error('[我的评价页] 保存已评价列表失败:', error)
  }
}

// 获取已评价的完整数据列表（从本地存储）
const getReviewedListFromStorage = async () => {
  try {
    const reviewedList = await getWithTTL(STORAGE_KEY_REVIEWED_LIST)
    return reviewedList || []
  } catch (error) {
    console.warn('[我的评价页] 读取已评价列表失败:', error)
    return []
  }
}

// 保存已评价的完整数据到本地存储
const saveReviewedItem = async (ratedItem) => {
  try {
    const reviewedList = await getReviewedListFromStorage()
    // 检查是否已存在（避免重复）
    const itemId = ratedItem.orderItemId || ratedItem.orderId || ratedItem.id
    const existingIndex = reviewedList.findIndex(item => 
      (item.orderItemId && item.orderItemId === itemId) ||
      (item.orderId && item.orderId === itemId) ||
      item.id === itemId
    )
    
    if (existingIndex !== -1) {
      // 更新已存在的项
      reviewedList[existingIndex] = ratedItem
    } else {
      // 添加到列表顶部
      reviewedList.unshift(ratedItem)
    }
    
    // 保存到本地存储，TTL 设置为 1 年
    await setWithTTL(STORAGE_KEY_REVIEWED_LIST, reviewedList, 365 * 24 * 60 * 60 * 1000)
    console.log('[我的评价页] ✅ 已保存已评价数据到本地存储')
  } catch (error) {
    console.error('[我的评价页] 保存已评价数据失败:', error)
  }
}

const loadData = async () => {
  try {
    if (activeTab.value === 0) {
      // 待评价 Tab：加载待评价列表
      const data = await getPendingReviews()
      // 获取已评价的商品ID列表
      const ratedItems = await getRatedItems()
      console.log('[我的评价页] 已评价的商品ID列表:', ratedItems)
      
      // 过滤掉已评价的商品
      const filteredData = (data || []).filter(item => {
        const itemId = item.orderItemId || item.orderId || item.id
        const isRated = ratedItems.includes(itemId)
        if (isRated) {
          console.log('[我的评价页] 过滤已评价商品:', itemId, item.productTitle)
        }
        return !isRated
      })
      
      // 初始化评分字段，默认为0
      pendingList.value = filteredData.map(item => ({ ...item, rating: 0 }))
      // 更新待评价数量
      stats.value.pendingCount = pendingList.value.length
      console.log('[我的评价页] 加载待评价列表，原始数量:', data?.length || 0, '过滤后数量:', pendingList.value.length)
    } else {
      // 已评价 Tab：调用接口获取数据
      try {
        const res = await getMyReviews({ pageNum: 1, pageSize: 20 })
        console.log('[我的评价页] 获取已评价列表:', res)
        
        if (res && res.code === 200 && res.data && res.data.rows) {
          // 数据映射：将接口返回的数据格式映射为前端组件需要的格式
          const mappedList = res.data.rows.map(item => {
            return {
              id: item.id,
              // 优先使用 spu_name，如果没有则使用 targetName
              productTitle: item.spu_name || item.targetName || '未知商品', 
              productSubtitle: item.createTime, // 使用创建时间作为副标题
              // 处理图片：优先使用 imgList，其次尝试解析 imgs 字符串
              productImage: (item.imgList && item.imgList.length > 0) ? item.imgList[0] : (item.imgs ? item.imgs.split(',')[0] : 'https://img.yzcdn.cn/vant/cat.jpeg'), 
              rating: item.score, // 映射评分：star -> rating
              content: item.content,
              images: item.imgList || (item.imgs ? item.imgs.split(',') : []), // 映射图片列表
              createTime: item.createTime,
              // 保留原始数据以备不时之需
              originalData: item
            }
          })
          
          reviewedList.value = mappedList
          stats.value.reviewedCount = res.data.total || mappedList.length
        } else {
          // 接口调用成功但无数据
          reviewedList.value = []
          stats.value.reviewedCount = 0
        }
      } catch (error) {
        console.error('[我的评价页] 获取已评价列表失败:', error)
        uni.showToast({ title: '获取评价失败', icon: 'none' })
        reviewedList.value = []
        stats.value.reviewedCount = 0
      }
    }
  } catch (error) {
    console.error('[我的评价页] 加载数据失败:', error)
  }
}

// 双击星星自动评价：三项都设置为点击的星数，不填评论
const handleStarDoubleClick = async (item, rating) => {
  if (!item.orderId && !item.orderItemId) {
    uni.showToast({
      title: '订单信息缺失',
      icon: 'none'
    })
    return
  }

  try {
    uni.showLoading({ title: '提交中...' })

    const payload = {
      orderId: item.orderId || item.id,
      orderItemId: item.orderItemId || item.id,
      scoreDesc: rating,
      scoreLogi: rating,
      scoreServ: rating,
      content: '',
      images: []
    }

    await submitReview(payload)

    uni.showToast({
      title: '评分成功',
      icon: 'success'
    })

    // 保存到本地存储
    await saveRatedItem(item.orderId || item.id, item.orderItemId || item.id)

    // 立即从列表中移除
    const itemId = item.orderItemId || item.orderId || item.id
    const idx = pendingList.value.findIndex(x => 
      (x.orderItemId && x.orderItemId === item.orderItemId) ||
      (x.orderId && x.orderId === item.orderId) ||
      x.id === item.id
    )
    if (idx !== -1) {
      pendingList.value.splice(idx, 1)
      // 更新待评价数量统计
      stats.value.pendingCount = pendingList.value.length
      console.log('[我的评价页] ✅ 双击评分：立即从列表移除')
    }

    // 组装已评价数据并保存
    const ratedItem = {
      ...item,
      id: `review_${Date.now()}`,
      orderId: item.orderId || item.id,
      orderItemId: item.orderItemId || item.id,
      rating: rating,
      content: '',
      images: [],
      createTime: new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
    }
    await saveReviewedItem(ratedItem)
    
    // 添加到已评价列表（不触发事件，因为是在当前页面操作）
    reviewedList.value.unshift(ratedItem)
    stats.value.reviewedCount = reviewedList.value.length
  } catch (error) {
    console.error('双击评分失败:', error)
    uni.showToast({
      title: '评分失败，请重试',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}

// 一键评分：直接提交全5星评价（不填文字）
const handleQuickRate = async (item) => {
  if (!item.orderId && !item.orderItemId) {
    uni.showToast({
      title: '订单信息缺失',
      icon: 'none'
    })
    return
  }

  uni.showModal({
    title: '提示',
    content: '一键评分将自动为三项评分打满5星，是否继续？',
    confirmColor: '#ff6b35',
    success: async (res) => {
      if (res.confirm) {
        try {
          uni.showLoading({ title: '提交中...' })

          const payload = {
            orderId: item.orderId || item.id,
            orderItemId: item.orderItemId || item.id,
            scoreDesc: 5,
            scoreLogi: 5,
            scoreServ: 5,
            content: '',
            images: []
          }

          await submitReview(payload)

          uni.showToast({
            title: '评分成功',
            icon: 'success'
          })

          // 保存到本地存储
          await saveRatedItem(item.orderId || item.id, item.orderItemId || item.id)

          // 立即从列表中移除
          const itemId = item.orderItemId || item.orderId || item.id
          const idx = pendingList.value.findIndex(x => 
            (x.orderItemId && x.orderItemId === item.orderItemId) ||
            (x.orderId && x.orderId === item.orderId) ||
            x.id === item.id
          )
          if (idx !== -1) {
            pendingList.value.splice(idx, 1)
            // 更新待评价数量统计
            stats.value.pendingCount = pendingList.value.length
            console.log('[我的评价页] ✅ 一键评分：立即从列表移除')
          }

          // 组装已评价数据并保存
          const ratedItem = {
            ...item,
            id: `review_${Date.now()}`,
            orderId: item.orderId || item.id,
            orderItemId: item.orderItemId || item.id,
            rating: 5,
            content: '',
            images: [],
            createTime: new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
          }
          await saveReviewedItem(ratedItem)
          
          // 添加到已评价列表（不触发事件，因为是在当前页面操作）
          reviewedList.value.unshift(ratedItem)
          stats.value.reviewedCount = reviewedList.value.length
        } catch (error) {
          console.error('一键评分失败:', error)
          uni.showToast({
            title: '评分失败，请重试',
            icon: 'none'
          })
        } finally {
          uni.hideLoading()
        }
      }
    }
  })
}

// 去评价：跳转到评价填写页
const handleGoReview = (item) => {
  // 开发态：打印跳转参数，确认与点击条目一致
  console.log('[我的评价页] 去评价 - orderId:', item.orderId, 'orderItemId:', item.orderItemId, 'title:', item.productTitle)
  
  // 构建跳转 URL，携带必要参数
  const params = {
    orderId: item.orderId || item.id,
    orderItemId: item.orderItemId || item.id,
    goodsId: item.goodsId || item.productId || '',
    title: item.productTitle || '',
    specText: item.specText || item.productSubtitle || '',
    cover: item.cover || item.productImage || ''
  }
  
  const url = '/pages-sub/trade/order/rate-form/index' +
    `?orderId=${params.orderId}` +
    `&orderItemId=${params.orderItemId}` +
    `&goodsId=${encodeURIComponent(params.goodsId)}` +
    `&title=${encodeURIComponent(params.title)}` +
    `&specText=${encodeURIComponent(params.specText)}` +
    `&cover=${encodeURIComponent(params.cover)}`
  
  uni.navigateTo({ url })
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

// 预览评价图片
const handlePreviewReviewImage = (images, currentIndex) => {
  uni.previewImage({
    urls: images,
    current: currentIndex
  })
}

const deleteReviewItem = async (item) => {
  try {
    uni.showLoading({ title: '删除中' })
    await deleteReview(item.id)
    
    // 从列表中移除
    reviewedList.value = reviewedList.value.filter(r => r.id !== item.id)
    stats.value.reviewedCount = reviewedList.value.length
    
    // 从本地存储中移除
    const reviewedListFromStorage = await getReviewedListFromStorage()
    const itemId = item.orderItemId || item.orderId || item.id
    const filteredList = reviewedListFromStorage.filter(r => {
      const rId = r.orderItemId || r.orderId || r.id
      return rId !== itemId
    })
    await setWithTTL(STORAGE_KEY_REVIEWED_LIST, filteredList, 365 * 24 * 60 * 60 * 1000)
    
    // 从已评价ID列表中移除（这样待评价列表会重新显示）
    const ratedItems = await getRatedItems()
    const filteredRatedItems = ratedItems.filter(id => id !== itemId)
    await setWithTTL(STORAGE_KEY_RATED_ITEMS, filteredRatedItems, 365 * 24 * 60 * 60 * 1000)
    
    uni.showToast({ title: '删除成功', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: '删除失败', icon: 'none' })
    console.error(error)
  } finally {
    uni.hideLoading()
  }
}

// 处理评价提交事件：从待评价移到已评价
const handleRateSubmitted = async (payload) => {
  const { orderId, orderItemId } = payload
  
  console.log('[我的评价页] 收到评价提交事件:', { orderId, orderItemId, pendingListLength: pendingList.value.length })
  console.log('[我的评价页] 当前待评价列表:', pendingList.value.map(x => ({ id: x.id, orderId: x.orderId, orderItemId: x.orderItemId })))
  
  // 保存到本地存储（标记为已评价）
  await saveRatedItem(orderId, orderItemId)
  
  // 从待评价列表中移除（优先匹配 orderItemId，其次匹配 orderId）
  let idx = -1
  if (orderItemId) {
    // 优先匹配 orderItemId
    idx = pendingList.value.findIndex(x => x.orderItemId === orderItemId)
    console.log('[我的评价页] 通过 orderItemId 查找:', orderItemId, '结果:', idx)
  }
  if (idx === -1 && orderId) {
    // 如果 orderItemId 匹配不到，再匹配 orderId
    idx = pendingList.value.findIndex(x => x.orderId === orderId)
    console.log('[我的评价页] 通过 orderId 查找:', orderId, '结果:', idx)
  }
  
  let moved = null
  if (idx !== -1) {
    // 使用 splice 移除，这会触发 Vue 的响应式更新
    moved = pendingList.value.splice(idx, 1)[0]
    // 更新待评价数量统计
    stats.value.pendingCount = pendingList.value.length
    console.log('[我的评价页] ✅ 从待评价移除成功:', moved.productTitle || moved.id)
    console.log('[我的评价页] 移除后待评价数量:', pendingList.value.length)
  } else {
    console.warn('[我的评价页] ❌ 未找到匹配的待评价项:', { orderId, orderItemId })
    console.warn('[我的评价页] 当前待评价列表:', pendingList.value)
  }
  
  // 组装已评价 item
  const ratedItem = {
    ...(moved || {}),
    id: `review_${Date.now()}`,
    orderId: payload.orderId,
    orderItemId: payload.orderItemId,
    productId: moved?.productId || payload.goodsId || '',
    productImage: payload.cover || moved?.productImage || moved?.cover || '',
    productTitle: payload.title || moved?.productTitle || '',
    productSubtitle: payload.specText || moved?.specText || moved?.productSubtitle || '',
    rating: Math.round((payload.scoreDesc + payload.scoreLogi + payload.scoreServ) / 3), // 平均分
    content: payload.content || '',
    images: payload.images || [], // 保存评价图片
    createTime: new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
  }
  
  // 保存到本地存储
  await saveReviewedItem(ratedItem)
  
  // 添加到已评价列表顶部
  reviewedList.value.unshift(ratedItem)
  stats.value.reviewedCount = reviewedList.value.length
  
  console.log('[我的评价页] ✅ 已添加到已评价列表，当前待评价数量:', pendingList.value.length, '已评价数量:', reviewedList.value.length)
  
  // 如果当前在待评价 Tab，自动切换到已评价 Tab
  if (activeTab.value === 0) {
    activeTab.value = 1
    console.log('[我的评价页] ✅ 已切换到已评价 Tab')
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
  padding: var(--sp-md, 20px);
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
  
  .reviewed-images {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-sm, 8px);
    margin-top: var(--sp-xs, 4px);
  }
  
  .reviewed-image-item {
    width: 180rpx;
    height: 180rpx;
    border-radius: var(--radius-sm, 4px);
    overflow: hidden;
    background-color: var(--c-bg-secondary, #f7f8fa);
    cursor: pointer;
  }
  
  .reviewed-image-thumb {
    width: 100%;
    height: 100%;
  }
  
  .reviewed-product {
    display: flex;
    gap: var(--sp-md, 16px);
    padding: var(--sp-md, 16px);
    background-color: var(--c-bg-secondary, #f7f8fa);
    border-radius: var(--radius-md, 8px);
    
    .reviewed-image {
      width: 90rpx;
      height: 90rpx;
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