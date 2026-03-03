/** * 应用根组件 *
职责：应用级生命周期管理、全局初始化（适配层、UI配置、主题字体应用） *
使用者：main.js */
<template>
  <view id="app" :class="rootClass">
    <!-- 全局 Loading -->
    <GlobalLoading />
    <!-- 全局登录提示条 -->
    <LoginBanner v-if="showLoginBanner" @close="handleLoginBannerClose" />
  </view>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { onLaunch, onUnload } from "@dcloudio/uni-app";
import { usePreferencesStore } from "@/store/preferences";
import { useAppStore } from "@/store/app";
import { useAuthStore } from "@/store/auth";
import { initAdapt } from "@/utils/adapt";
import { applyUiConfig } from "@/utils/uiConfig";
import { applyTheme } from "@/utils/theme";
import { applyFont } from "@/utils/font";
import { getAppUiConfig } from "@/services/config";
import LoginBanner from "@/components/global/LoginBanner.vue";
import GlobalLoading from "@/components/common/GlobalLoading.vue";
import { handleAuthError } from "@/domains/auth/errorHandler";

const preferencesStore = usePreferencesStore();
const appStore = useAppStore();
const authStore = useAuthStore();

// 根元素 class（平台标记等）
const rootClass = computed(() => {
  return appStore.platformClass || "";
});

// 登录提示条显示状态
const showLoginBanner = ref(false);

/**
 * 设置 CSS 变量到根元素
 */
const setCssVars = (vars) => {
  // #ifdef H5
  const root = document.documentElement;
  Object.keys(vars).forEach((key) => {
    root.style.setProperty(key, vars[key]);
  });
  // #endif

  // #ifdef MP-WEIXIN
  // 小程序环境通过页面 setData 或全局样式注入（这里简化处理）
  // 实际可以通过 uni.setStorageSync 存储，在样式文件中使用
  // #endif
};

/**
 * 设置根元素 class
 */
const setRootClass = (classes) => {
  appStore.setPlatformClass(classes);
};

/**
 * 设置设备信息到 store
 */
const setStoreDevice = (deviceInfo) => {
  // 由 initAdapt 内部处理，这里只提供接口
};

/**
 * 初始化应用
 */
const initApp = async () => {
  try {
    // 1. 初始化适配层（设备信息、安全区域、响应式、平台标记）
    await initAdapt({ setCssVars, setRootClass, setStoreDevice });

    // 2. 拉取并应用 UI 配置
    try {
      const uiConfig = await getAppUiConfig();
      if (uiConfig) {
        applyUiConfig(uiConfig, setCssVars);
      }
    } catch (e) {
      console.warn("UI 配置拉取失败，使用默认配置", e);
    }

    // 3. 应用用户偏好（主题、字体）
    const themeMode = preferencesStore.themeMode || "light";
    const fontScale = preferencesStore.fontScale || 1;
    applyTheme(themeMode, setCssVars, setRootClass);
    applyFont(fontScale, setCssVars);
  } catch (error) {
    console.error("应用初始化失败", error);
  }
};

/**
 * 处理登录提示条关闭
 */
const handleLoginBannerClose = () => {
  showLoginBanner.value = false;
};

/**
 * 检查是否应该显示登录提示条
 */
const shouldShowLoginBanner = async () => {
  const { getWithTTL } = await import("@/utils/native/storage");

  // 已登录则不显示
  if (appStore.isLoggedIn) {
    return false;
  }

  // 检查是否已关闭（TTL 未过期）
  const dismissed = await getWithTTL("login_banner_dismissed");
  return !dismissed;
};

// 认证错误处理（全局监听）
const onAuthError = (err) => {
  handleAuthError(err);
};

onLaunch(() => {
  // 初始化 authStore：从 storage 恢复登录状态
  authStore.initFromStorage();
  
  // 注册全局认证错误监听
  try {
    uni.$on && uni.$on("AUTH_ERROR", onAuthError);
  } catch (e) {
    console.warn("注册 AUTH_ERROR 监听失败", e);
  }
});

onUnload(() => {
  // 取消全局认证错误监听
  try {
    uni.$off && uni.$off("AUTH_ERROR", onAuthError);
  } catch (e) {
    console.warn("取消 AUTH_ERROR 监听失败", e);
  }
});

onMounted(async () => {
  await initApp();
  // 检查登录状态和提示条显示策略
  const shouldShow = await shouldShowLoginBanner();
  showLoginBanner.value = shouldShow;
});
</script>

<style lang="scss">
/* 全局样式在 styles/index.scss 中引入 */
</style>
