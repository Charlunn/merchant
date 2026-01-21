/**
 * 商品列表工具条组件
 * 职责：提供搜索、筛选、视图切换功能的可复用工具条
 * 使用者：店铺详情页、商品列表页等
 */
<template>
  <view class="product-list-toolbar">
    <!-- 搜索框（可选） -->
    <view v-if="showSearch" class="toolbar-search" @click="handleSearchClick">
      <image 
        class="search-icon" 
        src="/static/icons/product-list/icon-search.png" 
        mode="aspectFit"
      />
      <text class="search-placeholder">{{ searchPlaceholder }}</text>
    </view>
    
    <!-- 工具条 -->
    <view class="toolbar-actions">
      <!-- 左侧：排序选项 -->
      <view class="toolbar-sort-options">
        <view 
          v-for="(option, index) in sortOptions" 
          :key="index"
          class="sort-option"
          :class="{ 'sort-option-active': activeSortIndex === index }"
          @click="handleSortClick(index, option)"
        >
          <text class="sort-option-text">{{ option.label }}</text>
          <text class="sort-option-arrow">▼</text>
        </view>
      </view>
      
      <!-- 筛选按钮 -->
      <view v-if="showFilter" class="toolbar-filter" @click="handleFilterClick">
        <text class="filter-text">筛选</text>
        <image 
          class="filter-icon" 
          src="/static/icons/product-list/icon-filter.png" 
          mode="aspectFit"
        />
      </view>
      
      <!-- 视图切换按钮 -->
      <view class="toolbar-view-toggle" @click="handleViewToggle">
        <image 
          v-if="viewMode === 'list'"
          class="view-icon" 
          src="/static/icons/product-list/icon-view-grid.png" 
          mode="aspectFit"
        />
        <image 
          v-else
          class="view-icon" 
          src="/static/icons/product-list/icon-view-list.png" 
          mode="aspectFit"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  // 视图模式：'list' | 'grid'
  viewMode: {
    type: String,
    default: 'list',
    validator: (value) => ['list', 'grid'].includes(value)
  },
  // 是否显示搜索框
  showSearch: {
    type: Boolean,
    default: true
  },
  // 搜索框占位符
  searchPlaceholder: {
    type: String,
    default: '搜索商品'
  },
  // 是否显示筛选按钮
  showFilter: {
    type: Boolean,
    default: true
  },
  // 排序选项
  sortOptions: {
    type: Array,
    default: () => [
      { label: '综合', value: 'default' },
      { label: '成新度', value: 'condition' },
      { label: '租期', value: 'rental' }
    ]
  }
})

const emit = defineEmits(['update:viewMode', 'filterClick', 'searchClick', 'sortChange'])

const activeSortIndex = ref(0)

const handleSearchClick = () => {
  emit('searchClick')
}

const handleFilterClick = () => {
  emit('filterClick')
}

const handleViewToggle = () => {
  const newMode = props.viewMode === 'list' ? 'grid' : 'list'
  emit('update:viewMode', newMode)
}

const handleSortClick = (index, option) => {
  activeSortIndex.value = index
  emit('sortChange', option)
}
</script>

<style lang="scss" scoped>
.product-list-toolbar {
  width: 100%;
}

.toolbar-search {
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  margin: 24rpx 32rpx;
  cursor: pointer;
  min-height: 88rpx;
}

.search-icon {
  width: 32rpx;
  height: 32rpx;
  margin-right: 16rpx;
  flex-shrink: 0;
}

.search-placeholder {
  font-size: 28rpx;
  color: #999999;
  flex: 1;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  padding: 0 32rpx;
  padding-bottom: 24rpx;
  gap: 24rpx;
}

.toolbar-sort-options {
  display: flex;
  align-items: center;
  gap: 0;
  flex: 1;
}

.sort-option {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 0;
  min-height: 88rpx;
  flex: 1;
  cursor: pointer;
  
  &-active {
    .sort-option-text {
      color: #ff6b35;
    }
    .sort-option-arrow {
      color: #ff6b35;
    }
  }
}

.sort-option-text {
  font-size: 28rpx;
  color: #333333;
}

.sort-option-arrow {
  font-size: 20rpx;
  color: #999999;
  transform: scale(0.8);
}

.toolbar-filter {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 16rpx 0;
  min-height: 88rpx;
  cursor: pointer;
  flex-shrink: 0;
}

.filter-text {
  font-size: 28rpx;
  color: #333333;
}

.filter-icon {
  width: 28rpx;
  height: 28rpx;
  flex-shrink: 0;
}

.toolbar-view-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88rpx;
  height: 88rpx;
  cursor: pointer;
  flex-shrink: 0;
}

.view-icon {
  width: 32rpx;
  height: 32rpx;
}
</style>
