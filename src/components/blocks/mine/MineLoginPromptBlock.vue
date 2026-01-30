/**
 * 我的页面登录提示区块组件
 * 职责：在未登录时显示登录提示（可作为 LoginBanner 的替代或补充）
 * 使用者：我的页面
 */
<template>
  <view v-if="!isLoggedIn" class="mine-login-prompt-block">
    <text class="mine-login-prompt-text">登录后享受更多服务</text>
    <button class="mine-login-prompt-btn" @click="handleLogin">立即登录</button>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/store/auth'
import { navigateTo } from '@/utils/router'

const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)

const handleLogin = () => {
  navigateTo('/pages-sub/user/auth/index')
}
</script>

<style lang="scss" scoped>
.mine-login-prompt-block {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--sp-md, 16px);
  background-color: var(--c-bg-primary, #ffffff);
  margin-bottom: var(--sp-md, 16px);
  border-radius: var(--radius-md, 8px);
  
  &-text {
    font-size: var(--fs-base, 14px);
    color: var(--c-text-primary, #323233);
  }
  
  &-btn {
    padding: var(--sp-xs, 4px) var(--sp-md, 16px);
    background-color: var(--c-primary, #3cc51f);
    color: #ffffff;
    border-radius: var(--radius-full, 9999px);
    font-size: var(--fs-sm, 12px);
  }
}
</style>
