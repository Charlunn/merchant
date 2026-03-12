<template>
  <view class="product-list-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar :title="pageTitle" :withSpacer="true" />
    
    <!-- 搜索栏 -->
    <view class="product-list-search-bar">
      <view class="product-list-search-container">
        <view class="product-list-search-input-wrapper">
          <image
            src="/static/icons/search.png"
            class="product-list-search-icon"
            mode="aspectFit"
          />
          <input
            class="product-list-search-input"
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
    <view class="product-list-content-wrapper">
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
        @reset="handleToolbarResetWrapper"
        @confirm="handleToolbarConfirmWrapper"
        @filter-option-change="handleFilterOptionChangeWrapper"
        @filter-price-change="handleFilterPriceChangeWrapper"
      />
      
      <!-- 商品列表 -->
      <view 
        class="product-list" 
        :class="`product-list-${viewMode}`"
      >
        <view
          v-for="(product, index) in productList"
          :key="product.id"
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
              <text class="product-price">{{ product.price }}</text>
              <text v-if="product.originalPrice" class="product-original-price">{{ product.originalPrice }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import { navigateTo } from '@/utils/router'
import ProductListToolbar from '@/components/business/ProductListToolbar.vue'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useListToolbarState } from '@/composables/useListToolbarState'
import { getBrandSearchCondition, brandSearch } from '@/services/brand'
import { getWithTTL, setWithTTL } from '@/utils/native/storage'
import { useCategoryStore } from '@/store/category'

// 分类 store（用于标题兜底）
const categoryStore = useCategoryStore()

// B0: 路由参数（兼容 cid/categoryId, name/categoryName）
const categoryId = ref('')
const categoryName = ref('')
const brandId = ref('')
const brandName = ref('')
const keyword = ref('')

// 使用工具栏状态管理
const {
  selectedToolbarValues,
  filterPriceValues,
  filterSelectedValues,
  handleToolbarReset,
  handleToolbarConfirm,
  handleFilterOptionChange,
  handleFilterPriceChange
} = useListToolbarState()

// 工具栏状态
const viewMode = ref('grid') // 默认双列排列
const activeToolbarKey = ref('')

// 工具栏配置
const toolbarTabs = ref([
  { key: 'price', label: '综合' },
  { key: 'condition', label: '成新度' },
  { key: 'rental', label: '租期' }
])

// 工具栏面板配置（动态加载，初始保留排序面板）
const toolbarPanels = ref({
  price: {
    type: 'pill-grid',
    multiple: false,
    options: [
      { key: 'default', label: '综合排序', group: '综合' },
      { key: 'price_asc', label: '价格升序', group: '价格' },
      { key: 'price_desc', label: '价格降序', group: '价格' },
      { key: 'create_time_desc', label: '最新', group: '最新' },
      { key: 'view_count_desc', label: '热门', group: '热门' }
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
      models: [], // 动态加载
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


// B1: 分页与加载状态
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const finished = ref(false)
const errorText = ref('')

// 商品列表
const productList = ref([])

// 过滤后的商品数量
const filteredProductCount = computed(() => {
  return total.value
})

// 页面标题：优先显示 categoryName，否则显示 brandName，都没有则显示"商品列表"
const pageTitle = computed(() => {
  if (categoryName.value) {
    return categoryName.value
  }
  if (brandName.value) {
    return brandName.value
  }
  return '商品列表'
})

/**
 * 安全解码（兼容双重编码的旧链接）
 * @param {string} str - 待解码字符串
 * @returns {string} 解码后的字符串
 */
function safeDecode(str) {
  if (!str) return ''
  try {
    let decoded = decodeURIComponent(str)
    // 如果解码后仍包含 %xx 片段，说明可能是双重编码，再解码一次
    if (decoded.includes('%')) {
      try {
        decoded = decodeURIComponent(decoded)
      } catch (e) {
        // 第二次解码失败，返回第一次解码结果
      }
    }
    return decoded
  } catch (e) {
    return str
  }
}

/**
 * 从 categoryTree 中根据 id 查找分类名称（深度遍历）
 * @param {string|number} id - 分类 ID
 * @returns {string|null} 分类名称
 */
function findCategoryNameInTree(id) {
  if (!id || !categoryStore.categoryTree || categoryStore.categoryTree.length === 0) {
    return null
  }
  
  const idStr = String(id)
  
  // 深度遍历查找
  function searchTree(nodes) {
    if (!Array.isArray(nodes)) return null
    for (const node of nodes) {
      if (String(node.id) === idStr && node.name) {
        return node.name
      }
      // 递归查找子节点
      if (Array.isArray(node.children) && node.children.length > 0) {
        const found = searchTree(node.children)
        if (found) return found
      }
    }
    return null
  }
  
  return searchTree(categoryStore.categoryTree)
}

// B0: 路由参数兼容（优先 cid/name，其次 categoryId/categoryName）
onLoad(async (options) => {
  // categoryId 优先取 cid，其次 categoryId
  if (options.cid) {
    categoryId.value = options.cid
  } else if (options.categoryId) {
    categoryId.value = options.categoryId
  }
  
  // categoryName 优先取 name，其次 categoryName
  let decodedName = ''
  if (options.name) {
    decodedName = safeDecode(options.name)
  } else if (options.categoryName) {
    decodedName = safeDecode(options.categoryName)
  }
  
  // 如果解码后仍为空，且 categoryId 存在，从 store 查找兜底
  if (!decodedName && categoryId.value) {
    const foundName = findCategoryNameInTree(categoryId.value)
    if (foundName) {
      decodedName = foundName
    }
  }
  
  categoryName.value = decodedName
  
  if (options.brandId) {
    brandId.value = options.brandId
  }
  if (options.brandName) {
    try {
      brandName.value = decodeURIComponent(options.brandName)
    } catch (e) {
      brandName.value = options.brandName
    }
  }
  if (options.keyword) {
    try {
      keyword.value = decodeURIComponent(options.keyword)
    } catch (e) {
      keyword.value = options.keyword
    }
  }
  
  // B2: 加载筛选条件
  await loadSearchCondition()
  
  // B4: 请求列表
  await fetchList({ reset: true })
})

// B2: 加载筛选条件（searchCondition）并缓存
async function loadSearchCondition() {
  if (!categoryId.value) {
    return
  }
  
  const cacheKey = `brand_search_condition_${categoryId.value}`
  const ttlMs = 2 * 60 * 60 * 1000 // 2小时
  
  try {
    // 先查缓存
    const cached = await getWithTTL(cacheKey)
    if (cached && Array.isArray(cached)) {
      console.log('[ProductList] 使用缓存的筛选条件', cached.length)
      transformSearchConditionToPanels(cached)
      return
    }
    
    // 请求接口
    const res = await getBrandSearchCondition(Number(categoryId.value))
    if (res && res.code === 200 && Array.isArray(res.data)) {
      // 写入缓存
      await setWithTTL(cacheKey, res.data, ttlMs)
      transformSearchConditionToPanels(res.data)
    } else {
      console.warn('[ProductList] 筛选条件接口返回异常', res)
    }
  } catch (error) {
    console.error('[ProductList] 加载筛选条件失败', error)
  }
}

// 将 CategoryAttributeVo[] 转换为工具栏 panels
function transformSearchConditionToPanels(attrList) {
  if (!Array.isArray(attrList) || attrList.length === 0) {
    return
  }
  
  // 按 attrId/attrName 分组
  const grouped = {}
  attrList.forEach(item => {
    const key = `${item.attrId}_${item.attrName}`
    if (!grouped[key]) {
      grouped[key] = {
        attrId: item.attrId,
        attrName: item.attrName,
        attrCode: item.attrCode,
        items: []
      }
    }
    grouped[key].items.push(item)
  })
  
  // 转换为筛选面板的 models 选项（使用第一个分组作为 models，或根据业务需求调整）
  const modelOptions = []
  Object.values(grouped).forEach((group, index) => {
    // 如果只有一个分组，直接作为 models
    // 如果有多个分组，可能需要根据 attrCode 判断
    if (index === 0 || group.attrCode === 'model') {
      group.items.forEach(item => {
        modelOptions.push({
          key: String(item.id), // 使用 id 作为 key
          label: item.value,
          id: item.id, // 保留 id 用于提交
          raw: item
        })
      })
    }
  })
  
  // 更新 filter 面板的 models
  if (toolbarPanels.value.filter && toolbarPanels.value.filter.config) {
    toolbarPanels.value.filter.config.models = modelOptions
  }
  
  console.log('[ProductList] 筛选条件已加载', modelOptions.length, '个选项')
}

// B3: 组装请求体 buildSearchBody
function buildSearchBody() {
  const body = {}
  // name: 商品名称关键词
  if (keyword.value && keyword.value.trim()) {
    body.name = keyword.value.trim()
  }
  
  // brandId: 品牌ID
  if (brandId.value) {
    body.brandId = Number(brandId.value)
  }
  
  // minPrice/maxPrice: 日租金（元转分）
  if (filterPriceValues.value.dailyRentMin) {
    const min = parseFloat(filterPriceValues.value.dailyRentMin)
    if (!isNaN(min) && min > 0) {
      body.minPrice = Math.round(min * 100) // 元转分
    }
  }
  if (filterPriceValues.value.dailyRentMax) {
    const max = parseFloat(filterPriceValues.value.dailyRentMax)
    if (!isNaN(max) && max > 0) {
      body.maxPrice = Math.round(max * 100) // 元转分
    }
  }
  
  // deposit: 押金（元转分）- 后端仅支持单值，使用最大值
  if (filterPriceValues.value.depositMax) {
    const deposit = parseFloat(filterPriceValues.value.depositMax)
    if (!isNaN(deposit) && deposit > 0) {
      body.deposit = Math.round(deposit * 100) // 元转分
    }
  } else if (filterPriceValues.value.depositMin) {
    const deposit = parseFloat(filterPriceValues.value.depositMin)
    if (!isNaN(deposit) && deposit > 0) {
      body.deposit = Math.round(deposit * 100) // 元转分
    }
  }
  
  // rentalDays: 租期天数（从 rental 选项映射）
  const rentalKey = filterSelectedValues.value.rental?.[0] || selectedToolbarValues.value.rental
  if (rentalKey) {
    const rentalMap = {
      '3_days': 3,
      '7_days': 7,
      '30_days': 30,
      '90_days': 90,
      '180_days': 180,
      '360_days': 360
    }
    if (rentalMap[rentalKey]) {
      body.rentalDays = rentalMap[rentalKey]
    }
  }
  
  // goodsTagId: 成新度标签ID（从 condition 选项映射）
  const conditionKey = filterSelectedValues.value.condition?.[0] || selectedToolbarValues.value.condition
  if (conditionKey) {
    // 建立从字符串 key 到数字 ID 的映射表
    const conditionMap = {
      'brand_new': 1,
      'like_new': 2,
      '99_new': 3,
      '95_new': 4,
      '90_new': 5,
      '80_new': 6
    }
    if (conditionMap[conditionKey]) {
      body.goodsTagId = conditionMap[conditionKey]
    }
  }
  
  // orderColumn/isAsc: 排序
  const sortKey = selectedToolbarValues.value.price || 'default'
  if (sortKey === 'price_asc') {
    body.orderColumn = 'daily_rent'
    body.isAsc = 'asc'
  } else if (sortKey === 'price_desc') {
    body.orderColumn = 'daily_rent'
    body.isAsc = 'desc'
  } else if (sortKey === 'create_time_desc') {
    body.orderColumn = 'create_time'
    body.isAsc = 'desc'
  } else if (sortKey === 'view_count_desc') {
    body.orderColumn = 'view_count'
    body.isAsc = 'desc'
  }
  // default 不传排序参数，使用后端默认排序
  
  // categoryAttributeIds: 分类属性ID数组（从筛选面板的 model 多选收集）
  if (filterSelectedValues.value.model && filterSelectedValues.value.model.length > 0) {
    body.categoryAttributeIds = filterSelectedValues.value.model
      .map(id => Number(id))
      .filter(id => !isNaN(id) && id > 0)
  }
  console.log('筛选条件构建:', {
  conditionKey: filterSelectedValues.value.condition?.[0] || selectedToolbarValues.value.condition,
  filterSelectedValues: filterSelectedValues.value,
  selectedToolbarValues: selectedToolbarValues.value
});
  return body
}

// B4: 请求列表 fetchList
async function fetchList({ reset = false } = {}) {
  if (loading.value) return
  if (finished.value && !reset) return
  
  if (reset) {
    pageNum.value = 1
    finished.value = false
    productList.value = []
    errorText.value = ''
  }
  
  loading.value = true
  
  try {
    const body = buildSearchBody()
    
    // DEV 环境打印请求参数
    if (import.meta.env.DEV) {
      console.log('[ProductList] fetchList', {
        pageNum: pageNum.value,
        pageSize: pageSize.value,
        body
      })
    }
    
    const res = await brandSearch(
      { pageNum: pageNum.value, pageSize: pageSize.value },
      body
    )
    
    if (res && res.code === 200 && res.data) {
      const rows = res.data.rows || []
      const totalCount = res.data.total || 0
      
      // 映射商品数据（GoodsSpuVo -> 页面格式）
      const mappedRows = rows.map(item => ({
        id: item.id,
        title: item.name || '商品名称',
        image: item.mainImage || 'https://img.yzcdn.cn/vant/ipad.jpeg',
        price: item.dailyRent ? `¥${item.dailyRent}/天` : '暂无报价',
        originalPrice: item.originalPrice ? `¥${item.originalPrice}/天` : '',
        condition: item.goodsTagVoList?.[0]?.tagName || '',
        brand: item.brandName || ''
      }))
      
      if (reset) {
        productList.value = mappedRows
      } else {
        productList.value.push(...mappedRows)
      }
      
      total.value = totalCount
      
      // finished 判定
      if (rows.length < pageSize.value || productList.value.length >= totalCount) {
        finished.value = true
      } else {
        pageNum.value++
      }
      
      // DEV 环境打印结果
      if (import.meta.env.DEV) {
        console.log('[ProductList] fetchList 成功', {
          rows: mappedRows.length,
          total: totalCount,
          finished: finished.value
        })
      }
    } else {
      throw new Error(res?.msg || '请求失败')
    }
  } catch (error) {
    console.error('[ProductList] fetchList 失败', error)
    errorText.value = error.message || '请求失败'
    uni.showToast({
      title: error.message || '请求失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

// B5: 下拉刷新
onPullDownRefresh(async () => {
  await fetchList({ reset: true })
  uni.stopPullDownRefresh()
})

// B5: 上拉触底
onReachBottom(() => {
  fetchList({ reset: false })
})

const handleSearchInput = (event) => {
  keyword.value = event.detail.value || ''
}

const handleSearchConfirm = () => {
  // 搜索关键词变化，重新请求列表
  fetchList({ reset: true })
}

// 工具栏事件处理
const handleFilterClick = () => {
  // 筛选按钮点击（由 ProductListToolbar 组件内部处理）
}

const handleSearchClick = () => {
  // 工具栏搜索点击（由 ProductListToolbar 组件内部处理）
}

// B6: 工具栏事件对接
const handleToolbarSelect = (data) => {
  const { key, value, immediate = false } = data || {}
  
  // 更新选中值
  if (key && selectedToolbarValues.value.hasOwnProperty(key)) {
    selectedToolbarValues.value[key] = value || ''
  }
  
  // immediate=false 时才请求（pill-grid 类型会立即关闭并触发）
  if (!immediate) {
    fetchList({ reset: true })
  }
}

// B6: 工具栏重置
const handleToolbarResetWrapper = (data) => {
  handleToolbarReset(data)
  // 重置后重新请求
  fetchList({ reset: true })
}

// B6: 工具栏确认
const handleToolbarConfirmWrapper = (data) => {
  const { key, value, values } = data || {}
  
  if (key === 'filter') {
    // 筛选面板确认：values 已包含 filterSelectedValues 和 filterPriceValues
    // useListToolbarState 的 handleToolbarConfirm 是空实现，这里需要手动更新
    // 但 filterSelectedValues/filterPriceValues 已经在组件内部通过 v-model 更新了
    // 所以直接请求即可
    fetchList({ reset: true })
  } else {
    // 其他面板确认（price/condition/rental）
    handleToolbarConfirm(data)
    fetchList({ reset: true })
  }
}

// B6: 筛选选项变化（只更新 state，不请求）
const handleFilterOptionChangeWrapper = (data) => {
  handleFilterOptionChange(data)
  // 不立即请求，等 confirm 触发
}

// B6: 筛选价格变化（只更新 state，不请求）
const handleFilterPriceChangeWrapper = (data) => {
  handleFilterPriceChange(data)
  // 不立即请求，等 confirm 触发
}


// 商品点击跳转
const handleProductClick = (product) => {
  navigateTo('/pages-sub/trade/product/detail', { id: product.id })
}
</script>

<style lang="scss" scoped>
.product-list-page {
  min-height: 100vh;
  // 渐变色配置（与品牌详情页一致）
  --gradient-height: 20%;
  background: linear-gradient(180deg, #fbece0 0%, #f9f9f9 var(--gradient-height));
}


.product-list-search-bar {
  padding: 16rpx 32rpx;
  padding-bottom: 24rpx; // 搜索栏和工具栏的间距
  background: transparent;
}

.product-list-search-container {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 2rpx 12rpx;
  display: flex;
  align-items: center;
}

.product-list-search-input-wrapper {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 12rpx;
}

.product-list-search-icon {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}

.product-list-search-input {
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

.product-list-content-wrapper {
  background-color: #ffffff;
  border-radius: 32rpx 32rpx 0 0; // 工具栏左右上方圆角
  overflow: visible; // 改为 visible，允许工具栏面板溢出显示
  margin: 0; // 贴边，无左右边距
  position: relative; // 建立定位上下文
  z-index: 1; // 确保容器在正确的层级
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
  color: #1F82EC;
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
