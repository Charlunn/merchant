<template>
  <view class="shop-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="" :showBack="false" :withSpacer="false" />
    
    <!-- 导航栏 + 搜索框 + 店铺信息（灰色背景区域） -->
    <view class="shop-header-section" :style="{ paddingTop: statusBarHeight + 'px' }">
      <!-- 导航栏 + 搜索框 -->
      <view class="shop-navbar">
        <view class="shop-navbar-inner">
          <view class="shop-navbar-back" @click="handleBack">
            <text class="shop-navbar-back-icon">‹</text>
          </view>
          <view class="shop-search-bar" @click="handleSearchClick">
            <image 
              class="search-icon" 
              src="/static/icons/product-list/icon-search.png" 
              mode="aspectFit"
            />
            <text class="search-text">{{ searchKeyword || '搜索商品' }}</text>
          </view>
        </view>
      </view>
      
      <!-- 店铺信息卡片 -->
      <view class="shop-info-card">
        <image 
          class="shop-avatar" 
          :src="shopInfo.avatar" 
          mode="aspectFill"
        />
        <view class="shop-info">
          <text class="shop-name">{{ shopInfo.name }}</text>
          <text class="shop-followers">{{ shopInfo.followers }}人收藏</text>
        </view>
        <button 
          class="shop-follow-btn" 
          :class="{ 'shop-follow-btn-active': isFollowed }"
          @click="handleFollowClick"
        >
          {{ isFollowed ? '已收藏' : '收藏' }}
        </button>
      </view>
    </view>
    
    <!-- 工具条 + 商品列表（白色容器，上面两个角是圆角） -->
    <view class="shop-content-wrapper" :style="{ marginTop: headerTotalHeight + 'rpx' }">
      <!-- 工具条 -->
      <ProductListToolbar
        v-model:view-mode="viewMode"
        v-model="activeToolbarKey"
        :show-search="false"
        :show-filter="true"
        :tabs="toolbarTabs"
        :panels="toolbarPanels"
        :selected-values="selectedToolbarValues"
        :product-count="filteredProductCount"
        :filter-price-values="filterPriceValues"
        :filter-selected-values="filterSelectedValues"
        @filter-click="handleFilterClick"
        @search-click="handleSearchClick"
        @select="handleToolbarSelect"
        @reset="handleToolbarReset"
        @confirm="handleToolbarConfirm"
        @filter-option-change="handleFilterOptionChange"
        @filter-price-change="handleFilterPriceChange"
      />
      
      <!-- 商品列表 -->
      <view 
        class="product-list" 
        :class="`product-list-${viewMode}`"
      >
        <view
          v-for="(product, index) in productList"
          :key="index"
          class="product-item"
          @click="handleProductClick(product)"
        >
          <view class="product-image-wrapper">
            <image 
              class="product-image" 
              :src="product.image" 
              mode="aspectFill"
            />
          </view>
          <view class="product-info">
            <text class="product-title">{{ product.title }}</text>
            <view class="product-tags">
              <text v-if="product.condition" class="product-tag">{{ product.condition }}</text>
              <text v-if="product.brand" class="product-tag">{{ product.brand }}</text>
            </view>
            <view class="product-price-row">
              <text class="product-price">¥{{ product.price }}/天</text>
              <text v-if="product.originalPrice" class="product-original-price">¥{{ product.originalPrice }}/天</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import ProductListToolbar from '@/components/business/ProductListToolbar.vue'
import { navigateTo, navigateBack } from '@/utils/router'
import { useShopStore } from '@/store/shop'
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'

const shopStore = useShopStore()
const shopId = ref('')
const viewMode = ref('grid') // 默认双列排列
const searchKeyword = ref('')
const activeToolbarKey = ref('')
const statusBarHeight = useStatusBarHeight()

// 计算固定头部区域的总高度（用于内容区域的 margin-top）
// 状态栏高度(px转rpx，1px≈2rpx) + 导航栏(88rpx) + padding-bottom(24rpx) + 店铺信息卡片(120rpx) + padding-bottom(32rpx)
const headerTotalHeight = computed(() => {
  const statusBarHeightRpx = (statusBarHeight.value || 0) * 2 // px转rpx
  return statusBarHeightRpx + 88 + 24 + 120 + 32
})

// 使用 shop store 的收藏状态（响应式）
const isFollowed = computed(() => shopStore.isShopFavorited(shopId.value))

// 工具栏配置
const toolbarTabs = ref([
  { key: 'price', label: '综合' }, // 默认显示"综合"，会根据选中值动态变化
  { key: 'condition', label: '成新度' },
  { key: 'rental', label: '租期' }
])

// 工具栏面板配置
const toolbarPanels = ref({
  price: {
    type: 'pill-grid',
    multiple: false,
    options: [
      { key: 'default', label: '综合排序', group: '综合' },
      { key: 'price_asc', label: '价格升序', group: '价格' },
      { key: 'price_desc', label: '价格降序', group: '价格' },
      { key: 'sales_asc', label: '销量升序', group: '销售' },
      { key: 'sales_desc', label: '销量降序', group: '销售' }
    ]
  },
  condition: {
    type: 'pill-grid-with-actions',
    multiple: false,
    options: [
      { key: 'brand_new', label: '全新' },
      { key: 'like_new', label: '准新' },
      { key: '99_new', label: '99新' },
      { key: '95_new', label: '95新' },
      { key: '90_new', label: '90新' },
      { key: '80_new', label: '80新' }
    ]
  },
  rental: {
    type: 'pill-grid-with-actions',
    multiple: false,
    options: [
      { key: '3_days', label: '3天内' },
      { key: '7_days', label: '7天' },
      { key: '30_days', label: '30天' },
      { key: '90_days', label: '90天' },
      { key: '180_days', label: '180天' },
      { key: '360_days', label: '360天' }
    ]
  },
  filter: {
    type: 'filter-panel',
    // 筛选面板配置
    config: {
      models: [
        { key: 'iphone12', label: 'iPhone12' },
        { key: 'iphone13', label: 'iPhone13' },
        { key: 'iphone14', label: 'iPhone14' },
        { key: 'iphone15', label: 'iPhone15' },
        { key: 'iphone16', label: 'iPhone16' },
        { key: 'iphone17', label: 'iPhone17' }
      ],
      conditions: [
        { key: 'brand_new', label: '全新' },
        { key: 'like_new', label: '准新' },
        { key: '99_new', label: '99新' },
        { key: '95_new', label: '95新' },
        { key: '90_new', label: '90新' },
        { key: '80_new', label: '80新' }
      ],
      rentals: [
        { key: '3_days', label: '3天内' },
        { key: '7_days', label: '7天' },
        { key: '30_days', label: '30天' },
        { key: '90_days', label: '90天' },
        { key: '180_days', label: '180天' },
        { key: '360_days', label: '360天' }
      ]
    }
  }
})

// 默认选中值
const selectedToolbarValues = ref({
  price: 'default',
  condition: '',
  rental: ''
})

// 筛选面板的价格输入值
const filterPriceValues = ref({
  dailyRentMin: '', // 日租金最低价
  dailyRentMax: '', // 日租金最高价
  depositMin: '', // 押金最低价
  depositMax: '' // 押金最高价
})

// 筛选面板的选中值（支持多选，使用数组）
const filterSelectedValues = ref({
  model: [], // 型号（数组，支持多选）
  condition: [], // 成新度（数组，支持多选）
  rental: [] // 租期（数组，支持多选）
})

// 过滤后的商品数量（根据当前筛选条件）
const filteredProductCount = computed(() => {
  const condition = selectedToolbarValues.value.condition
  const rental = selectedToolbarValues.value.rental
  
  // 如果没有筛选条件，返回全部商品数量
  if (!condition && !rental) {
    return productList.value.length
  }
  
  // TODO: 根据实际筛选逻辑计算数量
  // 这里先返回一个模拟值
  return 44
})

onMounted(async () => {
  // 导航栏已由 OverlayNavBar 组件处理
  // 加载店铺收藏状态
  await shopStore.loadFavoriteShops()
})

// 店铺信息（mock）
const shopInfo = ref({
  id: '',
  name: 'Apple产品影音数码专营店',
  avatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
  followers: '9447.1万'
})

// 商品列表（mock 10条）
const productList = ref([
  {
    id: 1,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 2,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 3,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 4,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 5,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 6,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 7,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 8,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 9,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 10,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  }
])

onLoad((options) => {
  shopId.value = options.shopId || '1'
  // TODO: 根据 shopId 加载店铺信息和商品列表
})

const handleBack = () => {
  navigateBack()
}

const handleSearchClick = () => {
  // TODO: 跳转到搜索页面
  uni.showToast({
    title: 'TODO: 搜索功能',
    icon: 'none'
  })
}

const handleFollowClick = async () => {
  const newState = await shopStore.toggleFavorite(shopId.value)
  uni.showToast({
    title: newState ? '已收藏' : '已取消收藏',
    icon: 'none'
  })
}

const handleFilterClick = () => {
  // 筛选按钮的点击由 ProductListToolbar 组件内部处理
  // 这里可以添加额外的逻辑，比如统计筛选条件等
}

const handleProductClick = (product) => {
  navigateTo('/pages-sub/trade/product/detail', { id: product.id })
}

// 工具栏选择回调
const handleToolbarSelect = (data) => {
  const { key, value, label, group, immediate } = data
  
  // Step 3: 立即更新选中值（不延迟，因为面板关闭流程已修复）
  selectedToolbarValues.value[key] = value
  
  // Step 3: 如果是立即更新（immediate: true），只更新 UI 状态，不排序
  // 如果是延迟更新（immediate: false），才执行真正的排序
  if (immediate) {
    // 只更新选中值，不排序
    return
  }
  
  // Step 3: 父组件不得修改 activeToolbarKey，只更新 selectedToolbarValues 和排序
  
  // TODO: 根据选择的值排序商品列表
  // console.log('工具栏选择（排序）:', key, value, label, 'group:', group)
  
  // 示例：根据 key 排序商品列表（延迟执行，避免闪烁）
  if (key === 'price') {
    if (value === 'price_asc' || value === '价格升序') {
      productList.value.sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
    } else if (value === 'price_desc' || value === '价格降序') {
      productList.value.sort((a, b) => parseFloat(b.price) - parseFloat(a.price))
    } else if (value === 'sales_asc' || value === '销量升序') {
      // TODO: 按销量升序排序
      // console.log('按销量升序排序')
    } else if (value === 'sales_desc' || value === '销量降序') {
      // TODO: 按销量降序排序
      // console.log('按销量降序排序')
    } else if (value === 'default' || value === '综合排序') {
      // TODO: 恢复默认排序
      // console.log('恢复默认排序')
    }
  } else if (key === 'condition') {
    // TODO: 根据成新度筛选商品列表
    // console.log('按成新度筛选:', value, label)
  } else if (key === 'rental') {
    // TODO: 根据租期筛选商品列表
    // console.log('按租期筛选:', value, label)
  }
}

// 工具栏重置回调
const handleToolbarReset = (data) => {
  const { key, resetAll } = data
  
  if (key === 'filter' && resetAll) {
    // 重置所有筛选值（清空数组）
    filterSelectedValues.value = {
      model: [],
      condition: [],
      rental: []
    }
    filterPriceValues.value = {
      dailyRentMin: '',
      dailyRentMax: '',
      depositMin: '',
      depositMax: ''
    }
    // console.log('重置所有筛选条件')
  } else {
    selectedToolbarValues.value[key] = ''
    // console.log('重置筛选:', key)
  }
}

// 工具栏确定回调
const handleToolbarConfirm = (data) => {
  const { key, value, values } = data
  
  if (key === 'filter') {
    // 筛选面板确定
    // console.log('确定筛选:', values)
    // TODO: 根据筛选条件更新商品列表
  } else {
    // 其他面板确定
    // console.log('确定筛选:', key, value)
  }
}

// 筛选选项变化（支持多选，切换选中状态）
const handleFilterOptionChange = (data) => {
  const { type, value } = data
  const currentValues = filterSelectedValues.value[type] || []
  
  // 如果已选中，则移除；如果未选中，则添加
  const index = currentValues.indexOf(value)
  if (index > -1) {
    // 已选中，移除
    filterSelectedValues.value[type] = currentValues.filter(v => v !== value)
  } else {
    // 未选中，添加
    filterSelectedValues.value[type] = [...currentValues, value]
  }
}

// 筛选价格变化
const handleFilterPriceChange = (data) => {
  const { field, value } = data
  filterPriceValues.value[field] = value
}
</script>

<style lang="scss" scoped>
.shop-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

.shop-header-section {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background-color: #f5f5f5;
  width: 100%;
  z-index: 1001; // 确保在 OverlayNavBar (z-index: 1000) 之上
  pointer-events: auto; // 确保可以点击
}

.shop-navbar {
  width: 100%;
  padding: 0 32rpx;
  padding-bottom: 24rpx;
}

.shop-navbar-inner {
  display: flex;
  align-items: center;
  height: 88rpx;
  gap: 16rpx;
}

.shop-navbar-back {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  position: relative;
  z-index: 1002; // 确保返回键在最上层
  pointer-events: auto; // 确保可以点击
}

.shop-navbar-back-icon {
  font-size: 48rpx;
  color: #333333;
  font-weight: 300;
  line-height: 1;
}

.shop-search-bar {
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 400rpx;
  padding: 0 24rpx;
  height: 64rpx;
  background-color: #ffffff;
  border-radius: 8rpx;
  gap: 16rpx;
  cursor: pointer;
  min-width: 0;
  box-sizing: border-box;
}

.search-icon {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}

.search-text {
  font-size: 28rpx;
  color: #999999;
  flex: 1;
}

.shop-info-card {
  display: flex;
  align-items: center;
  padding: 0 32rpx 32rpx;
  gap: 24rpx;
}

.shop-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: #f5f5f5;
}

.shop-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  flex: 1;
  min-width: 0;
}

.shop-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shop-followers {
  font-size: 24rpx;
  color: #999999;
}

.shop-follow-btn {
  // 统一按钮样式：与商品详情页店铺卡片按钮保持一致
  min-width: 176rpx; // 88px = 176rpx，确保"已收藏"和"收藏"按钮宽度一致
  padding: 16rpx 40rpx; // 8px 20px = 16rpx 40rpx
  background-color: #ff6b35;
  border-radius: 40rpx; // 20px = 40rpx
  color: #ffffff;
  font-size: 28rpx; // 14px = 28rpx
  border: none !important;
  box-shadow: none !important;
  flex-shrink: 0;
  line-height: 1;
  text-align: center;
  box-sizing: border-box;
  cursor: pointer;
  
  // 修复：移除微信小程序原生 button 的默认 ::after 伪元素边框（这是"上下那根线"的根因）
  &::after {
    border: none !important;
    box-shadow: none !important;
  }
  
  &-active {
    background-color: #f0f0f0;
    color: #969799;
    border: none !important;
    box-shadow: none !important;
    
    // 修复：已收藏态也要移除 ::after 伪元素边框
    &::after {
      border: none !important;
      box-shadow: none !important;
    }
  }
}

.shop-content-wrapper {
  background-color: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  padding: 0;
  width: 100%;
  box-sizing: border-box;
  overflow: visible; // 改为 visible，允许工具栏面板溢出显示
  position: relative; // 建立定位上下文
  z-index: 1; // 确保容器在正确的层级
  
  // H5 宽屏适配
  @media (min-width: 768px) {
    max-width: 750rpx;
    margin-left: auto;
    margin-right: auto;
  }
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  width: 100%;
  padding: 24rpx 32rpx;
  padding-top: 0;
  box-sizing: border-box;
  
  &-grid {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 16rpx;
  }
}

.product-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  cursor: pointer;
  
  .product-list-list & {
    display: flex;
    flex-direction: row;
    padding: 24rpx;
    gap: 24rpx;
  }
  
  .product-list-grid & {
    width: calc((100% - 16rpx) / 2);
    display: flex;
    flex-direction: column;
  }
}

.product-image-wrapper {
  position: relative;
  flex-shrink: 0;
  
  .product-list-list & {
    width: 240rpx;
    height: 240rpx;
  }
  
  .product-list-grid & {
    width: 100%;
    height: 320rpx;
  }
}

.product-image {
  width: 100%;
  height: 100%;
  background-color: #f5f5f5;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  flex: 1;
  min-width: 0;
  
  .product-list-list & {
    padding: 0;
    justify-content: space-between;
  }
  
  .product-list-grid & {
    padding: 16rpx;
    justify-content: flex-start;
  }
}

.product-title {
  font-size: 28rpx;
  color: #333333;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-all;
  
  .product-list-list & {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
  
  .product-list-grid & {
    display: block;
    white-space: nowrap;
  }
}

.product-tags {
  display: flex;
  gap: 12rpx;
  flex-wrap: wrap;
}

.product-tag {
  font-size: 28rpx;
  font-weight: 500;
  color: #ff6b35;
  border: none;
  border-radius: 999px;
  padding: 12rpx 24rpx;
  background-color: #ffe9d6;
  line-height: 1.2;
}

.product-price-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.product-price {
  font-size: 32rpx;
  font-weight: 600;
  color: #ee0a24;
}

.product-original-price {
  font-size: 24rpx;
  color: #999999;
  text-decoration: line-through;
}

.product-store {
  font-size: 24rpx;
  color: #999999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
