/** * 分类导航区块组件 * 职责：展示分类导航图标（2行4列），支持分页指示器 *
使用者：首页 */
<template>
  <view class="category-nav-block">
    <view class="category-nav-container">
      <!-- 成功状态：显示分类 grid -->
      <template v-if="navStatus === 'success'">
        <scroll-view
          scroll-x
          class="category-nav-scroll"
          :scroll-left="scrollLeft"
          @scroll="handleScroll"
          @scrollend="handleScrollEnd"
          show-scrollbar="false"
        >
          <view class="category-nav-pages">
            <view
              v-for="(page, pageIndex) in totalPages"
              :key="pageIndex"
              class="category-nav-page"
            >
              <view class="category-nav-grid">
                <view
                  v-for="(category, index) in getPageCategories(pageIndex)"
                  :key="category.id || index"
                  class="category-nav-item"
                  @click="handleCategoryClick(category)"
                >
                  <view class="category-nav-icon-wrapper">
                    <image
                      :src="resolveCategoryIconLocal(category)"
                      class="category-nav-icon"
                      mode="aspectFit"
                      @error="handleImageError"
                    />
                  </view>
                  <text class="category-nav-label">{{ category.title }}</text>
                </view>
              </view>
            </view>
          </view>
        </scroll-view>

        <!-- 分页指示器（根据分类数量自动显示，即使只有1页也显示） -->
        <view
          v-if="totalPages > 0"
          class="category-nav-indicators"
          :style="{ '--total-pages': totalPages }"
        >
          <view
            v-for="(page, index) in totalPages"
            :key="index"
            class="category-nav-indicator"
            :class="{ 'category-nav-indicator-active': index === currentPage }"
          ></view>
        </view>
      </template>

      <!-- 非成功状态：显示连接重试组件 -->
      <ConnectionRetryPanel
        v-else
        :status="navStatus"
        @retry="handleNavRetry"
        :compact="true"
      />

      <!-- 服务保障区域（始终显示） -->
      <view class="category-nav-guarantees">
        <view
          v-for="(guarantee, index) in guarantees"
          :key="index"
          class="category-nav-guarantee-item"
        >
          <image
            src="/static/icons/confirm.png"
            class="category-nav-guarantee-icon"
            mode="aspectFit"
          />
          <text class="category-nav-guarantee-text">{{ guarantee }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { navigateTo } from "@/utils/router";
import { resolveCategoryIconLocal } from "@/utils/assetUrl";
import { getCategoryList } from "@/services/category";
import { useCategoryStore } from "@/store/category";
import ConnectionRetryPanel from "@/components/global/ConnectionRetryPanel.vue";

const props = defineProps({
  // 分类列表
  categories: {
    type: Array,
    default: () => [],
  },
});

// 默认分类数据（8个导航图标，2行4列）
const defaultCategories = [
  {
    id: 1,
    title: "手机数码",
    icon: "/static/home/phone.png",
    path: "/pages-sub/ops/category/index?type=mobile",
  },
  {
    id: 2,
    title: "电脑外设",
    icon: "/static/home/pc.png",
    path: "/pages-sub/ops/category/index?type=computer",
  },
  {
    id: 3,
    title: "平板影视",
    icon: "/static/home/tabletMovies.png",
    path: "/pages-sub/ops/category/index?type=tablet",
  },
  {
    id: 4,
    title: "智能穿戴",
    icon: "/static/home/watch.png",
    path: "/pages-sub/ops/category/index?type=wearable",
  },
  {
    id: 5,
    title: "摄影航拍",
    icon: "/static/home/camera.png",
    path: "/pages-sub/ops/category/index?type=camera",
  },
  {
    id: 6,
    title: "游戏电竞",
    icon: "/static/home/game.png",
    path: "/pages-sub/ops/category/index?type=gaming",
  },
  {
    id: 7,
    title: "办公用品",
    icon: "/static/home/office.png",
    path: "/pages-sub/ops/category/index?type=office",
  },
  {
    id: 8,
    title: "家具家电",
    icon: "/static/home/machine.png",
    path: "/pages-sub/ops/category/index?type=home",
  },
  {
    id: 9,
    title: "手机数码",
    icon: "/static/home/phone.png",
    path: "/pages-sub/ops/category/index?type=mobile",
  },
  {
    id: 10,
    title: "电脑外设",
    icon: "/static/home/pc.png",
    path: "/pages-sub/ops/category/index?type=computer",
  },
  {
    id: 11,
    title: "平板影视",
    icon: "/static/home/tabletMovies.png",
    path: "/pages-sub/ops/category/index?type=tablet",
  },
  {
    id: 12,
    title: "智能穿戴",
    icon: "/static/home/watch.png",
    path: "/pages-sub/ops/category/index?type=wearable",
  },
  {
    id: 13,
    title: "摄影航拍",
    icon: "/static/home/camera.png",
    path: "/pages-sub/ops/category/index?type=camera",
  },
  {
    id: 14,
    title: "游戏电竞",
    icon: "/static/home/game.png",
    path: "/pages-sub/ops/category/index?type=gaming",
  },
  {
    id: 15,
    title: "办公用品",
    icon: "/static/home/office.png",
    path: "/pages-sub/ops/category/index?type=office",
  },
  {
    id: 16,
    title: "家具家电",
    icon: "/static/home/machine.png",
    path: "/pages-sub/ops/category/index?type=home",
  },
  {
    id: 17,
    title: "办公用品",
    icon: "/static/home/office.png",
    path: "/pages-sub/ops/category/index?type=office",
  },
  {
    id: 18,
    title: "家具家电",
    icon: "/static/home/machine.png",
    path: "/pages-sub/ops/category/index?type=home",
  },
];

// 分类 store
const categoryStore = useCategoryStore();

// 导航状态：loading | success | error | timeout
const navStatus = ref('loading');

// 请求超时阈值（毫秒）
const REQUEST_TIMEOUT_MS = 1200;

// 超时定时器
let timeoutTimer = null;

// 本地加载的分类数据
const categoriesLocal = ref([]);
// 防重复请求标志
const hasLoaded = ref(false);

// 使用接口数据（仅在成功时返回，不返回默认数据）
const categoriesList = computed(() => {
  // 如果外部传入 props.categories，优先使用
  if (props.categories && props.categories.length > 0) {
    return props.categories;
  }
  // 只有在成功状态时才返回本地数据
  if (navStatus.value === 'success' && categoriesLocal.value && categoriesLocal.value.length > 0) {
    return categoriesLocal.value;
  }
  // 非成功状态不返回任何数据（包括 defaultCategories）
  return [];
});

// 每页显示8个（2行4列）
const itemsPerPage = 8;
const currentPage = ref(0);
const scrollLeft = ref(0);
let pageWidth = 0; // 每页宽度

// 计算总页数
const totalPages = computed(() => {
  return Math.ceil(categoriesList.value.length / itemsPerPage);
});

// 获取指定页的分类列表
const getPageCategories = (pageIndex) => {
  const start = pageIndex * itemsPerPage;
  const end = start + itemsPerPage;
  return categoriesList.value.slice(start, end);
};

// 计算每页宽度
const calculatePageWidth = () => {
  const systemInfo = uni.getSystemInfoSync();
  const screenWidth = systemInfo.windowWidth;
  // 外层padding: category-nav-block 的左右padding (16px * 2)
  // 内层padding: category-nav-container 的左右padding (16px * 2)
  const outerPadding = 16 * 2; // 外层padding
  const innerPadding = 16 * 2; // 内层padding
  pageWidth = screenWidth - outerPadding - innerPadding;
  return pageWidth;
};

// 处理滑动事件
const handleScroll = (e) => {
  const scrollLeftValue = e.detail.scrollLeft;
  if (pageWidth === 0) {
    calculatePageWidth();
  }

  // 根据滑动位置计算当前页
  const newPage = Math.round(scrollLeftValue / pageWidth);
  if (
    newPage !== currentPage.value &&
    newPage >= 0 &&
    newPage < totalPages.value
  ) {
    currentPage.value = newPage;
  }
};

// 处理滑动结束事件，实现自动翻页
const handleScrollEnd = (e) => {
  const scrollLeftValue = e.detail.scrollLeft;
  if (pageWidth === 0) {
    calculatePageWidth();
  }

  // 计算当前滑动位置对应的小数页数
  // 例如：scrollLeft = 200px, pageWidth = 343px
  // currentScrollPage = 200 / 343 = 0.58 (表示在第0页的58%位置)
  const currentScrollPage = scrollLeftValue / pageWidth;

  // 计算目标页（四舍五入）
  // 例如：0.58 → 1, 0.29 → 0
  const targetPage = Math.round(currentScrollPage);

  // 计算小数部分，判断是否超过50%
  // 例如：0.58 % 1 = 0.58, 0.29 % 1 = 0.29
  const remainder = currentScrollPage % 1;

  // 判断逻辑：超过50%就翻到下一页，否则回到上一页
  if (remainder >= 0.5) {
    // 超过或等于50% → 滑到下一页
    // 边界检查：不能超过最后一页
    const nextPage = Math.min(targetPage, totalPages.value - 1);
    scrollLeft.value = nextPage * pageWidth;
    currentPage.value = nextPage;
  } else {
    // 小于50% → 滑回上一页
    // 边界检查：不能小于第0页
    const prevPage = Math.max(targetPage, 0);
    scrollLeft.value = prevPage * pageWidth;
    currentPage.value = prevPage;
  }
};

// 服务保障列表
const guarantees = ["品质严选", "平台担保", "敢租敢赔", "售后无忧"];

/**
 * 处理分类点击
 * 只做跳转，不请求接口（数据已在首页 onLoad 时缓存到 store）
 * 统一使用 cid 参数，不再使用 path 中的 type 参数
 */
const handleCategoryClick = (category) => {
  // 统一 name 字段取值（与 loadCategories 保持一致）
  const name = category.name || category.title || category.categoryName || '分类';
  
  if (category.id) {
    // 优先使用 id 生成带 cid 的跳转路径
    const url = `/pages-sub/ops/category/index?cid=${category.id}&name=${encodeURIComponent(name)}`;
    navigateTo(url);
  } else if (category.path) {
    // 兜底：如果没有 id，使用 path（兼容旧数据）
    // 如果 path 是旧 type 路径，尝试补上 name 参数
    if (category.path.includes('type=') && name && name !== '分类') {
      // 旧路径带 type，补上 name 参数确保标题正确
      const separator = category.path.includes('?') ? '&' : '?';
      const enhancedPath = `${category.path}${separator}name=${encodeURIComponent(name)}`;
      navigateTo(enhancedPath);
    } else {
      // 其他情况直接使用原 path
      navigateTo(category.path);
    }
  } else {
    console.warn('[CategoryNavBlock] 分类数据缺少 path 或 id', category);
  }
};

/**
 * 处理图片加载错误（兜底逻辑）
 * 如果本地路径也加载失败，使用默认图片
 */
const handleImageError = (e) => {
  // 如果当前不是默认图片，尝试设置为默认图片
  const defaultIcon = '/static/category/icons/default.png';
  if (e.target && e.target.src && !e.target.src.includes('default.png')) {
    // 注意：不同端对 e.target 的处理可能不同，这里只做日志记录
    // 实际兜底由 resolveCategoryIconLocal 函数保证（始终返回有效路径）
    console.warn('[CategoryNavBlock] 图片加载失败，应已回退到默认图片', e.target.src);
  }
};

/**
 * 加载分类数据
 */
const loadCategories = async () => {
  // 清理旧超时定时器
  if (timeoutTimer) {
    clearTimeout(timeoutTimer);
    timeoutTimer = null;
  }
  
  // 重置状态和数据
  navStatus.value = 'loading';
  categoriesLocal.value = [];
  hasLoaded.value = false;
  
  // 启动超时定时器
  timeoutTimer = setTimeout(() => {
    if (navStatus.value === 'loading') {
      navStatus.value = 'timeout';
    }
  }, REQUEST_TIMEOUT_MS);
  
  try {
    const res = await getCategoryList({ type: 1, __trace: 'HOME_loadCategories' });
    
    // 清理超时定时器
    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
      timeoutTimer = null;
    }
    
    // 解析返回数据，兼容多种结构
    let dataList = [];
    
    // 优先按 { code, data } 结构取 data
    if (res && typeof res === 'object') {
      if (res.code === 200 && res.data) {
        // 如果 data 是数组，直接使用
        if (Array.isArray(res.data)) {
          dataList = res.data;
        }
        // 如果 data 是对象，尝试取 list 字段
        else if (res.data.list && Array.isArray(res.data.list)) {
          dataList = res.data.list;
        }
        // 如果 data 是对象，尝试取 data 字段（嵌套结构）
        else if (res.data.data && Array.isArray(res.data.data)) {
          dataList = res.data.data;
        }
      }
      // 如果 res 本身就是数组（某些接口直接返回数组）
      else if (Array.isArray(res)) {
        dataList = res;
      }
      // 如果 res.data 是数组（无 code 字段的情况）
      else if (res.data && Array.isArray(res.data)) {
        dataList = res.data;
      }
    }
    
    // 如果解析到有效数据，更新本地数据
    if (dataList && dataList.length > 0) {
      // 数据映射：确保每个分类项有 id、title、path 等必要字段
      categoriesLocal.value = dataList.map((item, index) => {
        // 兼容不同的字段名（与 handleCategoryClick 保持一致）
        const id = item.id || item.categoryId || index + 1;
        const title = item.name || item.title || item.categoryName || '分类';
        const icon = item.icon || item.image || '';
        // 统一使用 cid 生成 path，不再使用 type 参数
        const path = `/pages-sub/ops/category/index?cid=${id}&name=${encodeURIComponent(title)}`;
        
        return {
          id,
          title,
          name: item.name || title, // 确保有 name 字段，供 handleCategoryClick 使用
          icon,
          path,
          ...item // 保留其他字段
        };
      });
      hasLoaded.value = true;
      navStatus.value = 'success';
      
      // 同时把原始树数据写入 store（供详情页复用）
      // 优先使用 res.data（原始数组），如果没有则使用 dataList
      const rawTreeData = (res && res.code === 200 && Array.isArray(res.data)) 
        ? res.data 
        : dataList;
      categoryStore.setCategoryTree(rawTreeData);
      console.log('[HOME] set tree', {
        len: categoryStore.categoryTree?.length,
        loadedAt: categoryStore.loadedAt,
        id: categoryStore.$id
      });
    } else {
      // 数据为空
      navStatus.value = 'empty';
    }
  } catch (error) {
    // 清理超时定时器
    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
      timeoutTimer = null;
    }
    
    console.error("[CategoryNavBlock] 加载分类数据失败", error);
    navStatus.value = 'error';
  }
};

// 处理导航重试
const handleNavRetry = () => {
  loadCategories();
};

onMounted(() => {
  loadCategories();
  // 初始化时计算每页宽度
  calculatePageWidth();
});
</script>

<style lang="scss" scoped>
.category-nav-block {
  position: relative;
  z-index: 1;
  margin-top: -80px;
  margin-bottom: 24px;
  padding: 0 var(--sp-md, 16px);
  min-height: 200px;
  width: 100%;
  display: block;
  background: transparent;
  pointer-events: auto;

  // 小屏手机：导航容器上移更多
  @media (max-width: 375px) {
    margin-top: -250px;
  }

  // 中等屏幕（iPhone 12/13等）
  @media (min-width: 376px) and (max-width: 414px) {
    margin-top: -240px;
  }

  // 大屏手机（iPhone Pro Max等）
  @media (min-width: 415px) and (max-width: 767px) {
    margin-top: -290px;
  }

  // iPad 机型：根据背景图高度调整
  @media (min-width: 768px) and (max-width: 1024px) {
    // iPad (768 x 1024)
    margin-top: -120px;
  }

  @media (min-width: 834px) and (max-width: 1112px) {
    // iPad Pro 10.5-inch (834 x 1112)
    margin-top: -130px;
  }

  @media (min-width: 1024px) {
    // iPad Pro 12.9-inch (1024 x 1366) 及更大
    margin-top: -140px;
  }
}

.category-nav-container {
  position: relative;
  z-index: 1;
  background-color: #ffffff;
  border-radius: 16px;
  padding: var(--sp-lg, 24px) var(--sp-md, 16px);
  padding-bottom: 0;
  margin: 0 auto;
  max-width: 100%;
  overflow: hidden;
  min-height: 180px;
}

.category-nav-scroll {
  width: 100%;
  white-space: nowrap;
  margin-bottom: var(--sp-md, 16px);
}

.category-nav-pages {
  display: inline-flex;
  width: max-content;
}

.category-nav-page {
  // 每页宽度 = 屏幕宽度 - 外层padding - 内层padding
  // 外层padding: category-nav-block 的左右padding (16px * 2)
  // 内层padding: category-nav-container 的左右padding (16px * 2)
  width: calc(100vw - var(--sp-md, 16px) * 4); // 减去两层padding
  flex-shrink: 0;
}

.category-nav-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  column-gap: var(--sp-sm, 8px);
  row-gap: var(--sp-md, 20px);
  width: 100%;
}

.category-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-xs, 4px);
  cursor: pointer;
}

.category-nav-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md, 8px);
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--c-bg-secondary, #f7f8fa);
  overflow: hidden;
}

.category-nav-icon {
  width: 40px;
  height: 40px;
}

.category-nav-label {
  font-size: var(--fs-xs, 12px);
  font-weight: 1000;
  color: var(--c-text-primary, #323233);
  text-align: center;
  line-height: 1.2;
}

.category-nav-indicators {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--sp-xs, 4px);
  margin-top: var(--sp-sm, 8px);
  margin-bottom: var(--sp-md, 16px);
  position: relative;
  z-index: 1;
}

.category-nav-indicator {
  border-radius: var(--radius-full, 9999px);
  background-color: var(--c-text-tertiary, #d7d8da);
  transition: all 0.3s ease;
  // 根据总页数动态调整大小：页数越多，小点越小
  // 基础大小6px，页数越多越小，最小4px
  // 公式：6px - (页数-1) * 0.4px，最小4px
  width: calc(6px - max(0, var(--total-pages, 1) - 1) * 0.4px);
  height: calc(6px - max(0, var(--total-pages, 1) - 1) * 0.4px);
  min-width: 4px;
  min-height: 4px;

  &-active {
    // 激活状态：基础20px，页数越多越小，最小12px
    // 公式：20px - (页数-1) * 1.5px，最小12px
    width: calc(20px - max(0, var(--total-pages, 1) - 1) * 1.5px);
    background-color: #ff6b35; // 橙色，与主题色一致
    min-width: 12px;
  }
}

// 服务保障区域
.category-nav-guarantees {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: var(--sp-md, 16px) var(--sp-sm, 8px);
  background-color: rgba(251, 110, 25, 0.1); // 橙色遮罩，增加透明度
  margin-top: var(--sp-md, 16px);
  margin-left: calc(-1 * var(--sp-md, 16px)); // 向左扩展，占满容器
  margin-right: calc(-1 * var(--sp-md, 16px)); // 向右扩展，占满容器
  margin-bottom: calc(-1 * var(--sp-md, 16px)); // 向下扩展，占满容器底部
  padding-left: var(--sp-md, 16px); // 恢复左侧padding
  padding-right: var(--sp-md, 16px); // 恢复右侧padding
  padding-bottom: var(--sp-md, 30px); // 底部padding
  min-height: 50px; // 确保有足够高度
}

.category-nav-guarantee-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-xs, 4px);
  flex: 1;
  text-align: center;
}

.category-nav-guarantee-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.category-nav-guarantee-text {
  font-size: var(--fs-xs, 16px);
  color: #fb6e19;
  font-weight: var(--fw-medium, 500);
  white-space: nowrap;
}
</style>
