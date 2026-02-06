<template>
  <view class="category-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar :title="pageTitle" :withSpacer="true" />

    <!-- 二级分类导航区域（临时替换品牌区域） -->
    <view class="category-brands-block">
      <view class="category-brands-container">
        <scroll-view
          scroll-x
          class="category-brands-scroll"
          :scroll-left="brandScrollLeft"
          @scroll="handleBrandScroll"
          @scrollend="handleBrandScrollEnd"
          show-scrollbar="false"
        >
          <view class="category-brands-pages">
            <view
              v-for="(page, pageIndex) in subTotalPages"
              :key="pageIndex"
              class="category-brands-page"
            >
              <view class="category-brands-grid">
                <view
                  v-for="(child, index) in getPageSubCats(pageIndex)"
                  :key="child.id || index"
                  class="subcat-item"
                  @click="handleSubCatClick(child)"
                >
                  <view class="subcat-icon-wrapper">
                    <image
                      class="subcat-icon"
                      :src="resolveSubCatIcon(child, currentCat)"
                      mode="aspectFit"
                      lazy-load
                      @error="(e)=>console.warn('[CategoryDetail] subcat icon error', child?.id, child?.name, resolveSubCatIcon(child, currentCat), e)"
                    />
                  </view>
                  <text class="subcat-name">{{ child.name }}</text>
                </view>
              </view>
            </view>
          </view>
        </scroll-view>

        <!-- 分页指示器：仅在总页数 > 1 时显示 -->
        <view
          v-if="subTotalPages > 1"
          class="category-brands-indicators"
          :style="{ '--total-pages': subTotalPages }"
        >
          <view
            v-for="(page, index) in subTotalPages"
            :key="index"
            class="category-brands-indicator"
            :class="{ 'category-brands-indicator-active': index === brandCurrentPage }"
          ></view>
        </view>
      </view>
    </view>

    <!-- 搜索栏 -->
    <view class="category-search-block">
      <view class="category-search-container">
        <view class="category-search-input-wrapper">
          <image
            src="/static/icons/search.png"
            class="category-search-icon"
            mode="aspectFit"
          />
          <input
            v-model="searchKeyword"
            class="category-search-input"
            placeholder="iphone17 por"
            @confirm="handleSearch"
          />
        </view>
        <view class="category-search-btn" @click="handleSearch">
          <text class="category-search-btn-text">搜索</text>
        </view>
      </view>
    </view>

    <!-- 上新区块 -->
    <NewArrivalsBlock
      :products="newArrivalsProducts"
      background-image="/static/category/new-arrivals-bg.png"
      title-image="/static/category/new-arrivals-title.png"
      :title-reserve-range="[50, 70]"
      :bottom-reserve-range="[15, 25]"
    />

    <!-- 热租区块 -->
    <HotRentBlock
      :row1-products="hotRentRow1Products"
      :row2-products="hotRentRow2Products"
      :row3-products="hotRentRow3Products"
      background-image="/static/category/hot-rentals-bg.png"
      title-image="/static/category/hot-rentals-title.png"
      :title-reserve-range="[50, 70]"
      :bottom-reserve-range="[15, 25]"
    />

    <!-- 更多推荐区块 -->
    <MoreRecommendBlock
      :items="moreRecoList"
      :loading="moreRecoLoading"
      :finished="moreRecoFinished"
      title-image="/static/category/more-recommend-title.png"
      @item-click="handleMoreRecoItemClick"
    />

  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { onReachBottom, onPageScroll } from "@dcloudio/uni-app";
import { navigateTo } from "@/utils/router";
import NewArrivalsBlock from "@/components/blocks/category/NewArrivalsBlock.vue";
import HotRentBlock from "@/components/blocks/category/HotRentBlock.vue";
import MoreRecommendBlock from "@/components/blocks/category/MoreRecommendBlock.vue";
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { getMoreSpuList } from "@/services/product";
import { getCategoryList } from "@/services/category";
import { useCategoryStore } from "@/store/category";

// 分类 store
const categoryStore = useCategoryStore();

// 从路由参数获取分类类型
const categoryType = ref("mobile");
const pageTitle = ref("手机数码");
// 当前一级分类ID（用于更多推荐接口）
const currentCid = ref('');
// 当前一级分类对象（用于图标 fallback）
const currentCat = ref(null);

// 二级分类数据源（临时替换品牌区域）
const subCats = ref([]);
// activeChildId 仅用于 loadMoreRecommend 的数据筛选，不再用于UI选中态
const activeChildId = ref('');

// 导航栏内容高度（可配置）
const navH = 56;

// 搜索关键词
const searchKeyword = ref("");

// 品牌列表（使用 phone 目录下的图片，复制一页用于测试轮播，后续从后端获取）
const brands = ref([
  {
    id: 1,
    name: "Apple",
    nameCn: "Apple",
    icon: "/static/brands/phone/apple.png",
  },
  {
    id: 2,
    name: "Huawei",
    nameCn: "华为",
    icon: "/static/brands/phone/huawei.png",
  },
  {
    id: 3,
    name: "Samsung",
    nameCn: "三星",
    icon: "/static/brands/phone/samsung.png",
  },
  {
    id: 4,
    name: "Vivo",
    nameCn: "vivo",
    icon: "/static/brands/phone/vivo.png",
  },
  {
    id: 5,
    name: "Oppo",
    nameCn: "oppo",
    icon: "/static/brands/phone/oppo.png",
  },
  {
    id: 6,
    name: "Meizu",
    nameCn: "魅族",
    icon: "/static/brands/phone/meizu.png",
  },
  {
    id: 7,
    name: "Xiaomi",
    nameCn: "小米",
    icon: "/static/brands/phone/xiaomi.png",
  },
  {
    id: 8,
    name: "Honor",
    nameCn: "荣耀",
    icon: "/static/brands/phone/honor.png",
  },
  {
    id: 9,
    name: "Redmi",
    nameCn: "红米",
    icon: "/static/brands/phone/redmi.png",
  },
  {
    id: 10,
    name: "iQOO",
    nameCn: "一加",
    icon: "/static/brands/phone/iqoo.png",
  },
  // 第二页（复制第一页用于测试轮播）
  {
    id: 11,
    name: "Apple",
    nameCn: "Apple",
    icon: "/static/brands/phone/apple.png",
  },
  {
    id: 12,
    name: "Huawei",
    nameCn: "华为",
    icon: "/static/brands/phone/huawei.png",
  },
  {
    id: 13,
    name: "Samsung",
    nameCn: "三星",
    icon: "/static/brands/phone/samsung.png",
  },
  {
    id: 14,
    name: "Vivo",
    nameCn: "vivo",
    icon: "/static/brands/phone/vivo.png",
  },
  {
    id: 15,
    name: "Oppo",
    nameCn: "oppo",
    icon: "/static/brands/phone/oppo.png",
  },
  {
    id: 16,
    name: "Meizu",
    nameCn: "魅族",
    icon: "/static/brands/phone/meizu.png",
  },
  {
    id: 17,
    name: "Xiaomi",
    nameCn: "小米",
    icon: "/static/brands/phone/xiaomi.png",
  },
  {
    id: 18,
    name: "Honor",
    nameCn: "荣耀",
    icon: "/static/brands/phone/honor.png",
  },
  {
    id: 19,
    name: "Redmi",
    nameCn: "红米",
    icon: "/static/brands/phone/redmi.png",
  },
  {
    id: 20,
    name: "iQOO",
    nameCn: "一加",
    icon: "/static/brands/phone/iqoo.png",
  },
]);

// 二级分类轮播相关（每页显示10个，2行5列）
const brandItemsPerPage = 10;
const brandCurrentPage = ref(0);
const brandScrollLeft = ref(0);
let brandPageWidth = 0;

// 计算二级分类总页数
const subTotalPages = computed(() => {
  return Math.ceil(subCats.value.length / brandItemsPerPage);
});

// 获取指定页的二级分类列表
const getPageSubCats = (pageIndex) => {
  const start = pageIndex * brandItemsPerPage;
  const end = start + brandItemsPerPage;
  return subCats.value.slice(start, end);
};

// 计算每页宽度
const calculateBrandPageWidth = () => {
  const systemInfo = uni.getSystemInfoSync();
  const screenWidth = systemInfo.windowWidth;
  // 外层padding: category-brands-block 的左右padding (16px * 2)
  // 内层padding: category-brands-container 的左右padding (16px * 2)
  const outerPadding = 16 * 2;
  const innerPadding = 16 * 2;
  brandPageWidth = screenWidth - outerPadding - innerPadding;
  return brandPageWidth;
};

// 处理品牌滑动事件
const handleBrandScroll = (e) => {
  const scrollLeftValue = e.detail.scrollLeft;
  if (brandPageWidth === 0) {
    calculateBrandPageWidth();
  }

  // 根据滑动位置计算当前页
  const newPage = Math.round(scrollLeftValue / brandPageWidth);
  if (
    newPage !== brandCurrentPage.value &&
    newPage >= 0 &&
    newPage < subTotalPages.value
  ) {
    brandCurrentPage.value = newPage;
  }
};

// 处理品牌滑动结束事件，实现自动翻页
const handleBrandScrollEnd = (e) => {
  const scrollLeftValue = e.detail.scrollLeft;
  if (brandPageWidth === 0) {
    calculateBrandPageWidth();
  }

  // 计算当前滑动位置对应的小数页数
  const currentScrollPage = scrollLeftValue / brandPageWidth;

  // 计算目标页（四舍五入）
  const targetPage = Math.round(currentScrollPage);

  // 计算小数部分，判断是否超过50%
  const remainder = currentScrollPage % 1;

  // 判断逻辑：超过50%就翻到下一页，否则回到上一页
  if (remainder >= 0.5) {
    // 超过或等于50% → 滑到下一页
    const nextPage = Math.min(targetPage, subTotalPages.value - 1);
    brandScrollLeft.value = nextPage * brandPageWidth;
    brandCurrentPage.value = nextPage;
  } else {
    // 小于50% → 滑回上一页
    const prevPage = Math.max(targetPage, 0);
    brandScrollLeft.value = prevPage * brandPageWidth;
    brandCurrentPage.value = prevPage;
  }
};

// 上新区块商品列表（mock 数据）
const newArrivalsProducts = ref([
  {
    id: 1,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 2,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 3,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 4,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 5,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 6,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
]);

// 热租区块第一排商品列表（mock 数据）
const hotRentRow1Products = ref([
  {
    id: 101,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 102,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 103,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 104,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 105,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
]);

// 热租区块第二排商品列表（mock 数据）
const hotRentRow2Products = ref([
  {
    id: 201,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 202,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 203,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 204,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 205,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 206,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
]);

// 热租区块第三排商品列表（mock 数据）
const hotRentRow3Products = ref([
  {
    id: 301,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 302,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 303,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 304,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 305,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
  {
    id: 306,
    image: "https://img.yzcdn.cn/vant/ipad.jpeg",
    title: "iPhone17 POR 215G",
    price: "¥5.21/天",
  },
]);




// 更多推荐区块数据
const moreRecoList = ref([]);
const moreRecoLoading = ref(false);
const moreRecoFinished = ref(false);
const moreRecoPage = ref(1);
const moreRecoPageSize = 10; // 每页数量
const moreRecoTotal = ref(0); // 总记录数

// 从接口响应中提取商品列表（兼容多种返回结构）
const extractProductList = (res) => {
  if (!res || typeof res !== "object") return [];
  
  // 尝试多种可能的返回结构
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.list)) return res.list;
  if (Array.isArray(res.rows)) return res.rows;
  if (Array.isArray(res.data)) return res.data;
  if (res.data && Array.isArray(res.data.list)) return res.data.list;
  if (res.data && Array.isArray(res.data.rows)) return res.data.rows;
  
  return [];
};

/**
 * 格式化价格（将数字转为 "¥ XX.XX/天" 格式）
 * @param {number|string|null|undefined} value - 价格值
 * @returns {string} 格式化后的价格字符串
 */
const formatPrice = (value) => {
  if (value == null) return '';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (!Number.isFinite(num) || num < 0) return '';
  return `¥ ${num.toFixed(2)}/天`;
};

// 统一字段映射：将接口返回的数据映射为组件需要的格式
// 使用 ?? (nullish coalescing) 确保不覆盖已有字段，只在字段缺失时才补齐
const normalizeRecommendList = (list, page = 1) => {
  if (!Array.isArray(list)) return [];
  
  return list.map((item, idx) => {
    // 确保 id 稳定且唯一：优先使用后端 id，否则使用 page-index 组合
    // 禁止使用 Math.random/Date.now 作为 id fallback（避免渲染复用混乱）
    const stableId = item.id ?? item.productId ?? item.product_id ?? item.skuId ?? `mock-${page}-${idx}`;
    
    // image：优先使用后端 mainImage，然后按优先级兜底
    const image = item.mainImage ?? item.image ?? item.imageUrl ?? item.img ?? item.picture ?? item.cover ?? item.coverUrl ?? item.pic ?? item.mainPic ?? "https://img.yzcdn.cn/vant/cat.jpeg";
    
    // title：保留原 title，如果没有再用 name/goodsName 等，再不行用 fallback(带序号)
    const title = item.title ?? item.name ?? item.goodsName ?? item.productName ?? item.product_name ?? `更多推荐商品 ${page}-${idx + 1}`;
    
    // 价格处理：优先读取 dailyRent（接口返回的主要字段），然后兼容其他字段
    const dailyRent = item.dailyRent ?? item.dayRent ?? item.daily_rent;
    const originalPrice = item.originalPrice ?? item.originPrice ?? item.original_price;
    
    // 格式化 dailyRent 为价格字符串
    let price = '';
    if (dailyRent != null) {
      const formatted = formatPrice(dailyRent);
      if (formatted) {
        price = formatted;
      }
    }
    
    // 如果 dailyRent 格式化失败，使用兼容字段链（保持向后兼容）
    if (!price) {
      price = item.price ?? item.rentPrice ?? item.dayPrice ?? item.priceText ?? item.price_text ?? item.rentalPrice ?? '';
    }
    
    // 如果所有价格字段都为空，显示"暂无报价"
    if (!price) {
      price = '暂无报价';
    }
    
    // 格式化原价（可选字段，用于划线原价展示）
    const originPrice = originalPrice != null ? formatPrice(originalPrice) : '';
    
    return {
      id: String(stableId),
      image,
      title,
      price,
      originPrice, // 新增字段，用于可选展示划线原价
    };
  });
};

// 生成 mock 数据（兜底用）
// 保证"标题里绝不带价格"，并且 title/price 都能明显区分
const generateMockRecommendList = (count, page = 1) => {
  const mockImages = [
    "https://img.yzcdn.cn/vant/ipad.jpeg",
    "https://img.yzcdn.cn/vant/cat.jpeg",
    "https://img.yzcdn.cn/vant/ipad.jpeg",
    "https://img.yzcdn.cn/vant/cat.jpeg",
  ];
  
  // 商品标题模板：只写商品描述，不出现 "¥/天"
  const titleTemplates = [
    "iPhone 17 Pro 256GB 全新未拆封",
    "华为 Mate 60 Pro 512GB 官方正品",
    "iPad Pro 12.9英寸 M2芯片",
    "MacBook Pro 14英寸 M3 Max 32GB",
    "AirPods Pro 2 降噪耳机",
    "Apple Watch Series 9 GPS版 45mm",
    "Sony WH-1000XM5 头戴式降噪耳机",
    "Nintendo Switch OLED 日版",
    "DJI Mini 4 Pro 无人机 4K航拍",
    "佳能 EOS R6 Mark II 全画幅微单",
    "小米 14 Ultra 徕卡影像 16GB+512GB",
    "OPPO Find X7 Ultra 双潜望长焦",
    "vivo X100 Pro 蔡司影像 天玑9300",
    "荣耀 Magic6 Pro 骁龙8 Gen3 旗舰",
    "一加 12 哈苏影像 24GB+1TB",
    "Redmi K70 Pro 电竞手机",
    "Samsung Galaxy S24 Ultra 1TB",
    "联想拯救者 Y9000P 游戏本 RTX4060",
    "ROG 玩家国度 幻16 2024款",
    "戴尔 XPS 13 Plus 超薄商务本",
  ];
  
  // 使用 page 和 index 生成稳定的 id，确保同一页的数据 id 稳定
  return Array.from({ length: count }, (_, i) => {
    const globalIndex = (page - 1) * count + i;
    const titleIndex = globalIndex % titleTemplates.length;
    
    // 价格公式：线性递增 + 上限兜底（跨页不回绕、不重复）
    // 0.37 可保持价格差异明显（每个商品都不同）
    // 39.9 作为上限避免价格无限变大（更贴近租赁场景）
    // 该公式保证：第 2 页价格不会回到第 1 页区间
    const raw = 3.2 + globalIndex * 0.37;
    const capped = Math.min(raw, 39.9);
    const price = `¥${capped.toFixed(2)}/天`;
    
    // title 建议也包含序号，避免肉眼觉得像
    const title = `${titleTemplates[titleIndex]} #${globalIndex + 1}`;
    
    return {
      id: `mock-${page}-${i}`,
      image: mockImages[globalIndex % mockImages.length],
      title,
      price,
    };
  });
};

// 加载更多推荐商品（使用 getMoreSpuList 接口，支持无限下拉）
const loadMoreRecommend = async () => {
  // 防并发和已完成判断
  if (moreRecoLoading.value || moreRecoFinished.value) return;
  
  moreRecoLoading.value = true;
  
  try {
    // 确定 categoryId：优先使用 activeChildId（二级分类），否则使用 currentCid（一级分类）
    const categoryId = Number(activeChildId.value || currentCid.value || 0) || undefined;
    
    // 调用新接口
    const res = await getMoreSpuList({
      categoryId,
      pageNum: moreRecoPage.value,
      pageSize: moreRecoPageSize,
      status: 1
    });
    
    // 解析响应：{ code, msg, data: { total, rows } }
    if (res && res.code === 200 && res.data) {
      const rows = res.data.rows || [];
      const total = Number(res.data.total || 0);
      moreRecoTotal.value = total;
      
      // 字段映射（使用 normalizeRecommendList 统一格式）
      const normalizedList = normalizeRecommendList(rows, moreRecoPage.value);
      
      // 追加或重置数据
      if (moreRecoPage.value === 1) {
        moreRecoList.value = normalizedList;
      } else {
        moreRecoList.value.push(...normalizedList);
      }
      
      // 判断是否还有更多数据
      if (rows.length < moreRecoPageSize || (total > 0 && moreRecoList.value.length >= total)) {
        moreRecoFinished.value = true;
      } else {
        moreRecoPage.value += 1;
      }
    } else {
      console.warn('[loadMoreRecommend] 接口返回格式异常', res);
      // 接口异常时标记结束，避免无限重试
      moreRecoFinished.value = true;
    }
  } catch (error) {
    console.error("加载更多推荐失败", error);
    uni.showToast({
      title: '加载失败，请稍后重试',
      icon: 'none',
      duration: 2000
    });
    // 失败时不标记结束，允许用户重试
  } finally {
    moreRecoLoading.value = false;
  }
};

// 处理更多推荐商品点击（跳转到商品详情页）
const handleMoreRecoItemClick = (item) => {
  if (!item || !item.id) {
    console.warn('[CategoryDetail] 商品数据无效', item);
    return;
  }
  
  // 跳转到商品详情页
  navigateTo('/pages-sub/trade/product/detail', {
    id: String(item.id),
    image: item.image || ''
  });
};

// 页面触底加载更多（小程序）
onReachBottom(() => {
  loadMoreRecommend();
});

// H5 触底加载兜底（使用 onPageScroll + 接近底部阈值）
// #ifdef H5
// 节流函数（最小实现，不依赖 utils）
function throttle(fn, wait = 200) {
  let last = 0;
  let timer = null;
  return function (...args) {
    const now = Date.now();
    const remain = wait - (now - last);
    if (remain <= 0) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      last = now;
      fn.apply(this, args);
    } else if (!timer) {
      timer = setTimeout(() => {
        timer = null;
        last = Date.now();
        fn.apply(this, args);
      }, remain);
    }
  };
}

const tryLoadMoreH5 = throttle(() => {
  // 计算距离底部（H5 可用 window/document）
  const docEl = document.documentElement;
  const body = document.body;
  const scrollTop = window.pageYOffset || docEl.scrollTop || body.scrollTop || 0;
  const clientHeight = docEl.clientHeight || window.innerHeight || 0;
  const scrollHeight = docEl.scrollHeight || body.scrollHeight || 0;
  const distance = scrollHeight - (scrollTop + clientHeight);

  // 阈值：200px（接近底部时触发）
  if (distance < 200) {
    loadMoreRecommend();
  }
}, 200);

onPageScroll(() => {
  tryLoadMoreH5();
});
// #endif

/**
 * 安全解码（兼容"已经是中文"与"编码串"两种，以及双重编码）
 * @param {string} str - 待解码字符串
 * @returns {string} 解码后的字符串
 */
function safeDecode(str) {
  if (!str) return '';
  try {
    let decoded = decodeURIComponent(str);
    // 如果解码后仍包含 %xx（可能是双重编码），再解码一次
    if (/%[0-9A-Fa-f]{2}/.test(decoded)) {
      try {
        decoded = decodeURIComponent(decoded);
      } catch (e) {
        // 第二次解码失败，返回第一次解码结果
      }
    }
    return decoded;
  } catch (e) {
    // 解码失败，返回原字符串（可能是已经是中文）
    return str;
  }
}

/**
 * 初始化当前分类和二级分类列表
 * 统一处理 cid/type 参数，确保始终有二级分类显示
 */
const initCategoryData = async (options) => {
  // 读取参数
  const cidStr = options?.cid ? String(options.cid) : '';
  const typeStr = options?.type ? String(options.type) : '';
  
  // 解码路由传入的 name（优先使用，确保标题与首页点击一致）
  const rawName = options?.name || '';
  const routeName = safeDecode(String(rawName));
  
  // 判断是否有明确的标题来源（cid 或 name），用于禁用 typeMap 写标题
  const hasCid = !!cidStr;
  const hasRouteName = !!routeName;
  const hasExplicitTitle = hasCid || hasRouteName;
  
  // 确保标题最早用 routeName 一次到位，避免标题跳变
  if (routeName) {
    pageTitle.value = routeName;
  }
  
  console.log('[CategoryDetail] options:', JSON.stringify(options, null, 2));
  
  // 确保分类树存在：不依赖 hasTree()，直接用 length 判断
  let tree = categoryStore.categoryTree;
  if (!Array.isArray(tree) || tree.length === 0) {
    console.log('[CategoryDetail] store 为空，兜底请求分类接口...');
    try {
      const res = await getCategoryList({ type: 1, __trace: 'DETAIL_fallback' });
      if (res && res.code === 200 && Array.isArray(res.data)) {
        categoryStore.setCategoryTree(res.data);
        tree = res.data;
      } else {
        console.warn('[CategoryDetail] 接口返回格式异常', res);
      }
    } catch (error) {
      console.error('[CategoryDetail] 兜底请求分类接口失败', error);
    }
  }
  
  // 获取当前分类节点
  let current = null;
  
  if (cidStr) {
    // 有 cid：统一用字符串查找（接口 id 是字符串）
    current = categoryStore.getCategoryById(cidStr);
  } else {
    // 没有 cid：取第一个一级分类（兜底）
    if (tree && tree.length > 0) {
      current = tree[0];
      console.log('[CategoryDetail] 无 cid，使用第一个一级分类:', current?.id, current?.name);
    }
  }
  
  // 统一赋值
  if (current) {
    currentCat.value = current;
    currentCid.value = String(current?.id || '');
    // 标题优先级：路由传入的 name（解码后） > store 的 current.name > 默认值
    // 这样无论后端开不开，标题都和首页点击一致
    pageTitle.value = routeName || current?.name || '分类';
    
    const children = Array.isArray(current?.children) ? current.children : [];
    subCats.value = children;
    
    console.log('[CategoryDetail] current: id,name,childrenLen', {
      id: current.id,
      name: current.name,
      childrenLen: children.length
    });
    console.log('[CategoryDetail] FINAL subCats len:', children.length);
    
    // 不设置默认选中，让用户手动选择二级分类
    
    // 打印第一页数据
    const firstPage = getPageSubCats(0);
    console.log('[CategoryDetail] FINAL firstPage len:', firstPage.length);
  } else {
    console.warn('[CategoryDetail] 未找到分类节点', { cidStr, typeStr, treeLength: tree?.length });
    subCats.value = [];
    // 标题优先级：路由传入的 name（解码后） > 默认值
    pageTitle.value = routeName || '分类';
    currentCid.value = '';
  }
};

// 初始化页面
onMounted(async () => {
  console.log('[CategoryDetail] onMounted 触发');
  
  // 获取路由参数
  try {
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    const options = currentPage.options || {};
    
    // Phase A-1: 打印路由参数
    console.log('[CategoryDetail] route 参数完整打印:', JSON.stringify(options, null, 2));
    console.log('[CategoryDetail] pagePath:', currentPage.route);
    
    // A. 路由参数（必须）
    console.log('[SubCats] route options:', options);
    
    // 统一初始化分类数据
    await initCategoryData(options);
    
    // 兼容旧的 type 参数逻辑（已废弃，但保留兼容）
    // 只有在没有 cid 且没有 name 的情况下才允许 typeMap 生效，避免标题跳变
    const rawName = options?.name || '';
    const routeName = safeDecode(String(rawName));
    const hasCid = !!options?.cid;
    const hasName = !!routeName;
    
    if (options?.type && !hasCid && !hasName) {
      const titleMap = {
        mobile: "手机数码",
        computer: "电脑外设",
        tablet: "平板影视",
        wearable: "智能穿戴",
        camera: "摄影航拍",
        gaming: "游戏电竞",
        office: "办公用品",
        home: "家具家电",
      };
      // 只有在没有明确标题来源时才使用 type 映射
      if (!pageTitle.value || pageTitle.value === '分类') {
        pageTitle.value = titleMap[options.type] || "分类";
      }
    }
    
    // 旧代码已移除，统一使用 initCategoryData
  } catch (error) {
    console.error('[CategoryDetail] 获取路由参数失败', error);
    subCats.value = [];
  }
  
  // 初始化时计算品牌每页宽度（复用给二级分类）
  calculateBrandPageWidth();
  
  // 加载更多推荐数据
  loadMoreRecommend();
});

// 解析二级分类图标（icon 为 null 时使用本地映射）
// 本地图标解析：不使用后端 child.icon（为 null），永远返回本地静态图标
const resolveSubCatIcon = (child, current) => {
  const childName = child?.name ? String(child.name) : '';
  const parentName = current?.name ? String(current.name) : '';

  const pick = (name) => {
    if (!name) return '';
    const lowerName = name.toLowerCase();
    if (lowerName.includes('手机') || lowerName.includes('数码') || lowerName.includes('配件') || lowerName.includes('影音')) return '/static/home/phone.png';
    if (lowerName.includes('电脑') || lowerName.includes('外设')) return '/static/home/pc.png';
    if (lowerName.includes('平板') || lowerName.includes('影视') || lowerName.includes('投影') || lowerName.includes('播放')) return '/static/home/tabletMovies.png';
    if (lowerName.includes('穿戴') || lowerName.includes('手表') || lowerName.includes('手环') || lowerName.includes('眼镜') || lowerName.includes('健康')) return '/static/home/watch.png';
    if (lowerName.includes('摄影') || lowerName.includes('航拍') || lowerName.includes('相机') || lowerName.includes('镜头')) return '/static/home/camera.png';
    if (lowerName.includes('游戏') || lowerName.includes('电竞') || lowerName.includes('主机') || lowerName.includes('vr')) return '/static/home/game.png';
    if (lowerName.includes('办公') || lowerName.includes('文具') || lowerName.includes('打印') || lowerName.includes('会议')) return '/static/home/office.png';
    if (lowerName.includes('家居') || lowerName.includes('家电') || lowerName.includes('生活') || lowerName.includes('厨房') || lowerName.includes('清洁')) return '/static/home/machine.png';
    return '';
  };

  return pick(childName) || pick(parentName) || '/static/home/phone.png';
};

// 处理二级分类点击（直接跳转到商品列表页，不再维护选中态）
const handleSubCatClick = (child) => {
  if (!child || !child.id) {
    console.warn('二级分类数据无效', child);
    return;
  }
  
  // 设置 activeChildId（仅用于 loadMoreRecommend 的数据筛选，不再用于UI选中态）
  activeChildId.value = String(child.id || '');
  
  // 直接跳转到商品列表页
  // 注意：navigateTo 内部已 encode，这里传原始值即可
  navigateTo('/pages-sub/ops/product-list/index', {
    cid: String(child.id),
    name: child.name || ''
  })
};

// 处理品牌点击（保留，但当前模板已不使用）
const handleBrandClick = (brand) => {
  if (!brand || !brand.id) {
    console.warn('品牌数据无效', brand)
    return
  }
  
  // 跳转到品牌详情页
  const brandName = brand.nameCn || brand.name || ''
  // 确保正确编码，避免乱码
  const encodedBrandName = brandName ? encodeURIComponent(brandName) : ''
  navigateTo('/pages-sub/ops/brand/index', {
    brandId: brand.id,
    brandName: encodedBrandName
  })
};

// 处理搜索
const handleSearch = () => {
  // console.log("搜索关键词", searchKeyword.value);
  // TODO: 根据关键词搜索商品
};

// 处理商品点击
const handleProductClick = (product) => {
  navigateTo("/pages-sub/trade/product/detail", {
    id: product.id,
    image: product.image || "",
  });
};
</script>

<style lang="scss" scoped>
.category-page {
  min-height: 100vh;
  // 渐变色配置（可调整）
  // --gradient-height: 渐变结束位置（百分比或固定高度）
  // 例如：100% 表示渐变覆盖整个页面，50% 表示渐变只到页面一半
  --gradient-height: 20%;
  background: linear-gradient(180deg, #fbece0 0%, #f9f9f9 var(--gradient-height));
  padding-bottom: env(safe-area-inset-bottom, 0px);
  // 可调参数：整体上下移动（通过调整 padding-top 或 margin-top）
  // 当前设置为 0，可根据需要调整
  --page-top-shift: 0px;
  padding-top: var(--page-top-shift);
}


// 品牌选择区域（复用首页分类导航的样式和逻辑）
.category-brands-block {
  position: relative;
  z-index: 1;
  margin-bottom: var(--sp-sm, 8px);
  padding: 0 var(--sp-md, 16px);
  width: 100%;
  display: block;
  background: transparent;
}

.category-brands-container {
  position: relative;
  z-index: 1;
  background-color: #ffffff;
  border-radius: 16px;
  padding: var(--sp-lg, 24px) var(--sp-md, 16px);
  padding-bottom: var(--sp-md, 16px);
  margin: 0 auto;
  max-width: 100%;
  overflow: hidden;
  min-height: 180px;
}

.category-brands-scroll {
  width: 100%;
  white-space: nowrap;
  margin-bottom: var(--sp-md, 16px);
}

.category-brands-pages {
  display: inline-flex;
  width: max-content;
}

.category-brands-page {
  // 每页宽度 = 屏幕宽度 - 外层padding - 内层padding
  // 外层padding: category-brands-block 的左右padding (16px * 2)
  // 内层padding: category-brands-container 的左右padding (16px * 2)
  width: calc(100vw - var(--sp-md, 16px) * 4); // 减去两层padding
  flex-shrink: 0;
}

.category-brands-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr); // 2行5列，每页10个
  column-gap: var(--sp-sm, 8px);
  row-gap: var(--sp-md, 20px);
  width: 100%;
}

.category-brands-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-xs, 4px);
  cursor: pointer;
  transition: all 0.2s;
  
  &-active {
    .category-brands-icon-wrapper {
      background-color: rgba(255, 107, 53, 0.1);
      border: 2px solid #ff6b35;
    }
    
    .category-brands-label {
      color: #ff6b35;
      font-weight: 600;
    }
  }
}

.category-brands-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--c-bg-secondary, #f7f8fa);
  overflow: hidden;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.category-brands-icon {
  width: 40px;
  height: 40px;
}

.category-brands-label {
  font-size: var(--fs-xs, 12px);
  font-weight: 1000;
  color: var(--c-text-primary, #323233);
  text-align: center;
  line-height: 1.2;
}

// 二级分类导航样式（独立 class，避免样式串台）
.subcat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-xs, 4px);
  cursor: pointer;
  transition: all 0.2s;
}

.subcat-icon-wrapper {
  width: 72rpx;
  height: 72rpx;
  border-radius: 16rpx;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.6);
}

.subcat-icon {
  width: 100%;
  height: 100%;
  display: block;
}

.subcat-name {
  margin-top: 10rpx;
  font-size: 24rpx;
  line-height: 32rpx;
  color: #2b2b2b;
}

// 分页指示器
.category-brands-indicators {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--sp-xs, 4px);
  margin-top: 12rpx;
  padding-bottom: 8rpx;
  position: relative;
  z-index: 1;
}

.category-brands-indicator {
  border-radius: var(--radius-full, 9999px);
  background-color: var(--c-text-tertiary, #d7d8da);
  transition: all 0.3s ease;
  // 根据总页数动态调整大小：页数越多，小点越小
  width: calc(6px - max(0, var(--total-pages, 1) - 1) * 0.4px);
  height: calc(6px - max(0, var(--total-pages, 1) - 1) * 0.4px);
  min-width: 4px;
  min-height: 4px;

  &-active {
    // 激活状态：基础20px，页数越多越小，最小12px
    width: calc(20px - max(0, var(--total-pages, 1) - 1) * 1.5px);
    background-color: #ff6b35; // 橙色，与主题色一致
    min-width: 12px;
  }
}

// 搜索栏（与品牌容器宽度一致）
.category-search-block {
  position: relative;
  z-index: 1;
  margin-bottom: var(--sp-sm, 8px);
  margin-top: 20px; // 可调整，正值向下移动，负值向上移动
  padding: 0 var(--sp-md, 16px);
  width: 100%;
  display: block;
  background: transparent;
}

.category-search-container {
  position: relative;
  z-index: 1;
  background-color: #ffffff;
  border-radius: 24px; // 更圆一点
  padding: var(--sp-xs, 2px) var(--sp-md, 12px); // 减少上下内边距，让搜索栏更矮
  margin: 0 auto;
  max-width: 100%;
  display: flex;
  align-items: center;
  gap: var(--sp-sm, 8px);
}

.category-search-input-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  gap: var(--sp-xs, 4px);
  background-color: transparent;
  padding: 0;
}

.category-search-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  opacity: 0.6;
}

.category-search-input {
  flex: 1;
  font-size: var(--fs-sm, 14px);
  color: var(--c-text-primary, #323233);
  background-color: transparent;
  border: none;
  outline: none;
  
  &::placeholder {
    color: var(--c-text-tertiary, #c8c9cc);
  }
}

.category-search-btn {
  background-color: #ff6b35;
  border-radius: 20px; // 更圆一点，与容器圆角协调
  padding: var(--sp-sm, 8px) var(--sp-lg, 24px); // 增大按钮尺寸
  cursor: pointer;
  flex-shrink: 0;
  min-height: 24px; // 增加按钮高度
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-search-btn-text {
  font-size: var(--fs-sm, 18px);
  color: #ffffff;
  font-weight: 500;
  white-space: nowrap;
}

// 区块通用样式
.category-section {
  margin-bottom: var(--sp-md, 16px);
}

.category-section-title {
  padding: var(--sp-md, 16px);
  padding-bottom: var(--sp-sm, 8px);
}

.category-section-title-text {
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  text-align: center;
}

// 背景图容器（新品上市、热租榜）- 宽度与搜索栏一致
.category-section-bg-wrapper {
  position: relative;
  width: 100%;
  padding: 0 var(--sp-md, 16px); // 与搜索栏的 padding 一致
  margin: 0;
  margin-top: -10px; // 可调整，负值向上移动，正值向下移动
  border-radius: 16px;
  overflow: hidden;
  // 背景图容器高度自适应内容，确保商品卡片完全在背景图内
  min-height: 200px; // 设置最小高度，确保能覆盖标题和商品卡片
}

.category-section-bg {
  position: absolute;
  top: 0px; // 可调整，负值向上移动，正值向下移动
  left: 10px; // 可调整，负值向左移动，正值向右移动
  width: 95%;
  height: 100%; // 高度100%，完全覆盖容器
  z-index: 0;
  object-fit: contain; // 改为 contain，避免背景图被裁剪，完整显示
  // 确保背景图覆盖整个容器
  min-height: 100%;
  // 如果需要调整背景图的显示位置，可以使用 object-position
  // object-position: center top; // 可调整，如 center top, center center, left top 等
}

// 标题贴图容器（层级与商品列表一致）
.category-section-title-wrapper {
  position: absolute; // 改为绝对定位，确保显示在背景图上方
  // 可调整位置参数（默认值，会根据屏幕尺寸自动调整）
  --title-top: 40px; // 距离顶部（可调整，增大值向下移动）
  --title-left-offset: 0px; // 水平偏移（负值向左，正值向右）
  top: var(--title-top);
  left: calc(50% + var(--title-left-offset));
  transform: translateX(-50%); // 水平居中
  z-index: 10; // 提高层级，确保在商品列表上方
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  box-sizing: border-box;
  pointer-events: none; // 不阻挡点击事件
}

.category-section-title-img {
  // 可调整尺寸参数（默认值，会根据屏幕尺寸自动调整）
  --title-max-width: 250px; // 最大宽度
  --title-min-width: 150px; // 最小宽度
  max-width: var(--title-max-width);
  min-width: var(--title-min-width);
  width: auto;
  height: auto;
  display: block;
}

// 响应式适配：小屏手机（≤375px）
@media (max-width: 375px) {
  .category-section-title-wrapper {
    --title-top: 30px; // 小屏上移一点
  }
  .category-section-title-img {
    --title-max-width: 200px;
    --title-min-width: 120px;
  }
}

// 响应式适配：中等屏幕（376px - 414px）
@media (min-width: 376px) and (max-width: 414px) {
  .category-section-title-wrapper {
    --title-top: 35px;
  }
  .category-section-title-img {
    --title-max-width: 220px;
    --title-min-width: 130px;
  }
}

// 响应式适配：大屏手机（415px - 767px）
@media (min-width: 415px) and (max-width: 767px) {
  .category-section-title-wrapper {
    --title-top: 45px;
  }
  .category-section-title-img {
    --title-max-width: 280px;
    --title-min-width: 170px;
  }
}

// 响应式适配：平板（≥768px）
@media (min-width: 768px) {
  .category-section-title-wrapper {
    --title-top: 50px;
  }
  .category-section-title-img {
    --title-max-width: 320px;
    --title-min-width: 200px;
  }
}

// 横向滚动商品列表（新品上市、热租榜）
.category-section-scroll {
  position: relative;
  z-index: 1;
  width: 100%;
  white-space: nowrap;
  // 可调整位置参数
  --scroll-padding-top: var(--sp-md, 80px);
  --scroll-padding-bottom: var(--sp-md, 36px);
  --scroll-padding-left: var(--sp-md, 10px);
  --scroll-padding-right: var(--sp-md, 16px);
  padding: var(--scroll-padding-top) var(--scroll-padding-right) var(--scroll-padding-bottom) var(--scroll-padding-left);
  // 如果需要整体上下移动，可以使用 margin-top
  // margin-top: 20px; // 可调整，正值向下，负值向上
}

.category-section-cards {
  display: inline-flex;
  gap: var(--sp-sm, 8px);
}

// 商品卡片（复用首页热榜样式，尺寸缩小以适应背景图）
.category-section-card {
  // 可调整尺寸参数（默认值，会根据屏幕尺寸自动调整）
  --card-width-ratio: 2.8; // 宽度比例（数值越小卡片越宽，如 2.5、2.8、3.0）
  flex: 0 0 calc((100vw - var(--sp-md, 16px) * 4 - var(--sp-sm, 8px)) / var(--card-width-ratio));
  width: calc((100vw - var(--sp-md, 16px) * 4 - var(--sp-sm, 8px)) / var(--card-width-ratio));
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: var(--sp-sm, 8px);
  transform: translateZ(0);
  -webkit-transform: translateZ(0);
  position: relative;
  cursor: pointer;
}

.category-section-card-image {
  // 可调整高度参数（默认值，会根据屏幕尺寸自动调整）
  --card-image-height: 120px; // 图片高度（可调整，如 100px、120px、150px）
  width: 100%;
  height: var(--card-image-height);
  min-height: var(--card-image-height);
  display: block;
  object-fit: cover;
  background-color: #f5f5f5;
}

// 响应式适配：小屏手机（≤375px）
@media (max-width: 375px) {
  .category-section-card {
    --card-width-ratio: 2.5; // 小屏卡片更宽一点
  }
  .category-section-card-image {
    --card-image-height: 100px; // 小屏图片更矮
  }
}

// 响应式适配：中等屏幕（376px - 414px）
@media (min-width: 376px) and (max-width: 414px) {
  .category-section-card {
    --card-width-ratio: 2.7;
  }
  .category-section-card-image {
    --card-image-height: 110px;
  }
}

// 响应式适配：大屏手机（415px - 767px）
@media (min-width: 415px) and (max-width: 767px) {
  .category-section-card {
    --card-width-ratio: 2.9; // 大屏卡片稍窄
  }
  .category-section-card-image {
    --card-image-height: 130px; // 大屏图片更高
  }
}

// 响应式适配：平板（≥768px）
@media (min-width: 768px) {
  .category-section-card {
    --card-width-ratio: 3.2; // 平板卡片更窄，显示更多卡片
  }
  .category-section-card-image {
    --card-image-height: 150px; // 平板图片更高
  }
}

.category-section-card-info {
  padding: var(--sp-xs, 4px) var(--sp-sm, 8px) var(--sp-sm, 8px);
}

.category-section-card-title {
  font-size: var(--fs-xs, 12px);
  color: var(--c-text-primary, #323233);
  line-height: 1.4;
  display: block; // 改为单行显示
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap; // 单行，超出显示省略号
  width: 100%;
}

.category-section-card-price-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  margin-top: 2px;
}

.category-section-card-price {
  font-size: var(--fs-base, 16px);
  color: #ff6b35;
  font-weight: var(--fw-bold, 700);
}

.category-section-card-origin {
  font-size: var(--fs-xs, 12px);
  color: var(--c-text-secondary, #969799);
  text-decoration: line-through;
}

// 热租榜单背景图容器（更窄）
.hot-rentals-bg-wrapper {
  padding: 0 var(--sp-xl, 32px); // 增加左右 padding，让容器更窄
  // 背景图已改为使用 <image> 标签，不再使用 CSS background-image
  // 修复：让容器高度由内容自动撑开
  position: relative; // 确保定位上下文
  height: auto; // 覆盖父类的 min-height，让容器由内容撑开
  min-height: 280px; // 设置合理的最小高度，确保能覆盖标题+三排内容
  overflow: hidden; // 确保圆角裁切正常
  border-radius: 16px; // 保持圆角（继承父类，但显式声明更安全）
}

// 热租榜单背景图：确保完全覆盖容器高度
.hot-rentals-bg-wrapper .category-section-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  object-fit: cover; // 使用 cover 确保背景图完全覆盖容器
}

// 热租榜单背景图（已改为容器背景，此样式保留但不使用）
// 注意：热租榜单背景图已改为 .hot-rentals-bg-wrapper 的 background-image
.category-section-bg-full {
  left: 10px; // 与上新区一致
  width: 95%; // 与上新区一致
  object-fit: contain; // 不裁剪，完整显示
}

// 热租榜单标题贴图顶部居中
.category-section-title-top {
  --title-top: 20px; // 距离顶部较小值
}

// 热租榜单三排商品列表容器
.hot-rentals-rows {
  position: relative;
  z-index: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--sp-xs, 8px); // 每排之间间距小一点
  padding: var(--sp-md, 80px) var(--sp-md, 10px) var(--sp-md, 16px); // 顶部留出标题空间
}

// 每排横向滚动容器
.hot-rentals-row-scroll {
  position: relative;
  z-index: 1;
  width: 100%;
  white-space: nowrap;
}

// 每排商品卡片容器
.hot-rentals-row-cards {
  display: inline-flex;
  gap: var(--sp-sm, 8px);
}

// 热租榜单按行覆盖卡片宽度比例
// 第一排：更大卡片，显示约3.x张
.hot-rentals-row--big .category-section-card {
  --card-width-ratio: 3.3; // 默认：约3.3张
}

// 第二、三排：更小卡片，显示约4.x张
.hot-rentals-row--small .category-section-card {
  --card-width-ratio: 4.3; // 默认：约4.2张
}

// 响应式适配：小屏手机（≤375px）
@media (max-width: 375px) {
  .hot-rentals-row--big .category-section-card {
    --card-width-ratio: 2.1; // 小屏：约3.5张
  }
  .hot-rentals-row--small .category-section-card {
    --card-width-ratio: 3.0; // 小屏：约4.5张
  }
}

// 响应式适配：中等屏幕（376px - 414px）
@media (min-width: 376px) and (max-width: 414px) {
  .hot-rentals-row--big .category-section-card {
    --card-width-ratio: 2.2; // 中屏：约3.4张
  }
  .hot-rentals-row--small .category-section-card {
    --card-width-ratio: 3.1; // 中屏：约4.4张
  }
}

// 响应式适配：大屏手机（415px - 767px）
@media (min-width: 415px) and (max-width: 767px) {
  .hot-rentals-row--big .category-section-card {
    --card-width-ratio: 3.8; // 大屏：约3.2张
  }
  .hot-rentals-row--small .category-section-card {
    --card-width-ratio: 4.4; // 大屏：约4.1张
  }
}

// 响应式适配：平板（≥768px）
@media (min-width: 768px) {
  .hot-rentals-row--big .category-section-card {
    --card-width-ratio: 2.6; // 平板：约3.0张
  }
  .hot-rentals-row--small .category-section-card {
    --card-width-ratio: 3.6; // 平板：约3.9张
  }
}

</style>
