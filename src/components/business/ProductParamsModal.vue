<template>
  <view v-if="show" class="params-modal-overlay" @click="handleOverlayClick">
    <view 
      class="params-modal-container" 
      :style="{ maxHeight: containerMaxHeight + 'px' }"
      @click.stop
    >
      <view class="params-modal-header">
        <text class="params-modal-title">{{ title }}</text>
        <view class="params-modal-close" @click="handleClose">
          <text class="params-modal-close-icon">×</text>
        </view>
      </view>
      <view class="params-modal-content">
        <view class="params-modal-box">
          <scroll-view 
            class="params-modal-scroll" 
            scroll-y 
            :scroll-top="0"
            style="flex: 1; min-height: 0; height: 100%;"
          >
            <view
              v-for="(item, index) in params"
              :key="index"
              class="params-modal-item"
            >
              <text class="params-modal-label">{{ item.label }}</text>
              <text class="params-modal-value">{{ item.value }}</text>
            </view>
          </scroll-view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "关键参数",
  },
  params: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["update:show", "close"]);

// 计算容器最大高度（替代不稳定的 80vh）
const containerMaxHeight = ref(600); // 默认值，会在 watch 中更新

// 当弹窗打开时，重新计算高度
watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
      try {
        const systemInfo = uni.getSystemInfoSync();
        const windowHeight = systemInfo.windowHeight || 800;
        const safeAreaBottom = systemInfo.safeArea?.bottom 
          ? windowHeight - systemInfo.safeArea.bottom 
          : 0;
        // 容器最大高度：窗口高度的 80%，但至少保留底部安全区域
        containerMaxHeight.value = Math.floor(
          Math.min(windowHeight * 0.8, windowHeight - safeAreaBottom - 40)
        );
      } catch (error) {
        // 降级：使用默认值或 80vh
        console.warn("[ProductParamsModal] 获取系统信息失败，使用默认高度", error);
        containerMaxHeight.value = 600;
      }
    }
  },
  { immediate: true }
);

const handleClose = () => {
  emit("update:show", false);
  emit("close");
};

const handleOverlayClick = () => {
  handleClose();
};
</script>

<style lang="scss" scoped>
.params-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.params-modal-container {
  width: 100%;
  background-color: #ffffff;
  border-radius: 20px 20px 0 0;
  /* max-height 改为通过 :style 动态计算，此处保留作为降级 */
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
  padding-bottom: env(safe-area-inset-bottom);
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.params-modal-header {
  position: relative;
  padding: 20px 16px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #f0f0f0;
}

.params-modal-title {
  font-size: 18px;
  font-weight: 500;
  color: #323233;
}

.params-modal-close {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.params-modal-close-icon {
  font-size: 28px;
  color: #969799;
  line-height: 1;
}

.params-modal-content {
  flex: 1;
  padding: 16px;
  overflow: visible;
  min-height: 0;
}

.params-modal-box {
  background-color: #f5f5f5;
  border-radius: 12px;
  padding: 12px 16px;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.params-modal-scroll {
  flex: 1;
  min-height: 0;
  height: 100%;
}

.params-modal-item {
  display: flex;
  align-items: flex-start;
  padding: 10px 0;
}

.params-modal-label {
  font-size: 14px;
  color: #969799;
  width: 90px;
  flex-shrink: 0;
  line-height: 1.5;
}

.params-modal-value {
  font-size: 14px;
  color: #323233;
  flex: 1;
  line-height: 1.5;
  word-break: break-all;
}
</style>
