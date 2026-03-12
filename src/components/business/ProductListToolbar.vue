/**
 * 商品列表工具条组件
 * 职责：提供搜索、筛选、视图切换功能的可复用工具条 + 下拉面板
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
          v-for="(tab, index) in displayTabs" 
          :key="tab.key || index"
          class="sort-option"
          :class="{ 'sort-option-active': activeKey === tab.key }"
          @click="handleTabClick(tab)"
        >
          <text class="sort-option-text">{{ getTabDisplayLabel(tab) }}</text>
          <text 
            class="sort-option-arrow"
            :class="{ 'sort-option-arrow-up': activeKey === tab.key }"
          >▼</text>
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
    
    <!-- Step 2: 下拉面板（双状态：v-if 控制 DOM，class 控制动画） -->
    <view 
      v-if="panelVisible && currentPanel && currentPanel.type"
      class="toolbar-panel"
      :class="{ 'toolbar-panel-open': panelOpen }"
      @tap.stop
    >
      <!-- Pill Grid 类型面板 -->
      <view v-if="currentPanel && currentPanel.type === 'pill-grid'" class="panel-pill-grid">
        <view 
          v-for="(option, index) in (currentPanel.options || [])"
          :key="option.key || option.value || index"
          class="pill-item"
          :class="{ 'pill-item-active': isOptionSelected(option) }"
          @tap.stop="handleOptionClick(option)"
        >
          <text class="pill-text">{{ option.label }}</text>
        </view>
      </view>
      
      <!-- Pill Grid With Actions 类型面板（带底部按钮） -->
      <view v-if="currentPanel && currentPanel.type === 'pill-grid-with-actions'" class="panel-pill-grid-with-actions">
        <view class="panel-pill-grid-content">
          <view 
            v-for="(option, index) in (currentPanel.options || [])"
            :key="option.key || option.value || index"
            class="pill-item"
            :class="{ 'pill-item-active': isOptionSelected(option) }"
            @tap.stop="handleOptionClick(option)"
          >
            <text class="pill-text">{{ option.label }}</text>
          </view>
        </view>
        <view class="panel-actions">
          <view class="panel-action-btn panel-action-btn-reset" @tap.stop="handleReset">
            <text class="panel-action-text">重置</text>
          </view>
          <view class="panel-action-btn panel-action-btn-confirm" @tap.stop="handleConfirm">
            <text class="panel-action-text">确定{{ getConfirmText() }}</text>
          </view>
        </view>
      </view>
      
      <!-- Filter Panel 类型面板（筛选面板） -->
      <view v-if="currentPanel && currentPanel.type === 'filter-panel'" class="panel-filter-panel panel-sheet">
        <view class="filter-panel-content">
          <!-- 型号选择 -->
          <view class="filter-section">
            <text class="filter-section-title">型号</text>
            <view class="filter-pill-grid">
              <view 
                v-for="(option, index) in (currentPanel.config?.models || [])"
                :key="option.key || index"
                class="filter-pill-item"
                :class="{ 'filter-pill-item-active': isFilterOptionSelected('model', option.key) }"
                @tap.stop="handleFilterOptionClick('model', option)"
              >
                <text class="filter-pill-text">{{ option.label }}</text>
              </view>
            </view>
          </view>
          
          <!-- 价格区间 -->
          <view class="filter-section">
            <text class="filter-section-title">价格区间</text>
            <!-- 日租金 -->
            <view class="filter-price-row">
              <text class="filter-price-label">日租金</text>
              <view class="filter-price-inputs">
                <input
                  class="filter-price-input"
                  type="digit"
                  placeholder="最低价"
                  placeholder-class="filter-price-placeholder"
                  :value="props.filterPriceValues?.dailyRentMin || ''"
                  @input="handlePriceInput('dailyRentMin', $event)"
                />
                <text class="filter-price-separator">-</text>
                <input
                  class="filter-price-input"
                  type="digit"
                  placeholder="最高价"
                  placeholder-class="filter-price-placeholder"
                  :value="props.filterPriceValues?.dailyRentMax || ''"
                  @input="handlePriceInput('dailyRentMax', $event)"
                />
              </view>
            </view>
            <!-- 押金 -->
            <view class="filter-price-row">
              <text class="filter-price-label">押金</text>
              <view class="filter-price-inputs">
                <input
                  class="filter-price-input"
                  type="digit"
                  placeholder="最低价"
                  placeholder-class="filter-price-placeholder"
                  :value="props.filterPriceValues?.depositMin || ''"
                  @input="handlePriceInput('depositMin', $event)"
                />
                <text class="filter-price-separator">-</text>
                <input
                  class="filter-price-input"
                  type="digit"
                  placeholder="最高价"
                  placeholder-class="filter-price-placeholder"
                  :value="props.filterPriceValues?.depositMax || ''"
                  @input="handlePriceInput('depositMax', $event)"
                />
              </view>
            </view>
          </view>
          
          <!-- 成新度选择 -->
          <view class="filter-section">
            <text class="filter-section-title">成新度</text>
            <view class="filter-pill-grid">
              <view 
                v-for="(option, index) in (currentPanel.config?.conditions || [])"
                :key="option.key || index"
                class="filter-pill-item"
                :class="{ 'filter-pill-item-active': isFilterOptionSelected('condition', option.key) }"
                @tap.stop="handleFilterOptionClick('condition', option)"
              >
                <text class="filter-pill-text">{{ option.label }}</text>
              </view>
            </view>
          </view>
          
          <!-- 租期选择 -->
          <view class="filter-section">
            <text class="filter-section-title">租期</text>
            <view class="filter-pill-grid">
              <view 
                v-for="(option, index) in (currentPanel.config?.rentals || [])"
                :key="option.key || index"
                class="filter-pill-item"
                :class="{ 'filter-pill-item-active': isFilterOptionSelected('rental', option.key) }"
                @tap.stop="handleFilterOptionClick('rental', option)"
              >
                <text class="filter-pill-text">{{ option.label }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="panel-actions panel-actions-safe">
          <view class="panel-action-btn panel-action-btn-reset" @tap.stop="handleReset">
            <text class="panel-action-text">重置</text>
          </view>
          <view class="panel-action-btn panel-action-btn-confirm" @tap.stop="handleConfirm">
            <text class="panel-action-text">确定{{ getConfirmText() }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'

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
  // 工具栏 tabs（替代原来的 sortOptions）
  tabs: {
    type: Array,
    default: () => [
      { key: 'price', label: '价格' },
      { key: 'condition', label: '成新度' },
      { key: 'rental', label: '租期' }
    ]
  },
  // 面板配置（key -> PanelConfig）
  panels: {
    type: Object,
    default: () => ({})
  },
  // 当前展开的 key（v-model）
  modelValue: {
    type: String,
    default: ''
  },
  // 已选中的值（用于显示选中态）
  selectedValues: {
    type: Object,
    default: () => ({})
  },
  // 商品数量（用于确定按钮显示）
  productCount: {
    type: Number,
    default: 0
  },
  // 筛选面板的价格输入值
  filterPriceValues: {
    type: Object,
    default: () => ({
      dailyRentMin: '',
      dailyRentMax: '',
      depositMin: '',
      depositMax: ''
    })
  },
  // 筛选面板的选中值（支持多选，使用数组）
  filterSelectedValues: {
    type: Object,
    default: () => ({
      model: [],
      condition: [],
      rental: []
    })
  }
})

const emit = defineEmits(['update:viewMode', 'update:modelValue', 'filterClick', 'searchClick', 'select', 'reset', 'confirm', 'filterOptionChange', 'filterPriceChange'])

const activeKey = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

// Step 2: 双状态控制面板（panelVisible: DOM 存在，panelOpen: 动画状态）
const panelVisible = ref(false) // 是否渲染面板 DOM（v-if）
const panelOpen = ref(false) // 是否处于打开动画态（class 切换）

// Step 2: 关闭状态标记，防止 watch 在关闭动画期间响应
let isClosing = false

// 默认面板配置（兜底）
const DEFAULT_PANEL = {
  type: 'pill-grid',
  options: []
}

// 当前面板配置（添加容错，避免 null）
const currentPanel = computed(() => {
  if (!activeKey.value) return DEFAULT_PANEL
  const panel = props.panels?.[activeKey.value]
  if (!panel) return DEFAULT_PANEL
  return {
    type: panel.type || 'pill-grid',
    multiple: panel.multiple || false,
    options: panel.options || [],
    showActions: panel.showActions || false,
    config: panel.config || {} // 添加 config，用于筛选面板
  }
})

// 确保 tabs 有值
const displayTabs = computed(() => {
  return props.tabs && props.tabs.length > 0 ? props.tabs : []
})

// Step 2: 打开面板（先渲染 DOM，再触发动画）
const openPanel = () => {
  if (panelVisible.value) return
  panelVisible.value = true
  nextTick(() => {
    panelOpen.value = true
  })
}

// Step 2: 关闭面板（先关动画，再移除 DOM，单一入口）
const closePanel = () => {
  if (!panelVisible.value || isClosing) return // 防止重复关闭
  isClosing = true // Step 2: 标记正在关闭，屏蔽 watch
  panelOpen.value = false
  setTimeout(() => {
    panelVisible.value = false
    isClosing = false // Step 2: 关闭完成，解除屏蔽
  }, 180) // >= transition 时长（160ms + 20ms 缓冲）
}

// Step 2: 监听 activeKey 变化，控制面板显示/隐藏（加抖动屏蔽）
watch(activeKey, (newVal) => {
  // Step 2: 关闭动画期间不响应，避免 open/close 来回抖
  if (isClosing) return
  
  if (newVal && currentPanel.value && currentPanel.value.type) {
    openPanel()
  }
  // Step 1: 不再在 activeKey 变空时关闭面板，关闭由 closePanel() 单一入口负责
  // else {
  //   closePanel()
  // }
}, { immediate: true })

// 判断选项是否选中（支持 key 和 value 两种格式）
const isOptionSelected = (option) => {
  if (!option || !activeKey.value) return false // 添加容错
  
  const selected = props.selectedValues?.[activeKey.value]
  if (!selected) return false
  
  // 优先匹配 key，如果没有 key 则匹配 value
  const matchKey = option.key && selected === option.key
  const matchValue = option.value && selected === option.value
  
  if (Array.isArray(selected)) {
    return selected.includes(option.key || option.value)
  }
  return matchKey || matchValue
}

// 获取 tab 的显示文本（根据选中值动态显示）
// 使用 computed 缓存，避免每次渲染都重新计算
const getTabDisplayLabel = (tab) => {
  // 处理 price tab
  if (tab.key === 'price') {
    const selectedKey = props.selectedValues?.[tab.key]
    if (!selectedKey || selectedKey === 'default') {
      return '综合' // 默认
    }
    // 使用统一的推导函数
    return getToolbarSortLabel(selectedKey)
  }
  
  // 处理 condition tab（成新度）
  if (tab.key === 'condition') {
    const selectedKey = props.selectedValues?.[tab.key]
    if (!selectedKey) {
      return '成新度' // 默认
    }
    // 根据选中值返回对应的标签
    const conditionMap = {
      'brand_new': '全新',
      'like_new': '准新',
      '99_new': '99新',
      '95_new': '95新',
      '90_new': '90新',
      '80_new': '80新'
    }
    return conditionMap[selectedKey] || '成新度'
  }
  
  // 处理 rental tab（租期）
  if (tab.key === 'rental') {
    const selectedKey = props.selectedValues?.[tab.key]
    if (!selectedKey) {
      return '租期' // 默认
    }
    // 根据选中值返回对应的标签
    const rentalMap = {
      '3_days': '3天内',
      '7_days': '7天',
      '30_days': '30天',
      '90_days': '90天',
      '180_days': '180天',
      '360_days': '360天'
    }
    return rentalMap[selectedKey] || '租期'
  }
  
  // 其他 tab 直接返回 label
  return tab.label || ''
}

// 获取工具栏显示文本（根据选中 key 推导 group）
const getToolbarSortLabel = (selectedKey) => {
  if (!selectedKey) {
    return '综合' // 默认
  }
  
  // 根据 key 推导 group
  if (selectedKey === 'default') {
    return '综合'
  } else if (selectedKey === 'price_asc' || selectedKey === 'price_desc') {
    return '价格'
  } else if (selectedKey === 'sales_asc' || selectedKey === 'sales_desc') {
    return '销售'
  }
  
  // 兼容旧格式（value 匹配）
  const valueStr = String(selectedKey)
  if (valueStr === '综合排序') {
    return '综合'
  } else if (valueStr === '价格升序' || valueStr === '价格降序') {
    return '价格'
  } else if (valueStr === '销量升序' || valueStr === '销量降序') {
    return '销售'
  }
  
  return '综合' // 默认
}

// 点击 tab
const handleTabClick = (tab) => {
  if (activeKey.value === tab.key) {
    // Step 1: 如果已展开，则收起（直接调用 closePanel，不再清空 activeKey）
    closePanel()
    // 延迟清空 activeKey，确保面板关闭动画完成
    setTimeout(() => {
      activeKey.value = ''
    }, 180)
  } else {
    // 先关闭当前面板（如果有），再打开新的 tab
    if (activeKey.value && panelVisible.value) {
      closePanel()
      setTimeout(() => {
        activeKey.value = tab.key
      }, 180)
    } else {
      // 直接展开新的 tab
      activeKey.value = tab.key
    }
  }
}

// 选择锁，防止重复点击导致闪烁
let choosing = false

// Step 3: 点击选项（必须 stop，避免事件冒泡导致一帧内抖动）
const handleOptionClick = (option) => {
  if (choosing || isClosing) return // 防止重复点击或关闭中点击
  
  const panel = currentPanel.value
  if (!panel || !panel.type) return // 添加 type 检查，避免 null
  
  // 如果是带按钮的面板类型，点击选项时不关闭面板，只更新选中状态
  if (panel.type === 'pill-grid-with-actions') {
    const currentKey = activeKey.value
    const selectData = {
      key: currentKey,
      value: option.key || option.value,
      label: option.label,
      group: option.group,
      option
    }
    // 只更新选中状态，不关闭面板
    emit('select', { ...selectData, immediate: true })
    return
  }
  
  choosing = true
  const currentKey = activeKey.value
  
  // Step 3: 先更新选中 key（用于工具栏文案显示）
  const selectData = {
    key: currentKey,
    value: option.key || option.value, // 优先使用 key
    label: option.label,
    group: option.group, // 传递 group 用于推导工具栏文本
    option
  }
  
  // 立即触发 select 事件（只更新 UI 状态，不排序）
  // 直接触发，不使用 nextTick，确保立即更新 UI，避免闪烁
  emit('select', { ...selectData, immediate: true })
  
  // Step 1 + Step 3: 单选模式关闭面板（单一入口，不再清空 activeKey）
  if (!panel.multiple) {
    closePanel() // Step 1: 只通过 closePanel() 关闭，不再清空 activeKey
    // Step 1: 删除清空 activeKey 的逻辑，避免 watch 重复触发
    // setTimeout(() => {
    //   activeKey.value = ''
    //   nextTick(() => {
    //     choosing = false
    //   })
    // }, 180)
    
    // Step 3: 延迟释放锁，等面板关闭完成
    setTimeout(() => {
      nextTick(() => {
        choosing = false // 在下一帧再释放锁，避免事件冲突
      })
    }, 180) // 与动画时间匹配
  } else {
    choosing = false
  }
  
  // Step 3: 延迟触发排序（等面板关闭动画完成后再排序列表，避免同帧重绘）
  setTimeout(() => {
    emit('select', { ...selectData, immediate: false })
  }, 180) // 等过渡完成
}

// 获取确定按钮文本
const getConfirmText = () => {
  if (props.productCount > 0) {
    return ` (${props.productCount}件商品)`
  }
  return ''
}

// 重置按钮
const handleReset = () => {
  const currentKey = activeKey.value
  
  // 如果是筛选面板，重置所有筛选值
  if (currentKey === 'filter') {
    emit('reset', { key: 'filter', resetAll: true })
  } else {
    emit('reset', { key: currentKey })
  }
}

// 确定按钮
const handleConfirm = () => {
  const currentKey = activeKey.value
  
  // 如果是筛选面板，传递筛选值
  if (currentKey === 'filter') {
    emit('confirm', {
      key: 'filter',
      values: {
        ...props.filterSelectedValues,
        ...props.filterPriceValues
      }
    })
  } else {
    const selected = props.selectedValues?.[currentKey]
    emit('confirm', { key: currentKey, value: selected })
  }
  
  // 关闭面板
  closePanel()
  setTimeout(() => {
    activeKey.value = ''
  }, 180)
}

// 筛选选项点击
const handleFilterOptionClick = (type, option) => {
  emit('filterOptionChange', { type, value: option.key, option })
}

// 价格输入
const handlePriceInput = (field, event) => {
  const value = event.detail?.value || ''
  emit('filterPriceChange', { field, value })
}

// 判断筛选选项是否选中（支持多选数组）
const isFilterOptionSelected = (type, key) => {
  const selectedValues = props.filterSelectedValues?.[type]
  if (!selectedValues) return false
  
  // 支持数组和字符串两种格式（兼容旧代码）
  if (Array.isArray(selectedValues)) {
    return selectedValues.includes(key)
  }
  
  // 兼容旧格式（字符串）
  return selectedValues === key
}

const handleSearchClick = () => {
  emit('searchClick')
}

const handleFilterClick = () => {
  // 如果筛选面板已打开，则关闭
  if (activeKey.value === 'filter') {
    closePanel()
    setTimeout(() => {
      activeKey.value = ''
    }, 180)
  } else {
    // 打开筛选面板
    activeKey.value = 'filter'
  }
}

const handleViewToggle = () => {
  const newMode = props.viewMode === 'list' ? 'grid' : 'list'
  emit('update:viewMode', newMode)
}
</script>

<style lang="scss" scoped>
.product-list-toolbar {
  width: 100%;
  position: relative; // 为下拉面板提供定位基准
  background-color: #ffffff; // 确保工具栏有背景色
  display: block; // 确保显示
  overflow: visible; // 允许面板溢出显示
  transform: translateZ(0); // 开启硬件加速，减少重绘
  will-change: contents; // 优化渲染性能
  z-index: 10; // 确保工具栏在商品列表之上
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
  display: flex !important; // 确保显示
  align-items: center;
  padding: 0 32rpx;
  padding-bottom: 24rpx;
  min-height: 88rpx; // 确保有最小高度
  width: 100%;
  box-sizing: border-box;
  // 不使用 gap，用 margin 实现间距（真机兼容）
  will-change: contents; // 优化渲染性能
  transform: translateZ(0); // 开启硬件加速，减少重绘
}

.toolbar-sort-options {
  display: flex;
  align-items: center;
  flex: 1;
  // 不使用 gap，用 margin 实现间距（真机兼容）
}

.sort-option {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 0;
  min-height: 88rpx;
  flex: 1;
  cursor: pointer;
  position: relative; // 为优化渲染提供定位基准
  // 不使用 gap，用 margin 实现间距（真机兼容）
  will-change: contents; // 优化渲染性能
  
  &-active {
    .sort-option-text {
      color: #1F82EC;
    }
    .sort-option-arrow {
      color: #1F82EC;
    }
  }
}

.sort-option-text {
  font-size: 28rpx;
  color: #333333;
  width: 120rpx; // 固定宽度，避免"综合/价格/销售"切换时布局抖动
  text-align: center; // 居中显示
  white-space: nowrap; // 防止换行
  overflow: hidden; // 防止溢出
  text-overflow: ellipsis; // 超出部分显示省略号
  display: inline-block; // 确保宽度生效
  transition: color 0.2s ease; // 平滑的颜色过渡
  will-change: contents; // 优化渲染性能
}

.sort-option-arrow {
  font-size: 20rpx;
  color: #999999;
  transform: scale(0.8);
  transition: transform 0.2s ease, color 0.2s ease; // 添加颜色过渡
  margin-left: 8rpx; // 替代 gap
  flex-shrink: 0; // 防止箭头被压缩
  will-change: transform, color; // 优化渲染性能
  
  &-up {
    transform: scale(0.8) rotate(180deg);
  }
}

.toolbar-filter {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  min-height: 88rpx;
  cursor: pointer;
  flex-shrink: 0;
  margin-left: 24rpx; // 替代 gap
}

.filter-text {
  font-size: 28rpx;
  color: #333333;
}

.filter-icon {
  width: 28rpx;
  height: 28rpx;
  flex-shrink: 0;
  margin-left: 8rpx; // 替代 gap
}

.toolbar-view-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88rpx;
  height: 88rpx;
  cursor: pointer;
  flex-shrink: 0;
  margin-left: 24rpx; // 替代 gap
}

.view-icon {
  width: 32rpx;
  height: 32rpx;
}

// Step 1 + Step 2: 下拉面板容器（absolute 定位，不参与文档流，双状态控制）
.toolbar-panel {
  position: absolute; // Step 1: 脱离文档流，不顶动页面
  top: 100%;
  left: 0;
  right: 0;
  width: 100%;
  background-color: #ffffff;
  border-radius: 0 0 24rpx 24rpx;
  z-index: 9999; // 提高 z-index，确保浮于商品列表之上
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
  // Step 2: 只做 opacity + transform 动画，禁止 height/width/margin/padding
  opacity: 0;
  transform: translateY(-8rpx);
  transition: opacity 160ms ease, transform 160ms ease; // 禁止 transition: all
  pointer-events: none;
  
  &-open {
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
  }
}

// Pill Grid 面板
.panel-pill-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 20rpx 24rpx;
  // 不使用 gap，用 margin 实现间距（真机兼容）
}

.pill-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  padding: 0 32rpx;
  border-radius: 999rpx;
  background-color: #F2F3F5;
  margin-right: 16rpx;
  margin-bottom: 16rpx;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
  box-sizing: border-box;
  
  // 每行3个，计算宽度
  width: calc((100% - 32rpx) / 3);
  min-width: 0;
  
  &:nth-child(3n) {
    margin-right: 0;
  }
  
  &-active {
    background-color: #1F82EC;
    
    .pill-text {
      color: #ffffff;
    }
  }
}

.pill-text {
  font-size: 26rpx;
  color: #333333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.2s;
}

// Pill Grid With Actions 面板
.panel-pill-grid-with-actions {
  display: flex;
  flex-direction: column;
}

.panel-pill-grid-content {
  display: flex;
  flex-wrap: wrap;
  padding: 20rpx 24rpx;
  // 不使用 gap，用 margin 实现间距（真机兼容）
}

.panel-actions {
  display: flex;
  align-items: center;
  padding: 20rpx 28rpx;
  border-top: 1rpx solid #F2F3F5;
  background: #ffffff;
  flex-shrink: 0;
  // 不使用 gap，用 margin 实现间距（真机兼容）
}

.panel-actions-safe {
  padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
}

.panel-action-btn {
  flex: 1;
  height: 84rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;
  box-sizing: border-box;
  
  &:first-child {
    margin-right: 16rpx;
  }
  
  &-reset {
    background-color: #ffffff;
    border: 2rpx solid #1F82EC;
    
    .panel-action-text {
      color: #1F82EC;
    }
  }
  
  &-confirm {
    background-color: #1F82EC;
    border: 2rpx solid #1F82EC;
    
    .panel-action-text {
      color: #ffffff;
    }
  }
}

.panel-action-text {
  font-size: 28rpx;
  font-weight: 500;
}

// Filter Panel 面板
.panel-filter-panel {
  display: flex;
  flex-direction: column;
}

.panel-sheet {
  background: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);
  overflow: hidden;
  max-height: 78vh;
  display: flex;
  flex-direction: column;
}

.filter-panel-content {
  padding: 28rpx 28rpx 0;
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.filter-panel-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80rpx 0;
}

.filter-panel-placeholder-text {
  font-size: 28rpx;
  color: #999999;
}

// 筛选面板内容样式
.filter-section {
  margin-bottom: 48rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.filter-section-title {
  display: block;
  font-size: 26rpx;
  font-weight: 600;
  color: #111111;
  margin-bottom: 18rpx;
}

.filter-pill-grid {
  display: flex;
  flex-wrap: wrap;
  // 不使用 gap，用 margin 实现间距（真机兼容）
}

.filter-pill-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  padding: 0 32rpx;
  border-radius: 999rpx;
  background-color: #F2F3F5;
  margin-right: 16rpx;
  margin-bottom: 16rpx;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
  box-sizing: border-box;
  
  // 每行3个，计算宽度
  width: calc((100% - 32rpx) / 3);
  min-width: 0;
  
  &:nth-child(3n) {
    margin-right: 0;
  }
  
  &-active {
    background-color: #1F82EC;
    
    .filter-pill-text {
      color: #ffffff;
    }
  }
}

.filter-pill-text {
  font-size: 26rpx;
  color: #333333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.2s;
}

// 价格区间样式
.filter-price-row {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.filter-price-label {
  font-size: 26rpx;
  color: #666666;
  width: 140rpx;
  flex-shrink: 0;
}

.filter-price-inputs {
  display: flex;
  align-items: center;
  flex: 1;
  // 不使用 gap，用 margin 实现间距（真机兼容）
}

.filter-price-input {
  flex: 1;
  height: 64rpx;
  padding: 0 24rpx;
  background-color: #F6F6F7;
  border-radius: 999rpx;
  font-size: 26rpx;
  color: #111111;
  box-sizing: border-box;
  border: none;
  outline: none;
}

.filter-price-placeholder {
  color: #C0C4CC;
}

.filter-price-separator {
  font-size: 26rpx;
  color: #C0C4CC;
  margin: 0 12rpx;
  flex-shrink: 0;
}
</style>
