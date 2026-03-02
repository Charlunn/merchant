/** * 首页 Hero 区块组件 *
职责：展示首页顶部区域（背景图、定位、搜索、扫码入口） * 使用者：首页 */
<template>
  <view class="home-hero">
    <!-- 背景层：从顶部开始铺满 -->
    <image
      class="home-hero-bg"
      :src="heroBackground"
      mode="widthFix"
      :style="{ top: bgTopOffset + 'px' }"
    />

    <!-- :style="{
        backgroundImage: `url(${homeHeroBg})`,
      }" -->
    <!-- 安全区占位 -->
    <view
      class="home-hero-safe-spacer"
      :style="{
        height: topOffset + 'px',
        top: safeTopOffset + 'px',
      }"
    ></view>

    <!-- App标题：独立定位，始终对齐胶囊按钮 -->
    <!-- <view class="home-hero-title" :style="{ top: titleOffset + 'px' }">
      <text class="home-hero-title-text">租赁App</text>
    </view> -->

    <view
      class="home-hero-content"
      :style="{ marginTop: contentOffset + 'px' }"
    >
      <!-- 顶部导航栏 -->
      <view class="home-hero-navbar">
        <!-- 左侧：定位图标 + 城市名称 -->
        <view class="home-hero-location" @click="handleLocation">
          <image
            :src="locationIcon"
            class="home-hero-location-icon"
            mode="aspectFit"
          />
          <text class="home-hero-location-text">{{ locationText }}</text>
        </view>

        <!-- 中间：搜索框 -->
        <view class="home-hero-search" @click="handleSearch">
          <image
            src="/static/icons/search.png"
            class="home-hero-search-icon"
            mode="aspectFit"
          />
          <text class="home-hero-search-placeholder">{{
            searchPlaceholder
          }}</text>
        </view>

        <!-- 右侧：扫码图标 -->
        <view class="home-hero-scan" @click="handleScan">
          <image :src="scanIcon" class="home-hero-scan-icon" mode="aspectFit" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { navigateTo } from "@/utils/router";
import { getLocationSafe } from "@/utils/native/location";
import { scanCodeSafe } from "@/utils/native/scan";
import { useAddressStore } from "@/store/address";
import homeHeroBg from "@/static/home/hero-bg.png";
const props = defineProps({
  // 背景图（支持本地路径或网络URL，由接口配置）
  backgroundImage: {
    type: String,
    default: "",
  },
  // 定位图标
  locationIcon: {
    type: String,
    default: "/static/icons/position.png",
  },
  // 扫码图标
  scanIcon: {
    type: String,
    default: "/static/icons/scan.png",
  },
});

const addressStore = useAddressStore();
const locationText = ref("定位");
const searchPlaceholder = ref("iphone17 por");
const topOffset = ref(0); // 安全区高度
const safeTopOffset = ref(0); // 安全区上下移动偏移（负值上移，正值下移）
const contentOffset = ref(0); // 内容层独立偏移量（负值上移，正值下移）
const titleOffset = ref(0); // title 独立偏移量，用于对齐胶囊按钮
const bgTopOffset = ref(0); // 背景图位置偏移（负值上移，正值下移）
const isMounted = ref(false); // 组件挂载状态

// 安全区上下移动偏移（只影响安全区位置，不影响高度和其他层级）
// 负值：安全区上移，正值：安全区下移
// 根据设备动态计算
const getSafeTopOffsetAdjust = () => {
  try {
    const systemInfo = uni.getSystemInfoSync();
    const windowWidth = systemInfo.windowWidth || 375;

    // 根据屏幕宽度动态调整安全区上下移动
    // 默认都是 0，可根据需要调整
    if (windowWidth <= 375) {
      // 小屏手机
      return -80;
    } else if (windowWidth <= 414) {
      // 中等屏幕
      return 0;
    } else if (windowWidth <= 767) {
      // 大屏手机
      return -100;
    } else if (windowWidth <= 1024) {
      // iPad
      return 0;
    } else if (windowWidth <= 1112) {
      // iPad Pro 10.5-inch
      return 0;
    } else {
      // iPad Pro 12.9-inch 及更大
      return 0;
    }
  } catch (error) {
    return 0; // 默认值
  }
};

// 安全区整体偏移量（只影响橙色安全区高度，不影响内容层）
// 正值：安全区更高，内容整体更往下；负值：安全区更低，内容更靠上
// 根据设备动态计算
const getSafeOffsetAdjust = () => {
  try {
    const systemInfo = uni.getSystemInfoSync();
    const windowWidth = systemInfo.windowWidth || 375;

    // 根据屏幕宽度动态调整安全区偏移
    if (windowWidth <= 375) {
      // 小屏手机
      return 8;
    } else if (windowWidth <= 414) {
      // 中等屏幕
      return 10;
    } else if (windowWidth <= 767) {
      // 大屏手机
      return -5;
    } else if (windowWidth <= 1024) {
      // iPad
      return 15;
    } else if (windowWidth <= 1112) {
      // iPad Pro 10.5-inch
      return 18;
    } else {
      // iPad Pro 12.9-inch 及更大
      return 20;
    }
  } catch (error) {
    return 10; // 默认值
  }
};

// 内容层偏移量调整（只影响内容层位置，不影响安全区和背景层）
// 负值：内容层上移，正值：内容层下移
// 根据设备动态计算，调整范围更大
const getContentOffsetAdjust = () => {
  try {
    const systemInfo = uni.getSystemInfoSync();
    const windowWidth = systemInfo.windowWidth || 375;

    // 根据屏幕宽度动态调整内容区偏移（范围：-30px 到 -5px）
    if (windowWidth <= 375) {
      // 小屏手机：上移更多
      return 50;
    } else if (windowWidth <= 414) {
      // 中等屏幕
      return -85;
    } else if (windowWidth <= 767) {
      // 大屏手机
      return 85;
    } else if (windowWidth <= 1024) {
      // iPad
      return -15;
    } else if (windowWidth <= 1112) {
      // iPad Pro 10.5-inch
      return -10;
    } else {
      // iPad Pro 12.9-inch 及更大
      return -5;
    }
  } catch (error) {
    return -20; // 默认值
  }
};

// title 对齐胶囊按钮的微调（只影响 title 位置，不影响其他内容）
// 负值：title 上移，正值：title 下移
// 根据设备动态计算
const getTitleOffsetAdjust = () => {
  try {
    const systemInfo = uni.getSystemInfoSync();
    const windowWidth = systemInfo.windowWidth || 375;

    // 根据屏幕宽度动态调整标题偏移
    if (windowWidth <= 375) {
      // 小屏手机
      return -60;
    } else if (windowWidth <= 414) {
      // 中等屏幕
      return 75;
    } else if (windowWidth <= 767) {
      // 大屏手机
      return -100;
    } else if (windowWidth <= 1024) {
      // iPad
      return 10;
    } else if (windowWidth <= 1112) {
      // iPad Pro 10.5-inch
      return -90;
    } else {
      // iPad Pro 12.9-inch 及更大
      return -90;
    }
  } catch (error) {
    return -90; // 默认值
  }
};

// 背景图位置偏移（只影响背景图位置，不影响其他层级）
// 负值：背景图上移，正值：背景图下移
// 根据设备动态计算
const getBgTopOffsetAdjust = () => {
  try {
    const systemInfo = uni.getSystemInfoSync();
    const windowWidth = systemInfo.windowWidth || 375;

    // 根据屏幕宽度动态调整背景图位置
    if (windowWidth <= 375) {
      // 小屏手机
      return -50;
    } else if (windowWidth <= 414) {
      // 中等屏幕
      return 0;
    } else if (windowWidth <= 767) {
      // 大屏手机：上移70px（对应之前的 background-position: center -70px）
      return -70;
    } else if (windowWidth <= 1024) {
      // iPad
      return 0;
    } else if (windowWidth <= 1112) {
      // iPad Pro 10.5-inch
      return 0;
    } else {
      // iPad Pro 12.9-inch 及更大
      return 0;
    }
  } catch (error) {
    return 0; // 默认值
  }
};

// 背景图片（支持外部传入，未传时使用默认图，后续可通过后台配置更改）
const heroBackground = computed(() => {
  return props.backgroundImage || homeHeroBg;
});

/**
 * 计算顶部安全区偏移量（安全区高度，不受内容层偏移影响）
 */
const calculateTopOffset = () => {
  try {
    const SAFE_OFFSET_ADJUST = getSafeOffsetAdjust();

    // #ifdef MP-WEIXIN
    const menuButton = uni.getMenuButtonBoundingClientRect();
    if (menuButton && menuButton.bottom) {
      // menu.bottom + 8px 间距 + 8px buffer + 安全区整体偏移
      topOffset.value = menuButton.bottom + 8 + 8 + SAFE_OFFSET_ADJUST;
      return;
    }
    // #endif

    // 其他端或兜底方案
    const systemInfo = uni.getSystemInfoSync();
    const statusBarHeight = systemInfo.statusBarHeight || 0;
    // statusBarHeight + 44px 导航栏高度 + 8px buffer + 安全区整体偏移
    topOffset.value = statusBarHeight + 44 + 8 + SAFE_OFFSET_ADJUST;
  } catch (error) {
    console.warn("计算顶部安全区失败，使用默认值", error);
    const SAFE_OFFSET_ADJUST = getSafeOffsetAdjust();
    topOffset.value = 44 + 8 + SAFE_OFFSET_ADJUST; // 默认值也加上偏移
  }
};

/**
 * 计算安全区上下移动偏移（独立控制安全区位置，不影响其他层级）
 */
const calculateSafeTopOffset = () => {
  try {
    safeTopOffset.value = getSafeTopOffsetAdjust();
  } catch (error) {
    console.warn("计算安全区位置偏移失败，使用默认值", error);
    safeTopOffset.value = 0; // 默认值
  }
};

/**
 * 计算 title 偏移量（使 title 始终对齐胶囊按钮）
 */
const calculateTitleOffset = () => {
  try {
    const TITLE_OFFSET_ADJUST = getTitleOffsetAdjust();

    // #ifdef MP-WEIXIN
    const menuButton = uni.getMenuButtonBoundingClientRect();
    if (menuButton && menuButton.top !== undefined) {
      // title 与胶囊按钮垂直居中对齐
      // 胶囊按钮高度通常是 32px，title 高度大约是 26px（字体大小）
      // 使用胶囊按钮的 top + 胶囊按钮高度的一半 - title 高度的一半
      const menuButtonCenter = menuButton.top + menuButton.height / 2;
      const titleHeight = 26; // 对应 font-size: 26px
      titleOffset.value =
        menuButtonCenter - titleHeight / 2 + TITLE_OFFSET_ADJUST;
      return;
    }
    // #endif

    // 其他端或兜底方案：使用状态栏高度 + 导航栏高度的一半
    const systemInfo = uni.getSystemInfoSync();
    const statusBarHeight = systemInfo.statusBarHeight || 0;
    const navBarHeight = 44;
    const navBarCenter = statusBarHeight + navBarHeight / 2;
    const titleHeight = 26;
    titleOffset.value = navBarCenter - titleHeight / 2 + TITLE_OFFSET_ADJUST;
  } catch (error) {
    console.warn("计算 title 偏移失败，使用默认值", error);
    const TITLE_OFFSET_ADJUST = getTitleOffsetAdjust();
    titleOffset.value = 20 + TITLE_OFFSET_ADJUST; // 默认值
  }
};

/**
 * 计算内容层偏移量（基于屏幕宽度动态计算，与安全区调整方式一致）
 */
const calculateContentOffset = () => {
  try {
    // 直接使用基于宽度的设备调整值，逻辑简单清晰
    const CONTENT_OFFSET_ADJUST = getContentOffsetAdjust();
    contentOffset.value = CONTENT_OFFSET_ADJUST;
  } catch (error) {
    console.warn("计算内容层偏移失败，使用默认值", error);
    contentOffset.value = -20; // 默认值
  }
};

/**
 * 计算背景图位置偏移量（只影响背景图位置，不影响其他层级）
 */
const calculateBgTopOffset = () => {
  try {
    const BG_TOP_OFFSET_ADJUST = getBgTopOffsetAdjust();
    bgTopOffset.value = BG_TOP_OFFSET_ADJUST;
  } catch (error) {
    console.warn("计算背景图位置偏移失败，使用默认值", error);
    bgTopOffset.value = 0; // 默认值
  }
};

// #ifdef MP-WEIXIN
// 窗口变化回调（需要保存引用以便清理）
const handleWindowResize = () => {
  if (!isMounted.value) return;
  calculateTopOffset();
  calculateSafeTopOffset();
  calculateTitleOffset();
  calculateContentOffset();
  calculateBgTopOffset();
};
// #endif

/**
 * 处理定位点击
 * 跳转到地址选择页
 */
const handleLocation = () => {
  navigateTo("/pages-sub/trade/address-select/index");
};

/**
 * 处理搜索点击
 */
const handleSearch = () => {
  navigateTo("/pages-sub/common/search/index");
};

/**
 * 处理扫码点击
 */
const handleScan = async () => {
  try {
    const result = await scanCodeSafe();
    // TODO: 根据扫码结果处理（跳转商品详情、打开链接等）
    // console.log("扫码结果", result);
  } catch (error) {
    // console.error("扫码失败", error);
  }
};

// 更新定位文本
function updateLocationText() {
  // 从 store 获取显示的地址文本
  const displayText = addressStore.displayAddressText;
  if (displayText && displayText !== '请选择收货地址') {
    // 如果地址文本太长，截取前几个字符（例如只显示城市）
    if (displayText.length > 6) {
      // 尝试提取城市名
      const cityMatch = displayText.match(/(.+?省)?(.+?市)/);
      if (cityMatch && cityMatch[2]) {
        locationText.value = cityMatch[2];
      } else {
        locationText.value = displayText.substring(0, 6) + '...';
      }
    } else {
      locationText.value = displayText;
    }
  } else {
    locationText.value = '定位';
  }
}

onMounted(async () => {
  isMounted.value = true;
  
  // 加载地址和选择状态
  await addressStore.loadAddresses();
  await addressStore.loadSelectionState();
  
  // 更新定位文本
  updateLocationText();
  
  // 监听 store 变化
  watch(() => addressStore.displayAddressText, () => {
    updateLocationText();
  });
  
  // 计算顶部安全区偏移量（高度）
  calculateTopOffset();
  // 计算安全区上下移动偏移（位置）
  calculateSafeTopOffset();
  // 计算 title 偏移量（对齐胶囊按钮）
  calculateTitleOffset();
  // 计算内容层偏移量
  calculateContentOffset();
  // 计算背景图位置偏移量
  calculateBgTopOffset();

  // #ifdef MP-WEIXIN
  // 监听窗口变化，重新计算安全区、title、内容层和背景图偏移
  uni.onWindowResize(handleWindowResize);
  // #endif
});

onUnmounted(() => {
  isMounted.value = false;
  // #ifdef MP-WEIXIN
  // 清理窗口变化监听
  uni.offWindowResize(handleWindowResize);
  // #endif
});
</script>

<style lang="scss" scoped>
.home-hero {
  width: 100%;
  padding-bottom: 200px;
  overflow: visible;
  position: relative;
  margin-top: 0;
  padding-top: 0;
  // 确保容器不裁剪背景图，根据设备调整高度
  min-height: 400px;

  // 小屏手机：容器高度较小
  @media (max-width: 375px) {
    min-height: 450px;
    padding-bottom: 180px;
  }

  // 中等屏幕（iPhone 12/13等）
  @media (min-width: 376px) and (max-width: 414px) {
    min-height: 480px;
    padding-bottom: 200px;
  }

  // 大屏手机（iPhone Pro Max等）
  @media (min-width: 415px) and (max-width: 767px) {
    min-height: 500px;
    padding-bottom: 220px;
  }

  // iPad 机型特殊处理：增加容器高度以容纳完整背景图
  @media (min-width: 768px) and (max-width: 1024px) {
    // iPad (768 x 1024)
    min-height: 600px;
    padding-bottom: 250px;
  }

  @media (min-width: 834px) and (max-width: 1112px) {
    // iPad Pro 10.5-inch (834 x 1112)
    min-height: 650px;
    padding-bottom: 280px;
  }

  @media (min-width: 1024px) {
    // iPad Pro 12.9-inch (1024 x 1366) 及更大
    min-height: 700px;
    padding-bottom: 300px;
  }

  // 背景层：绝对定位从顶部开始铺满
  &-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    z-index: 0;
    display: block;
  }

  // 安全区占位：绝对定位，脱离文档流，不影响内容区位置
  &-safe-spacer {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1; // 高于背景层（0），低于内容层（2）
    width: 100%;
    flex-shrink: 0;
    background-color: #ff892f; // 顶部安全区橙色条
  }

  &-content {
    position: relative;
    z-index: 2; // 内容层最高，盖在安全区和背景之上
    // 内容区位置独立控制，不受安全区高度影响
    padding: var(--sp-sm, 8px) var(--sp-md, 16px) var(--sp-md, 16px);
    display: flex;
    flex-direction: column;
    gap: var(--sp-md, 16px);
  }

  // App标题：独立定位，始终对齐胶囊按钮，左对齐位置图标容器
  &-title {
    position: absolute;
    left: var(--sp-md, 16px); // 与 content 的左边距一致，对齐位置图标容器
    right: 0;
    z-index: 10; // 最高层级，确保在内容层（z-index: 2）之上
    width: auto;
    display: flex;
    justify-content: flex-start;
    align-items: center;

    &-text {
      font-size: var(--fs-lg, 26px);
      font-weight: var(--fw-bold, 700);
      color: #ffffff;
      text-align: left;
    }
  }

  // 导航栏
  &-navbar {
    display: flex;
    align-items: center;
    gap: var(--sp-sm, 8px);
    width: 100%;
  }

  // 左侧定位区域
  &-location {
    display: flex;
    align-items: center;
    gap: var(--sp-xs, 4px);
    flex-shrink: 0;
    cursor: pointer;

    &-icon {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }

    &-text {
      font-size: var(--fs-sm, 18px);
      color: #ffffff;
      max-width: 60px; // 限制最大宽度
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  // 中间搜索框
  &-search {
    flex: 1;
    display: flex;
    align-items: center;
    gap: var(--sp-xs, 4px);
    height: 35px; // 固定高度35px
    padding: 0 var(--sp-sm, 8px);
    background-color: rgba(255, 255, 255, 0.95);
    border-radius: 8px; // 长方形圆角
    min-width: 0; // 允许收缩
    cursor: pointer;

    // 响应式适配
    @media (max-width: 375px) {
      // 小屏幕（iPhone SE等）
      height: 32px;
      padding: 0 var(--sp-xs, 4px);
    }

    @media (min-width: 376px) and (max-width: 414px) {
      // 中等屏幕（iPhone 12/13等）
      height: 35px;
    }

    @media (min-width: 415px) {
      // 大屏幕（iPhone Pro Max、平板等）
      height: 38px;
      padding: 0 var(--sp-md, 12px);
    }

    &-icon {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }

    &-placeholder {
      font-size: var(--fs-sm, 16px);
      color: var(--c-text-secondary, #969799);
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  // 右侧扫码图标
  &-scan {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    cursor: pointer;

    &-icon {
      width: 24px;
      height: 24px;
    }
  }
}
</style>
