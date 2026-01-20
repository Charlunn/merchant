/**
 * 应用级状态（新 app 层 store 骨架）
 * 说明：
 * - 目前仅作为占位，后续会从 src/store/app.js 迁移/扩展字段。
 * - 暂时不会在现有页面中直接使用，避免影响当前逻辑。
 */

import { defineStore } from "pinia";

export const useAppShellStore = defineStore("appShell", {
  state: () => ({}),
  actions: {},
});

