/**
 * 导航封装（带鉴权）
 * 说明：
 * - navigateWithAuth：按 LinkSchema + 是否需要登录 跳转
 */

import { navigateTo } from "@/utils/router";
import { useAuthStore } from "@/store/auth";
import type { LinkSchema } from "@/shared/models/link";
import { resolveLink } from "@/shared/utils/resolveLink";

export function navigateWithAuth(
  link: LinkSchema,
  options: { requireLogin?: boolean } = { requireLogin: false }
) {
  const auth = useAuthStore();

  if (options.requireLogin && !auth.isLoggedIn) {
    // 不再跳转登录页，改为触发登录弹窗事件
    try {
      uni.$emit && uni.$emit('SHOW_LOGIN_SHEET');
    } catch (e) {
      console.warn('无法触发登录弹窗事件，请确保页面已监听 SHOW_LOGIN_SHEET 事件');
    }
    return;
  }

  const target = resolveLink(link);

  if (target.kind === "tab") {
    // 目前仍直接用 navigateTo 包装，后续可接入 switchTab
    navigateTo(target.url, target.params ?? {}, "switchTab");
  } else if (target.kind === "webview") {
    navigateTo(target.url, target.params ?? {}, "navigate");
  } else {
    navigateTo(target.url, target.params ?? {}, "navigate");
  }
}

