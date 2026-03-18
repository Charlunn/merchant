<template>
  <view class="page">
    <OverlayNavBar title="店铺商品" :withSpacer="true" />

    <view class="search-container">
      <view class="search-bar">
        <image class="search-icon" src="/static/merchant/common/search-outline.png" mode="aspectFit" />
        <input
          class="search-input"
          type="text"
          :value="keyword"
          placeholder="搜索商品名称"
          placeholder-class="placeholder"
          @input="handleKeywordInput"
          @confirm="handleSearchConfirm"
        />
      </view>
    </view>

    <view class="tabs">
      <view class="tab-item" :class="{ active: currentTab === 0 }" @click="switchTab(0)">
        <text class="tab-text">全部商品</text>
        <view v-if="currentTab === 0" class="tab-line"></view>
      </view>
      <view class="tab-item" :class="{ active: currentTab === 1 }" @click="switchTab(1)">
        <text class="tab-text">租赁商品</text>
        <view v-if="currentTab === 1" class="tab-line"></view>
      </view>
      <view class="tab-item" :class="{ active: currentTab === 2 }" @click="switchTab(2)">
        <text class="tab-text">下架商品</text>
        <view v-if="currentTab === 2" class="tab-line"></view>
      </view>
    </view>

    <view class="product-list">
      <view
        v-for="item in productList"
        :key="item.id"
        class="product-item"
        @click="handleProductClick(item)"
      >
        <image class="product-image" :src="item.image" mode="aspectFill" />
        <view class="product-info">
          <text class="product-title">{{ item.title }}</text>

          <view class="product-stats">
            <text class="stat-text">成交量：{{ item.volume }}</text>
            <text class="stat-text">库存：{{ item.stock }}</text>
            <text class="stat-text">浏览量：{{ item.views }}</text>
          </view>

          <view class="product-price">
            <text class="price-symbol">¥</text>
            <text class="price-value">{{ item.price || '--' }}</text>
            <text class="price-unit">/天</text>
          </view>
        </view>

        <view class="status-badge" :class="item.statusClass">
          <text class="status-text">{{ item.statusText }}</text>
        </view>
      </view>

      <view v-if="!loading && !productList.length" class="empty-wrap">
        <text class="empty-text">{{ emptyText }}</text>
      </view>

      <view v-else class="load-more-wrap">
        <text class="load-more-text">{{ loadMoreText }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useAuthStore } from '@/store/auth'
import { getMerchantGoodsList, parseMerchantGoodsListResponse } from '@/services/merchantGoods'

const authStore = useAuthStore()
const currentTab = ref(0)
const keyword = ref('')
const productList = ref([])
const loading = ref(false)
const finished = ref(false)
const total = ref(0)
const errorMessage = ref('')
const pageNum = ref(1)
const pageSize = ref(10)
const hasLoaded = ref(false)
const redirectingToLogin = ref(false)

const tabStatusMap = [undefined, 1, 0]

const loadMoreText = computed(() => {
  if (loading.value) return '加载中...'
  if (!productList.value.length) return ''
  if (finished.value) return '没有更多了'
  return '上拉加载更多'
})

const emptyText = computed(() => errorMessage.value || '暂无商品')

function ensureLogin(showToast = true) {
  if (authStore.isLoggedIn) {
    redirectingToLogin.value = false
    return true
  }
  if (redirectingToLogin.value) return false

  redirectingToLogin.value = true
  if (showToast) {
    uni.showToast({
      title: '请先登录',
      icon: 'none'
    })
  }

  uni.redirectTo({
    url: `/pages-sub/user/auth/index?redirect=${encodeURIComponent('/pages-sub/ops/store-product/index')}`
  })
  return false
}

function buildListQuery() {
  return {
    pageNum: pageNum.value,
    pageSize: pageSize.value,
    status: tabStatusMap[currentTab.value],
    name: keyword.value.trim() || undefined,
    orderByColumn: 'create_time',
    isAsc: 'desc'
  }
}

function resetListState() {
  pageNum.value = 1
  total.value = 0
  finished.value = false
  errorMessage.value = ''
  productList.value = []
}

async function fetchProductList({ reset = false } = {}) {
  if (!authStore.isLoggedIn) return
  if (loading.value) return
  if (finished.value && !reset) return

  if (reset) {
    resetListState()
  }

  loading.value = true
  try {
    const resp = await getMerchantGoodsList(buildListQuery())
    if (resp?.code && Number(resp.code) !== 200) {
      throw new Error(resp?.msg || '获取商品列表失败')
    }

    const parsed = parseMerchantGoodsListResponse(resp)
    const rows = Array.isArray(parsed.rows) ? parsed.rows : []
    const mappedRows = rows.map((item) => ({
      id: item.id,
      spuId: item.spuId,
      image: item.image,
      title: item.title,
      volume: item.volume,
      stock: item.stock,
      views: item.views,
      price: item.price,
      statusText: item.statusText,
      statusClass: item.statusClass
    }))

    if (reset) {
      productList.value = mappedRows
    } else {
      productList.value.push(...mappedRows)
    }

    const parsedTotal = Number(parsed.total)
    const hasTotal = Number.isFinite(parsedTotal) && parsedTotal > 0
    total.value = hasTotal ? parsedTotal : productList.value.length

    const noMoreByCount = hasTotal ? productList.value.length >= total.value : false
    const noMoreByPage = rows.length < pageSize.value
    finished.value = noMoreByCount || noMoreByPage

    if (!finished.value) {
      pageNum.value += 1
    }
  } catch (error) {
    const message = error?.message || '获取商品列表失败'
    errorMessage.value = message
    if (reset) {
      productList.value = []
    }
    uni.showToast({
      title: message,
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

function switchTab(index) {
  if (currentTab.value === index) return
  currentTab.value = index
  fetchProductList({ reset: true })
}

function handleKeywordInput(event) {
  keyword.value = event?.detail?.value || ''
}

function handleSearchConfirm() {
  fetchProductList({ reset: true })
}

function handleProductClick(item) {
  const spuId = item?.spuId || item?.id
  if (!spuId) return
  const query = `id=${encodeURIComponent(spuId)}&source=merchant`
  uni.navigateTo({ url: `/pages-sub/trade/product/detail?${query}` })
}

onLoad(() => {
  if (!ensureLogin()) return
  hasLoaded.value = true
  fetchProductList({ reset: true })
})

onShow(() => {
  if (hasLoaded.value) return
  if (!ensureLogin(false)) return
  hasLoaded.value = true
  fetchProductList({ reset: true })
})

onPullDownRefresh(async () => {
  if (!ensureLogin(false)) {
    uni.stopPullDownRefresh()
    return
  }
  await fetchProductList({ reset: true })
  uni.stopPullDownRefresh()
})

onReachBottom(() => {
  if (!authStore.isLoggedIn) return
  fetchProductList()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f6f7;
  padding-bottom: 20rpx;
}

.search-container {
  padding: 16rpx 24rpx;
}

.search-bar {
  height: 72rpx;
  border-radius: 14rpx;
  background: #f2f2f2;
  display: flex;
  align-items: center;
  padding: 0 20rpx;
}

.search-icon {
  width: 30rpx;
  height: 30rpx;
  margin-right: 10rpx;
  opacity: 0.6;
}

.search-input {
  flex: 1;
  font-size: 26rpx;
  color: #303133;
}

.placeholder {
  color: #b8b8b8;
}

.tabs {
  background: #fff;
  height: 92rpx;
  display: flex;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.tab-text {
  font-size: 36rpx;
  color: #303133;
}

.tab-item.active .tab-text {
  color: #1F82EC;
}

.tab-line {
  position: absolute;
  bottom: 10rpx;
  width: 42rpx;
  height: 6rpx;
  border-radius: 6rpx;
  background: #1F82EC;
}

.product-list {
  padding: 18rpx 20rpx;
}

.product-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  background: #f8f8f8;
  border-radius: 20rpx;
  padding: 18rpx;
  margin-bottom: 16rpx;
}

.product-image {
  width: 150rpx;
  height: 150rpx;
  border-radius: 14rpx;
  background: #ececec;
  flex-shrink: 0;
}

.product-info {
  flex: 1;
  margin-left: 16rpx;
  padding-right: 108rpx;
}

.product-title {
  font-size: 30rpx;
  color: #333;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.product-stats {
  display: flex;
  gap: 20rpx;
  margin-top: 10rpx;
}

.stat-text {
  font-size: 26rpx;
  color: #999;
}

.product-price {
  display: flex;
  align-items: baseline;
  margin-top: 8rpx;
}

.price-symbol,
.price-value,
.price-unit {
  color: #1F82EC;
}

.price-symbol,
.price-unit {
  font-size: 28rpx;
}

.price-value {
  font-size: 42rpx;
  font-weight: 600;
  margin: 0 2rpx;
}

.status-badge {
  position: absolute;
  top: 0;
  right: 0;
  height: 62rpx;
  min-width: 120rpx;
  padding: 0 20rpx;
  border-bottom-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-text {
  font-size: 28rpx;
  color: #fff;
}

.out-of-stock {
  background: #fb4b41;
}

.in-stock {
  background: #1F82EC;
}

.off-shelf {
  background: #a6a6a6;
}

.empty-wrap,
.load-more-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 96rpx;
}

.empty-text,
.load-more-text {
  font-size: 24rpx;
  color: #999;
}
</style>
