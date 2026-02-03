/** * 全局登录提示条 * 职责：在未登录时显示登录提示条，可关闭（带 TTL） *
使用者：App.vue */
<template>
  <view class="login-banner">
    <view class="login-banner-content">
      <text class="login-banner-text">立即登录，享受更多服务</text>
      <view class="login-banner-actions">
        <text class="login-banner-link" @click="handleLogin">登录</text>
        <text class="login-banner-close" @click="handleClose">×</text>
      </view>
    </view>
  </view>
  
  <!-- 登录弹窗 -->
  <MineLoginSheet v-model:show="showLoginSheet" @success="handleLoginSuccess" />
</template>

<script setup>
import { ref } from "vue";
import { setWithTTL } from "@/utils/native/storage";
import MineLoginSheet from "@/components/blocks/mine/MineLoginSheet.vue";

const emit = defineEmits(["close"]);

const STORAGE_KEY = "login_banner_dismissed";
const showLoginSheet = ref(false);

/**
 * 处理登录点击
 */
const handleLogin = () => {
  showLoginSheet.value = true;
};

const handleLoginSuccess = () => {
  // 登录成功后关闭 banner
  handleClose();
};

/**
 * 处理关闭点击（设置 TTL 为当天不再显示）
 */
const handleClose = async () => {
  emit("close");

  // 设置今天不再显示（到当天 23:59:59）
  const now = new Date();
  const endOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59
  );
  const ttl = endOfDay.getTime() - now.getTime();

  await setWithTTL(STORAGE_KEY, true, ttl);
};
</script>

<style lang="scss" scoped>
.login-banner {
  background: linear-gradient(
    135deg,
    var(--c-primary, #3cc51f) 0%,
    var(--c-secondary, #007aff) 100%
  );
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  color: #ffffff;

  &-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &-text {
    font-size: var(--fs-sm, 12px);
    flex: 1;
  }

  &-actions {
    display: flex;
    align-items: center;
    gap: var(--sp-md, 16px);
  }

  &-link {
    font-size: var(--fs-sm, 12px);
    text-decoration: underline;
    cursor: pointer;
  }

  &-close {
    font-size: var(--fs-lg, 18px);
    line-height: 1;
    cursor: pointer;
    opacity: 0.8;

    &:active {
      opacity: 0.6;
    }
  }
}
</style>
