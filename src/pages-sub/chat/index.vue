/**
 * 聊天页
 * 职责：客服聊天对话界面
 * 使用者：用户
 */
<template>
  <view class="chat-page">
    <!-- 自定义导航栏 -->
    <view class="chat-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="chat-navbar-inner">
        <view class="chat-navbar-back" @click="handleBack">
          <text class="chat-navbar-back-icon">‹</text>
        </view>
        <text class="chat-navbar-title">{{ shopName }}</text>
        <view class="chat-navbar-placeholder"></view>
      </view>
    </view>
    
    <!-- 消息列表区域 -->
    <scroll-view
      scroll-y
      class="chat-content"
      :scroll-top="scrollTop"
      :scroll-with-animation="true"
      @scrolltoupper="handleScrollToUpper"
      @tap="handleMessageAreaClick"
    >
      <view class="chat-messages">
        <view
          v-for="(msg, index) in messages"
          :key="msg.id || index"
          class="chat-message-item"
          :class="`chat-message-${msg.type === 'sent' ? 'sent' : 'received'}`"
        >
          <!-- 头像（客服在左，用户在右） -->
          <image
            :src="msg.avatar || (msg.type === 'received' ? serviceAvatar : userAvatar)"
            class="chat-message-avatar"
            mode="aspectFill"
          />
          
          <!-- 消息内容 -->
          <view class="chat-message-content">
            <!-- 文本消息 -->
            <view
              v-if="msg.messageType === 'text'"
              class="chat-message-bubble"
              :class="`chat-message-bubble-${msg.type}`"
            >
              <text class="chat-message-text">{{ msg.content }}</text>
            </view>
            
            <!-- 语音消息 -->
            <view
              v-else-if="msg.messageType === 'voice'"
              class="chat-message-bubble"
              :class="`chat-message-bubble-${msg.type}`"
            >
              <text class="chat-message-text">🎤 {{ msg.content }}</text>
            </view>
          
            <!-- 商品卡片 -->
            <view
              v-else-if="msg.messageType === 'product'"
              class="chat-product-card"
            >
            <view class="chat-product-card-header">
              <view class="chat-product-badges">
                <text class="chat-product-badge">官方授权</text>
                <text class="chat-product-badge">在你身边</text>
              </view>
            </view>
            <view class="chat-product-card-content">
              <image
                :src="msg.productImage"
                class="chat-product-image"
                mode="aspectFill"
              />
              <view class="chat-product-info">
                <text class="chat-product-title">{{ msg.productTitle }}</text>
                <view class="chat-product-tags">
                  <text class="chat-product-tag">{{ msg.productTag }}</text>
                </view>
                <view class="chat-product-footer">
                  <text class="chat-product-price">{{ msg.productPrice }}</text>
                  <button class="chat-product-btn">去租赁</button>
                </view>
              </view>
            </view>
          </view>
          
            <!-- 订单卡片 -->
            <view
              v-else-if="msg.messageType === 'order'"
              class="chat-order-card"
            >
            <view class="chat-order-header">
              <text class="chat-order-number">订单号: {{ msg.orderNumber }}</text>
            </view>
            <view class="chat-order-content">
              <image
                :src="msg.productImage"
                class="chat-order-image"
                mode="aspectFill"
              />
              <view class="chat-order-info">
                <text class="chat-order-title">{{ msg.productTitle }}</text>
                <view class="chat-order-footer">
                  <text class="chat-order-price">¥{{ msg.orderPrice }}</text>
                  <text class="chat-order-time">{{ msg.orderTime }}</text>
                </view>
              </view>
            </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
    
    <!-- 底部输入栏 -->
    <view class="chat-input-area" :style="{ paddingBottom: safeAreaBottom + 'px' }">
      <view class="chat-input-bar">
        <!-- 语音图标 -->
        <view class="chat-input-icon" @click="handleVoiceToggle">
          <image
            :src="voiceIconPath"
            class="chat-icon-img"
            mode="aspectFit"
          />
        </view>
        
        <!-- 输入框区域 -->
        <view class="chat-input-wrapper">
          <!-- 文本输入模式 -->
          <input
            v-if="inputMode === 'text'"
            v-model="inputText"
            class="chat-input"
            type="text"
            placeholder="请输入消息"
            :focus="inputFocus"
            @focus="handleInputFocus"
            @blur="handleInputBlur"
            @confirm="handleSendMessage"
          />
          
          <!-- 语音输入模式 -->
          <view
            v-else
            class="chat-voice-btn"
            @touchstart="handleVoiceStart"
            @touchend="handleVoiceEnd"
            @touchcancel="handleVoiceCancel"
          >
            <text class="chat-voice-text">{{ isRecording ? '松开 发送' : '按住 说话' }}</text>
          </view>
        </view>
        
        <!-- 表情图标 -->
        <view class="chat-input-icon" @click="handleEmojiClick">
          <image
            src="/static/chat/icon-emoji.png"
            class="chat-icon-img"
            mode="aspectFit"
          />
        </view>
        
        <!-- 加号图标 -->
        <view
          class="chat-input-icon"
          :class="{ 'chat-input-icon-active': panelOpen }"
          @click="handlePlusClick"
        >
          <image
            src="/static/chat/icon-plus.png"
            class="chat-icon-img"
            mode="aspectFit"
          />
        </view>
      </view>
      
      <!-- 功能面板 -->
      <view v-if="panelOpen" class="chat-panel">
        <swiper
          class="chat-panel-swiper"
          :indicator-dots="panelPages.length > 1"
          indicator-color="rgba(0,0,0,0.3)"
          indicator-active-color="#ff6b35"
          :circular="false"
        >
          <swiper-item
            v-for="(page, pageIndex) in panelPages"
            :key="pageIndex"
            class="chat-panel-page"
          >
            <view class="chat-panel-grid">
              <view
                v-for="item in page"
                :key="item.key"
                class="chat-panel-item"
                @click="handlePanelItemClick(item)"
              >
                <image
                  :src="item.icon"
                  class="chat-panel-icon"
                  mode="aspectFit"
                />
                <text class="chat-panel-text">{{ item.label }}</text>
              </view>
            </view>
          </swiper-item>
        </swiper>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, getCurrentInstance } from 'vue'
import { navigateBack } from '@/utils/router'

const statusBarHeight = ref(0)
const shopName = ref('Apple产品影音数码专营店') // mock默认值
const scrollTop = ref(0)
const safeAreaBottom = ref(0)
const serviceAvatar = ref('https://img.yzcdn.cn/vant/ipad.jpeg') // 客服头像
const userAvatar = ref('https://img.yzcdn.cn/vant/ipad.jpeg') // 用户头像

// 输入相关状态
const inputMode = ref('text') // 'text' | 'voice'
const inputText = ref('')
const inputFocus = ref(false)
const panelOpen = ref(false)
const isRecording = ref(false)

// 录音管理器（小程序）
let recorderManager = null

// 功能面板项目
const panelItems = ref([
  {
    key: 'album',
    label: '相册',
    icon: '/static/chat/icon-album.png'
  },
  {
    key: 'camera',
    label: '拍摄',
    icon: '/static/chat/icon-camera.png'
  },
  {
    key: 'order',
    label: '订单',
    icon: '/static/chat/icon-order.png'
  },
  {
    key: 'product',
    label: '商品',
    icon: '/static/chat/icon-product.png'
  }
])

// 功能面板分页（每页4个）
const panelPages = computed(() => {
  const pages = []
  const itemsPerPage = 4
  for (let i = 0; i < panelItems.value.length; i += itemsPerPage) {
    pages.push(panelItems.value.slice(i, i + itemsPerPage))
  }
  return pages
})

// 语音图标路径（根据模式切换）
const voiceIconPath = computed(() => {
  return '/static/chat/icon-voice.png'
})

// Mock 消息数据
const messages = ref([
  {
    id: 'msg_1',
    type: 'received',
    messageType: 'text',
    content: '您好,请问有什么需要小客服为您做的',
    time: '10:20',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg'
  },
  {
    id: 'msg_2',
    type: 'sent',
    messageType: 'text',
    content: '这款商品现在有没有优惠?',
    time: '10:21',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg'
  },
  {
    id: 'msg_3',
    type: 'received',
    messageType: 'product',
    productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片...',
    productTag: '99新 iPhone',
    productPrice: '¥5.21/天',
    time: '10:22',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg'
  },
  {
    id: 'msg_4',
    type: 'received',
    messageType: 'text',
    content: '现在下单,包邮到家。',
    time: '10:23',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg'
  },
  {
    id: 'msg_5',
    type: 'received',
    messageType: 'order',
    orderNumber: '777788889999',
    productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片...',
    orderPrice: '666',
    orderTime: '2026-01-15 10:20',
    time: '10:24',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg'
  }
])

onMounted(() => {
  // 获取系统信息
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
    safeAreaBottom.value = systemInfo.safeAreaInsets?.bottom || 0
  } catch (error) {
    statusBarHeight.value = 0
    safeAreaBottom.value = 0
  }
  
  // 读取路由参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  if (currentPage && currentPage.options) {
    const options = currentPage.options
    if (options.shopName) {
      shopName.value = decodeURIComponent(options.shopName)
    }
  }
  
  // 初始化录音管理器（小程序）
  // #ifdef MP-WEIXIN
  recorderManager = uni.getRecorderManager()
  recorderManager.onStart(() => {
    isRecording.value = true
  })
  recorderManager.onStop((res) => {
    isRecording.value = false
    handleVoiceRecordComplete(res)
  })
  recorderManager.onError((err) => {
    isRecording.value = false
    uni.showToast({
      title: '录音失败',
      icon: 'none'
    })
    console.error('录音错误:', err)
  })
  // #endif
  
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
})

const handleBack = () => {
  navigateBack()
}

const scrollToBottom = () => {
  // 滚动到底部
  setTimeout(() => {
    const query = uni.createSelectorQuery().in(getCurrentInstance())
    query.select('.chat-content').scrollOffset()
    query.exec((res) => {
      if (res && res[0]) {
        scrollTop.value = res[0].scrollHeight
      }
    })
  }, 100)
}

const handleScrollToUpper = () => {
  // 上拉加载历史消息（后续实现）
}

// 语音模式切换
const handleVoiceToggle = () => {
  inputMode.value = inputMode.value === 'text' ? 'voice' : 'text'
  // 切换到语音模式时收起键盘和面板
  if (inputMode.value === 'voice') {
    inputFocus.value = false
    panelOpen.value = false
  }
}

// 表情点击
const handleEmojiClick = () => {
  uni.showToast({
    title: 'TODO: 表情',
    icon: 'none'
  })
}

// 加号点击（功能面板）
const handlePlusClick = () => {
  panelOpen.value = !panelOpen.value
  // 打开面板时收起键盘
  if (panelOpen.value) {
    inputFocus.value = false
  }
}

// 输入框聚焦
const handleInputFocus = () => {
  inputFocus.value = true
  // 输入时收起面板
  panelOpen.value = false
}

// 输入框失焦
const handleInputBlur = () => {
  inputFocus.value = false
}

// 发送消息
const handleSendMessage = () => {
  const text = inputText.value.trim()
  if (!text) return
  
  // 添加到消息列表
  messages.value.push({
    id: 'msg_' + Date.now(),
    type: 'sent',
    messageType: 'text',
    content: text,
    time: getCurrentTime(),
    avatar: userAvatar.value
  })
  
  // 清空输入框
  inputText.value = ''
  
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
}

// 语音开始
const handleVoiceStart = () => {
  if (inputMode.value !== 'voice') return
  
  // #ifdef MP-WEIXIN
  // 小程序录音
  recorderManager.start({
    duration: 60000, // 最长60秒
    sampleRate: 16000,
    numberOfChannels: 1,
    encodeBitRate: 96000,
    format: 'mp3',
    frameSize: 50
  })
  // #endif
  
  // #ifdef H5
  // H5暂不支持录音
  uni.showToast({
    title: 'H5暂不支持录音',
    icon: 'none'
  })
  // #endif
}

// 语音结束
const handleVoiceEnd = () => {
  if (inputMode.value !== 'voice') return
  
  // #ifdef MP-WEIXIN
  // 停止录音
  if (recorderManager) {
    recorderManager.stop()
  }
  // #endif
}

// 语音取消
const handleVoiceCancel = () => {
  if (inputMode.value !== 'voice') return
  
  // #ifdef MP-WEIXIN
  // 停止录音
  if (recorderManager) {
    recorderManager.stop()
  }
  // #endif
  
  isRecording.value = false
}

// 录音完成
const handleVoiceRecordComplete = (res) => {
  // 添加到消息列表
  messages.value.push({
    id: 'msg_voice_' + Date.now(),
    type: 'sent',
    messageType: 'voice',
    voiceUrl: res.tempFilePath,
    duration: Math.ceil(res.duration / 1000), // 秒
    content: `语音 ${Math.ceil(res.duration / 1000)}''`,
    time: getCurrentTime(),
    avatar: userAvatar.value
  })
  
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
}

// 功能面板项点击
const handlePanelItemClick = (item) => {
  panelOpen.value = false
  
  const actionMap = {
    album: '相册',
    camera: '拍摄',
    order: '订单',
    product: '商品'
  }
  
  uni.showToast({
    title: `TODO: ${actionMap[item.key]}`,
    icon: 'none'
  })
}

// 获取当前时间
const getCurrentTime = () => {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

// 点击消息区域收起面板
const handleMessageAreaClick = () => {
  if (panelOpen.value) {
    panelOpen.value = false
  }
}
</script>

<style lang="scss" scoped>
.chat-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f7f8fa);
  display: flex;
  flex-direction: column;
}

// 自定义导航栏
.chat-navbar {
  width: 100%;
  background-color: var(--c-bg-primary, #ffffff);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
}

.chat-navbar-inner {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-md, 16px);
  position: relative;
}

.chat-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.chat-navbar-back-icon {
  font-size: 36px;
  color: var(--c-text-primary, #323233);
  line-height: 1;
  font-weight: 300;
}

.chat-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  white-space: nowrap;
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

.chat-content {
  flex: 1;
  height: 0; // 重要：让 scroll-view 正确计算高度
  overflow-y: auto;
  padding: var(--sp-md, 16px);
  padding-bottom: var(--sp-md, 16px);
  box-sizing: border-box;
}

.chat-messages {
  display: flex;
  flex-direction: column;
  gap: var(--sp-md, 16px);
  min-height: 100%;
}

.chat-message-item {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-bottom: var(--sp-md, 16px);
  width: 100%;
  box-sizing: border-box;
  
  &-sent {
    flex-direction: row-reverse; // 头像在右，消息在左（顺序反转）
    justify-content: flex-end; // 整体靠右，头像贴着右边
    
    .chat-message-avatar {
      margin-left: var(--sp-sm, 8px);
      margin-right: 0;
      flex-shrink: 0;
    }
    
    .chat-message-content {
      display: flex;
      flex-direction: column;
      align-items: flex-end; // 消息内容右对齐
    }
  }
  
  &-received {
    flex-direction: row; // 头像在左，消息在右
    justify-content: flex-start; // 整体靠左
    
    .chat-message-avatar {
      margin-left: 0;
      margin-right: var(--sp-sm, 8px);
      flex-shrink: 0;
    }
    
    .chat-message-content {
      display: flex;
      flex-direction: column;
      align-items: flex-start; // 消息内容左对齐
    }
  }
}

.chat-message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--c-bg-secondary, #f7f8fa);
  overflow: hidden;
  flex-shrink: 0;
}

.chat-message-content {
  display: flex;
  flex-direction: column;
  max-width: calc(100% - 40px - 8px - 32px); // 减去头像、间距和左右padding
  min-width: 0;
  flex: 0 1 auto;
}

// 文本消息气泡
.chat-message-bubble {
  max-width: 100%;
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  border-radius: var(--radius-md, 8px);
  word-wrap: break-word;
  
  &-sent {
    background-color: #FFEFDF;
    color: #ff6b35;
    align-self: flex-end; // 右对齐
  }
  
  &-received {
    background-color: var(--c-bg-primary, #ffffff);
    color: var(--c-text-primary, #323233);
    align-self: flex-start; // 左对齐
  }
}

.chat-message-text {
  font-size: var(--fs-base, 14px);
  line-height: 1.5;
  word-break: break-word;
}

// 商品卡片
.chat-product-card {
  max-width: 280px;
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  align-self: flex-start; // 默认左对齐（客服消息）
  
  .chat-message-sent & {
    align-self: flex-end; // 用户消息右对齐
  }
}

.chat-product-card-header {
  padding: var(--sp-xs, 4px) var(--sp-sm, 8px);
}

.chat-product-badges {
  display: flex;
  gap: var(--sp-xs, 4px);
}

.chat-product-badge {
  font-size: var(--fs-xs, 10px);
  color: #969799;
  padding: 2px 6px;
  background-color: #f7f8fa;
  border-radius: 4px;
}

.chat-product-card-content {
  display: flex;
  gap: var(--sp-sm, 8px);
  padding: var(--sp-sm, 8px);
}

.chat-product-image {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-sm, 4px);
  background-color: var(--c-bg-secondary, #f7f8fa);
  flex-shrink: 0;
}

.chat-product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--sp-xs, 4px);
  min-width: 0;
}

.chat-product-title {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.chat-product-tags {
  display: flex;
  gap: var(--sp-xs, 4px);
}

.chat-product-tag {
  font-size: var(--fs-xs, 10px);
  color: #ff6b35;
  background-color: #FFEFDF;
  padding: 2px 6px;
  border-radius: 4px;
}

.chat-product-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: var(--sp-xs, 4px);
}

.chat-product-price {
  font-size: var(--fs-base, 14px);
  font-weight: var(--fw-bold, 700);
  color: #ff6b35;
}

.chat-product-btn {
  padding: 4px 12px;
  font-size: var(--fs-xs, 10px);
  background-color: #ff6b35;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  height: auto;
  line-height: 1.5;
  
  &::after {
    border: none;
  }
}

// 订单卡片
.chat-order-card {
  max-width: 280px;
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: var(--sp-sm, 8px);
  align-self: flex-start; // 默认左对齐（客服消息）
  
  .chat-message-sent & {
    align-self: flex-end; // 用户消息右对齐
  }
}

.chat-order-header {
  margin-bottom: var(--sp-sm, 8px);
}

.chat-order-number {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
}

.chat-order-content {
  display: flex;
  gap: var(--sp-sm, 8px);
}

.chat-order-image {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-sm, 4px);
  background-color: var(--c-bg-secondary, #f7f8fa);
  flex-shrink: 0;
}

.chat-order-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.chat-order-title {
  font-size: var(--fs-sm, 12px);
  color: var(--c-text-primary, #323233);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-bottom: var(--sp-xs, 4px);
}

.chat-order-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.chat-order-price {
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: #ff6b35;
}

.chat-order-time {
  font-size: var(--fs-xs, 10px);
  color: var(--c-text-secondary, #969799);
}

.chat-input-area {
  background-color: var(--c-bg-primary, #ffffff);
  border-top: 1px solid var(--c-border-light, #f2f3f5);
}

.chat-input-bar {
  display: flex;
  align-items: center;
  gap: var(--sp-sm, 8px);
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  min-height: 44px;
}

.chat-input-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: transform 0.2s;
  
  &:active {
    transform: scale(0.95);
  }
  
  &-active {
    opacity: 0.6;
  }
}

.chat-icon-img {
  width: 24px;
  height: 24px;
}

.chat-input-wrapper {
  flex: 1;
  min-width: 0;
}

.chat-input {
  width: 100%;
  height: 44px;
  line-height: 44px;
  padding: 0 var(--sp-sm, 8px);
  background-color: var(--c-bg-secondary, #f7f8fa);
  border-radius: 22px;
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
  box-sizing: border-box;
}

.chat-voice-btn {
  width: 100%;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--c-bg-secondary, #f7f8fa);
  border-radius: 22px;
  transition: background-color 0.2s;
  
  &:active {
    background-color: #e8e8e8;
  }
}

.chat-voice-text {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-primary, #323233);
}

// 功能面板
.chat-panel {
  padding: var(--sp-md, 16px);
  padding-bottom: var(--sp-lg, 24px);
  border-top: 1px solid var(--c-border-light, #f2f3f5);
  background-color: var(--c-bg-primary, #ffffff);
}

.chat-panel-swiper {
  height: 120px;
}

.chat-panel-page {
  height: 100%;
}

.chat-panel-grid {
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 100%;
  padding: 0 var(--sp-md, 16px);
}

.chat-panel-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-xs, 4px);
  flex: 0 0 25%;
  max-width: 25%;
  cursor: pointer;
  transition: transform 0.2s;
  
  &:active {
    transform: scale(0.95);
  }
}

.chat-panel-icon {
  width: 48px;
  height: 48px;
  background-color: var(--c-bg-secondary, #f7f8fa);
  border-radius: var(--radius-md, 8px);
  padding: var(--sp-xs, 4px);
  box-sizing: border-box;
}

.chat-panel-text {
  font-size: var(--fs-xs, 12px);
  color: var(--c-text-secondary, #969799);
  text-align: center;
}
</style>
