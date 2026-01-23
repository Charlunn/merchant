<template>
  <view class="brand-page">
    <!-- 自定义导航栏 -->
    <view class="brand-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="brand-navbar-inner">
        <view class="brand-navbar-back" @click="handleBack">
          <text class="brand-navbar-back-icon">‹</text>
        </view>
        <text class="brand-navbar-title">{{ brandName || '品牌' }}</text>
        <view class="brand-navbar-placeholder"></view>
      </view>
    </view>
    
    <!-- 搜索栏 -->
    <view class="brand-search-bar">
      <view class="brand-search-container">
        <view class="brand-search-input-wrapper">
          <image
            src="/static/icons/search.png"
            class="brand-search-icon"
            mode="aspectFit"
          />
          <input
            class="brand-search-input"
            type="text"
            placeholder="iphone17 por"
            :value="keyword"
            @confirm="handleSearchConfirm"
            @input="handleSearchInput"
          />
        </view>
      </view>
    </view>
    
    <!-- 工具栏和商品列表容器（一体，贴边，工具栏有圆角） -->
    <view class="brand-content-wrapper">
      <!-- 工具栏 -->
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
import { navigateBack, navigateTo } from '@/utils/router'
import ProductListToolbar from '@/components/business/ProductListToolbar.vue'

const statusBarHeight = ref(0)
const brandId = ref('')
const brandName = ref('')
const keyword = ref('')

// 工具栏状态
const viewMode = ref('grid') // 默认双列排列
const activeToolbarKey = ref('')

// 工具栏配置
const toolbarTabs = ref([
  { key: 'price', label: '综合' },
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
  dailyRentMin: '',
  dailyRentMax: '',
  depositMin: '',
  depositMax: ''
})

// 筛选面板的选中值（支持多选，使用数组）
const filterSelectedValues = ref({
  model: [],
  condition: [],
  rental: []
})

// 商品列表（根据 brandId 生成不同的 mock 数据）
const productList = ref([])
// 原始商品列表（用于排序和筛选）
const sourceProductList = ref([])

// 过滤后的商品数量
const filteredProductCount = computed(() => {
  return productList.value.length
})

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})

onLoad((options) => {
  // 读取路由参数
  if (options.brandId) {
    brandId.value = options.brandId
  }
  if (options.brandName) {
    try {
      // 尝试解码，支持多次编码的情况
      let decoded = options.brandName
      // 如果包含 %，说明是编码过的，需要解码
      if (decoded.includes('%')) {
        decoded = decodeURIComponent(decoded)
        // 如果解码后还包含 %，可能需要再次解码
        if (decoded.includes('%')) {
          decoded = decodeURIComponent(decoded)
        }
      }
      brandName.value = decoded
    } catch (e) {
      // 如果解码失败，可能是已经解码过的，直接使用
      brandName.value = options.brandName
    }
  }
  
  // 根据 brandId 生成不同的 mock 商品列表
  generateMockProductList()
})

// 根据 brandId 生成 mock 商品列表（确保不同品牌显示不同数据）
const generateMockProductList = () => {
  const brandIdNum = parseInt(brandId.value) || 1
  const brandDisplayName = brandName.value || '品牌'
  
  // 根据 brandId 生成不同的商品数据（至少标题里带品牌名，id 段不同）
  const mockList = Array.from({ length: 10 }, (_, index) => {
    const productId = brandIdNum * 1000 + index + 1 // 不同品牌使用不同的 id 段
    return {
      id: productId,
      title: `${brandDisplayName} 商品 ${index + 1} - 这是品牌ID ${brandId.value} 的商品`,
      image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      price: parseFloat((5.21 + index * 0.1).toFixed(2)), // 转为数字便于排序
      originalPrice: (9.22 + index * 0.2).toFixed(2),
      condition: ['全新', '准新', '99新', '95新', '90新'][index % 5],
      brand: brandDisplayName
    }
  })
  
  sourceProductList.value = mockList
  productList.value = [...mockList]
}

const handleBack = () => {
  navigateBack()
}

const handleSearchInput = (event) => {
  keyword.value = event.detail.value || ''
  
  // 如果关键词清空，恢复显示全部商品
  if (!keyword.value || keyword.value.trim() === '') {
    applySearchFilter('')
  }
}

const handleSearchConfirm = () => {
  console.log('搜索关键词:', keyword.value)
  // 执行搜索过滤
  applySearchFilter(keyword.value)
}

// 应用搜索过滤
const applySearchFilter = (searchKeyword) => {
  if (!searchKeyword || searchKeyword.trim() === '') {
    // 关键词为空，恢复显示全部商品（但保持当前排序）
    applySorting()
    return
  }
  
  // 基于 sourceProductList 进行过滤
  const filtered = sourceProductList.value.filter(product => {
    return product.title && product.title.includes(searchKeyword.trim())
  })
  
  // 对过滤后的结果应用排序
  const sortKey = selectedToolbarValues.value.price || 'default'
  let sortedList = [...filtered]
  
  if (sortKey === 'price_asc') {
    sortedList.sort((a, b) => a.price - b.price)
  } else if (sortKey === 'price_desc') {
    sortedList.sort((a, b) => b.price - a.price)
  }
  // default 和其他排序类型保持原顺序
  
  productList.value = sortedList
}

// 工具栏事件处理（先 console.log，保证不报错）
const handleFilterClick = () => {
  console.log('筛选按钮点击')
}

const handleSearchClick = () => {
  console.log('工具栏搜索点击')
}

const handleToolbarSelect = (data) => {
  console.log('工具栏选择:', data)
  
  const { key, value, immediate = false } = data || {}
  
  // 更新选中值
  if (key && selectedToolbarValues.value.hasOwnProperty(key)) {
    selectedToolbarValues.value[key] = value || ''
  }
  
  // immediate=false 才实际执行排序
  if (!immediate) {
    applySorting()
  }
}

// 应用排序（基于当前 productList 或 sourceProductList）
const applySorting = () => {
  const sortKey = selectedToolbarValues.value.price || 'default'
  
  // 如果有搜索关键词，基于已过滤的列表排序；否则基于源列表
  const baseList = keyword.value && keyword.value.trim() 
    ? productList.value.length > 0 
      ? [...productList.value] 
      : []
    : [...sourceProductList.value]
  
  if (baseList.length === 0) {
    productList.value = []
    return
  }
  
  // 复制列表
  let sortedList = [...baseList]
  
  // 根据排序键排序
  if (sortKey === 'price_asc') {
    sortedList.sort((a, b) => a.price - b.price)
  } else if (sortKey === 'price_desc') {
    sortedList.sort((a, b) => b.price - a.price)
  } else if (sortKey === 'default') {
    // 默认排序，如果有搜索关键词，保持过滤后的顺序；否则恢复源列表顺序
    if (!keyword.value || keyword.value.trim() === '') {
      sortedList = [...sourceProductList.value]
    }
  }
  // 其他排序类型（sales_asc, sales_desc）暂时不处理
  
  productList.value = sortedList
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
    console.log('重置所有筛选条件')
  } else {
    selectedToolbarValues.value[key] = ''
    console.log('重置筛选:', key)
  }
}

// 工具栏确定回调
const handleToolbarConfirm = (data) => {
  const { key, value, values } = data
  
  if (key === 'filter') {
    // 筛选面板确定
    console.log('确定筛选:', values)
    // TODO: 根据筛选条件更新商品列表
  } else {
    // 其他面板确定
    console.log('确定筛选:', key, value)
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

// 商品点击跳转
const handleProductClick = (product) => {
  navigateTo('/pages-sub/product/detail', { id: product.id })
}
</script>

<style lang="scss" scoped>
.brand-page {
  min-height: 100vh;
  // 渐变色配置（与品牌分类页一致）
  --gradient-height: 20%;
  background: linear-gradient(180deg, #fbece0 0%, #f9f9f9 var(--gradient-height));
}

.brand-navbar {
  background-color: transparent; // 透明背景，让渐变穿透
  width: 100%;
}

.brand-navbar-inner {
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 32rpx;
}

.brand-navbar-back {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}

.brand-navbar-back-icon {
  font-size: 48rpx;
  color: #333333;
  font-weight: 300;
  line-height: 1;
}

.brand-navbar-title {
  flex: 1;
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.brand-navbar-placeholder {
  width: 88rpx;
  flex-shrink: 0;
}

.brand-search-bar {
  padding: 16rpx 32rpx;
  padding-bottom: 24rpx; // 搜索栏和工具栏的间距
  background: transparent;
}

.brand-search-container {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 2rpx 12rpx;
  display: flex;
  align-items: center;
}

.brand-search-input-wrapper {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 12rpx;
}

.brand-search-icon {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}

.brand-search-input {
  flex: 1;
  height: 64rpx;
  padding: 0;
  background-color: transparent;
  border: none;
  outline: none;
  font-size: 28rpx;
  color: #333333;
  box-sizing: border-box;
  
  &::placeholder {
    color: #c8c9cc;
  }
}

.brand-content-wrapper {
  background-color: #ffffff;
  border-radius: 32rpx 32rpx 0 0; // 工具栏左右上方圆角
  overflow: hidden;
  margin: 0; // 贴边，无左右边距
}

.product-list {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0 32rpx; // 商品列表内部左右边距
  padding-top: 0; // 商品列表和工具栏一体，没有间距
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
    margin-bottom: 24rpx;
  }
  
  .product-list-grid & {
    width: calc((100% - 16rpx) / 2);
    display: flex;
    flex-direction: column;
    margin-bottom: 16rpx;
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
</style>
