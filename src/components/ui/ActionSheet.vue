/**
 * 操作面板组件
 * 职责：从底部弹出的操作选择面板
 * 使用者：需要操作选择的场景
 */
<template>
  <view v-if="show" class="action-sheet-mask" @click="handleMaskClick">
    <view class="action-sheet" @click.stop>
      <view class="action-sheet-content">
        <view
          v-for="(item, index) in actions"
          :key="index"
          class="action-sheet-item"
          :class="{ 'action-sheet-item-danger': item.danger }"
          @click="handleItemClick(item, index)"
        >
          <text class="action-sheet-item-text">{{ item.label }}</text>
        </view>
      </view>
      <view v-if="showCancel" class="action-sheet-cancel" @click="handleCancel">
        <text class="action-sheet-cancel-text">取消</text>
      </view>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  actions: {
    type: Array,
    default: () => []
  },
  showCancel: {
    type: Boolean,
    default: true
  },
  closeOnClickMask: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:show', 'select', 'cancel'])

const handleItemClick = (item, index) => {
  emit('select', item, index)
  emit('update:show', false)
}

const handleCancel = () => {
  emit('cancel')
  emit('update:show', false)
}

const handleMaskClick = () => {
  if (props.closeOnClickMask) {
    emit('update:show', false)
  }
}
</script>

<style lang="scss" scoped>
.action-sheet-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.action-sheet {
  width: 100%;
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-lg, 12px) var(--radius-lg, 12px) 0 0;
  
  &-content {
    padding: var(--sp-sm, 8px) 0;
  }
  
  &-item {
    padding: var(--sp-md, 16px);
    text-align: center;
    cursor: pointer;
    
    &:active {
      background-color: var(--c-bg-secondary, #f7f8fa);
    }
    
    &-danger {
      color: var(--c-error, #ee0a24);
    }
    
    &-text {
      font-size: var(--fs-base, 14px);
    }
  }
  
  &-cancel {
    padding: var(--sp-md, 16px);
    text-align: center;
    border-top: 8px solid var(--c-bg-secondary, #f7f8fa);
    cursor: pointer;
    
    &:active {
      background-color: var(--c-bg-secondary, #f7f8fa);
    }
    
    &-text {
      font-size: var(--fs-base, 14px);
    }
  }
}
</style>
