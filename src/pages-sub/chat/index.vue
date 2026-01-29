<template>
  <view class="page-container">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-bar-inner">
        <view class="nav-bar-back" @click="handleBack">
          <text class="nav-bar-back-icon">‹</text>
        </view>
        <text class="nav-bar-title">{{ shopName }}</text>
        <view class="nav-bar-placeholder"></view>
      </view>
    </view>
    
    <!-- 消息列表区域 (Flex: 1) -->
    <scroll-view
      class="chat-list"
      :class="{ 'visible': isReady }"
      scroll-y
      :scroll-top="scrollTop"
      :scroll-into-view="scrollIntoViewId"
      :scroll-with-animation="true"
      @scrolltoupper="handleScrollToUpper"
      @tap="handleMessageAreaClick"
    >
      <view class="chat-messages">
        <view
          v-for="(msg, index) in messages"
          :key="msg.id || index"
          :id="'msg-' + (msg.id || index)"
          class="chat-message-item"
          :class="{ 
            'chat-message-item-sent': getIsSelf(msg), 
            'chat-message-item-received': !getIsSelf(msg)
          }"
        >
          <!-- 头像 -->
          <image
            :src="getIsSelf(msg) ? authStore.userAvatar : (msg.avatar || serviceAvatar)"
            class="chat-message-avatar"
            mode="aspectFill"
          />
          
          <!-- 消息内容 -->
          <view class="chat-message-content">
            <!-- 文本消息 -->
            <view
              v-if="msg.messageType === 'text'"
              class="chat-message-bubble"
              :class="getIsSelf(msg) ? 'chat-message-bubble-sent' : 'chat-message-bubble-received'"
            >
              <text class="chat-message-text">{{ msg.content }}</text>
            </view>
            
            <!-- 图片消息 -->
            <view
              v-else-if="msg.messageType === 'image'"
              class="chat-image-container"
              @click="handleImageClick(msg.content)"
            >
              <image 
                :src="msg.content" 
                class="chat-message-image" 
                mode="widthFix"
                :style="{ maxWidth: '360rpx', borderRadius: '8px' }"
              />
            </view>

            <!-- 语音消息 -->
            <view
              v-else-if="msg.messageType === 'voice'"
              class="voice-bubble"
              :class="{ 'is-self': getIsSelf(msg) }"
              :style="{ width: getVoiceBubbleWidth(msg?.content?.duration || msg?.duration) + 'rpx' }"
              @click.stop="handlePlayVoice(msg)"
            >
              <template v-if="!getIsSelf(msg)">
                <image class="voice-icon" src="/static/chat/icon-voice-wave-left.png" mode="aspectFit" />
                <text class="voice-duration">{{ formatVoiceDuration(msg) }}</text>
              </template>
              <template v-else>
                <!-- 仿照截图样式：播放图标 + 声纹条 + 时长 -->
                <view class="voice-play-icon">
                  <image 
                    v-if="currentPlayingId === msg.id && isPlaying" 
                    src="/static/chat/icon-play.png" 
                    class="voice-play-img"
                  />
                  <view v-else class="voice-play-triangle"></view>
                </view>
                <view class="voice-visual-bars">
                  <!-- 使用静态声纹条，解决录音时抖动问题 -->
                  <view v-for="(h, i) in staticWaveBars" :key="i" class="v-bar" :style="{ height: h + 'rpx' }"></view>
                  
                  <!-- 进度遮罩层：从左到右覆盖 -->
                  <view 
                    v-if="currentPlayingId === msg.id" 
                    class="voice-progress-mask"
                    :style="{ width: playProgress + '%' }"
                  ></view>
                </view>
                <text class="voice-duration">{{ getVoiceDurationText(msg) }}</text>
              </template>
            </view>
          
            <!-- 商品卡片 -->
            <view
              v-else-if="msg.messageType === 'product'"
              class="chat-product-card"
            >
              <view class="chat-product-card-body">
                <view class="chat-product-image-wrapper">
                  <image
                    :src="msg.productImage"
                    class="chat-product-image"
                    mode="aspectFill"
                  />
                </view>
                
                <view class="chat-product-info">
                  <text class="chat-product-title">{{ msg.productTitle }}</text>
                  <view class="chat-product-tags-row">
                    <text class="chat-product-tag primary">99新</text>
                    <text class="chat-product-tag secondary">iPhone</text>
                  </view>
                  
                  <view class="chat-product-footer-row">
                    <view class="chat-product-price-box">
                      <text class="price-symbol">¥</text>
                      <text class="price-value">5.21</text>
                      <text class="price-unit">/天</text>
                    </view>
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
                <text class="chat-order-label">订单号：</text>
                <text class="chat-order-number">{{ msg.orderNumber }}</text>
              </view>
              <view class="chat-order-body">
                <view class="chat-product-image-wrapper small">
                  <image
                    :src="msg.productImage"
                    class="chat-order-image"
                    mode="aspectFill"
                  />
                </view>
                
                <view class="chat-order-info">
                  <text class="chat-order-title">{{ msg.productTitle }}</text>
                  <view class="chat-order-footer-row">
                    <text class="chat-order-price">¥{{ msg.orderPrice }}</text>
                    <text class="chat-order-time">{{ msg.time }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
    
    <!-- 底部区域 (Flex Shrink) -->
    <view class="chat-footer" :class="{ 'visible': isReady }">
      <!-- 输入工具栏 -->
      <view class="chat-input-bar">
        <!-- 语音图标 -->
        <view class="chat-input-icon" @click="handleVoiceToggle">
          <image :src="voiceIconPath" class="chat-icon-img" mode="aspectFit" />
        </view>
        
        <!-- 输入框区域 -->
        <view 
          class="chat-input-wrapper"
          :class="{ 'is-recording': isRecording }"
        >
          <input
            v-if="inputMode === 'text'"
            v-model="inputText"
            class="chat-input"
            type="text"
            placeholder="请输入消息"
            :focus="inputFocus"
            :adjust-position="false"
            :cursor-spacing="20"
            @focus="handleInputFocus"
            @blur="handleInputBlur"
            @confirm="handleSendMessage"
            @input="handleInputChange"
          />
          <view 
            v-else 
            class="chat-voice-input-placeholder"
          >
            <text class="chat-voice-text">{{ isRecording ? '松开 发送' : '按住下方麦克风说话' }}</text>
          </view>
        </view>
        
        <!-- 表情图标 -->
        <view class="chat-input-icon" @click="handleEmojiClick">
          <image src="/static/chat/icon-emoji.png" class="chat-icon-img" mode="aspectFit" />
        </view>
        
        <!-- 加号图标 -->
        <view class="chat-input-icon" :class="{ 'active': panelOpen && panelType === 'function' }" @click="handlePlusClick">
          <image src="/static/chat/icon-plus.png" class="chat-icon-img" mode="aspectFit" />
        </view>
      </view>
      
      <!-- 面板容器：统一管理键盘占位、功能面板、语音面板 -->
      <!-- 这里的核心逻辑是：这个容器高度变化，会自动挤压上方的 scroll-view -->
      <view class="chat-panel-container" :style="{ height: footerPanelHeight + 'px' }">
        
        <!-- 功能面板内容 -->
        <view v-if="panelOpen && panelType === 'function'" class="panel-content">
          <swiper
            class="panel-swiper"
            :indicator-dots="panelPages.length > 1"
            indicator-color="rgba(0,0,0,0.3)"
            indicator-active-color="#ff6b35"
            :circular="false"
            :style="{ height: panelHeightPx + 'px' }"
          >
            <swiper-item v-for="(page, pageIndex) in panelPages" :key="pageIndex" class="panel-page">
              <view class="panel-grid">
                <view v-for="item in page" :key="item.key" class="panel-item" @click="handlePanelItemClick(item)">
                  <image :src="item.icon" class="panel-icon" mode="scaleToFill" />
                  <text class="panel-text">{{ item.label }}</text>
                </view>
              </view>
            </swiper-item>
          </swiper>
        </view>
        
        <!-- 表情面板内容 -->
        <view v-if="panelOpen && panelType === 'emoji'" class="panel-content">
          <scroll-view scroll-y class="emoji-panel">
            <view class="emoji-grid">
              <text 
                v-for="(emoji, index) in emojiList" 
                :key="index" 
                class="emoji-item"
                @click="handleEmojiSelect(emoji)"
              >{{ emoji }}</text>
            </view>
          </scroll-view>
        </view>

        <!-- 语音面板内容 -->
        <view v-if="panelOpen && panelType === 'voice'" class="panel-content voice-panel">
          <view class="voice-wave-container">
            <view class="voice-wave-bars left">
              <view v-for="(height, index) in leftWaveHeights" :key="'l-' + index" class="wave-bar" :style="{ height: height + '%', opacity: isRecording ? 1 : 0.3 }"></view>
            </view>
            <!-- 移除原有按钮，仅展示波纹或提示 -->
            <view class="voice-wave-center">
              <view class="voice-wave-bars center">
                 <view v-for="(height, index) in centerWaveHeights" :key="'c-' + index" class="wave-bar" :style="{ height: height + '%', opacity: isRecording ? 1 : 0.3 }"></view>
              </view>
              <!-- 麦克风图标，绑定录音事件 -->
              <view 
                class="voice-icon-center"
                @touchstart.stop.prevent="handleVoiceStart"
                @touchmove.stop.prevent="handleVoiceMove"
                @touchend.stop.prevent="handleVoiceEnd"
                @touchcancel.stop.prevent="handleVoiceCancel"
              >
                <image src="/static/chat/icon-microphone.png" class="voice-center-img" :class="{ 'recording': isRecording }" mode="aspectFit" />
              </view>
            </view>
            <view class="voice-wave-bars right">
               <view v-for="(height, index) in rightWaveHeights" :key="'r-' + index" class="wave-bar" :style="{ height: height + '%', opacity: isRecording ? 1 : 0.3 }"></view>
            </view>
          </view>
        </view>
        
        <!-- 底部安全区占位（收起状态且无键盘时显示） -->
        <view v-if="shouldShowSafeArea" :style="{ height: safeAreaBottom + 'px' }"></view>
      </view>
    </view>
    <!-- 录音状态提示层 (移到根节点，防止被底部面板 overflow 裁剪) -->
    <view v-if="isRecording" class="voice-status-overlay">
       <view class="voice-status-text" :class="{ 'warning': isCanceling }">
         {{ isCanceling ? '松开 取消' : (recordingDuration > 55 ? `${60 - recordingDuration}s 后停止` : '上滑 取消') }}
       </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, getCurrentInstance } from 'vue'
import { navigateBack } from '@/utils/router'
import { useAuthStore } from '@/store/auth'
import { onHide } from '@dcloudio/uni-app'

const authStore = useAuthStore()
const instance = getCurrentInstance()
const proxy = instance?.proxy
let destroyed = false
const isReady = ref(false)

// 系统信息
const statusBarHeight = ref(0)
const safeAreaBottom = ref(0)
const keyboardHeight = ref(0)
const panelHeightPx = uni.upx2px(450) // 固定的面板高度 450rpx，刚好放下两排功能图标

// 业务状态
const shopName = ref('Apple产品影音数码专营店')
const scrollTop = ref(0)
const scrollIntoViewId = ref('')
const serviceAvatar = ref('https://img.yzcdn.cn/vant/ipad.jpeg')
const userId = computed(() => authStore.userId || authStore.userInfo?.id || '')

// 输入状态
const inputMode = ref('text') // 'text' | 'voice'
const inputText = ref('')
const inputFocus = ref(false)
const panelOpen = ref(false)
const isRecording = ref(false)
const isCanceling = ref(false) // 是否触发上滑取消状态
const recordingDuration = ref(0) // 录音时长(秒)
let recordingTimer = null // 录音计时器
let startY = 0 // 触摸起始 Y 坐标

const panelType = ref('function') // 'function' | 'emoji'

// 录音相关
const leftWaveHeights = ref(new Array(10).fill(10))
const centerWaveHeights = ref(new Array(10).fill(20))
const rightWaveHeights = ref(new Array(10).fill(10))
let waveTimer = null
let recorderManager = null
let listenersInited = false
let recordState = 'idle'
let pressToken = 0
let startTime = 0

// 面板配置
const panelItems = ref([
  { key: 'album', label: '相册', icon: '/static/chat/icon-album.png' },
  { key: 'camera', label: '拍摄', icon: '/static/chat/icon-camera.png' },
  { key: 'order', label: '订单', icon: '/static/chat/icon-order.png' },
  { key: 'product', label: '商品', icon: '/static/chat/icon-product.png' },
  { key: 'product', label: '商品', icon: '/static/chat/icon-product.png' },
  { key: 'product', label: '商品', icon: '/static/chat/icon-product.png' },
  { key: 'product', label: '商品', icon: '/static/chat/icon-product.png' },
  { key: 'product', label: '商品', icon: '/static/chat/icon-product.png' },
  { key: 'product', label: '商品', icon: '/static/chat/icon-product.png' },
  { key: 'product', label: '商品', icon: '/static/chat/icon-product.png' }
])

const emojiList = ref([
  '😀', '😁', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊', '😋', '😎', '😍', '😘', '🥰',  
  '😐', '😑', '😶', '😏', '😣', '😥', '😮', '😯', '😪', '😫', '😴', '😌', '😛', '😜', '😝', '🤤', 
  '😒', '😓', '😔', '😕', '🙃', '🤑', '😲', '☹️', '🙁', '😖', '😞', '😟', '😤', '😢', '😭', '😦', 
  '😧', '😩', '🤯', '😬',  '😱', '🥵', '🥶', '😳', '🤪', '😵', '😡', '😠', '🤬', '😷', 
  '🤒', '🤕', '🤢', '🤮', '🤧', '😇', '🤠', '🤡', '🥳', '🥴', '🥺', '🤥', '🤫', '🤭', '🧐', '🤓', 
  '😈', '👿', '👹', '👺', '💀', '👻', '👽', '🤖', '💩', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', 
  '😿', '😾'
])

const panelPages = computed(() => {
  const pages = []
  const itemsPerPage = 8
  for (let i = 0; i < panelItems.value.length; i += itemsPerPage) {
    pages.push(panelItems.value.slice(i, i + itemsPerPage))
  }
  return pages
})

const staticWaveBars = [10, 16, 22, 14, 26, 18, 30, 20, 24, 14, 20, 12, 18, 10, 12, 16, 20, 14, 22, 16, 24, 18, 12, 14, 10, 16, 22, 14, 26, 18, 30, 20, 24, 14, 20, 12, 18, 10, 12, 16]

const voiceIconPath = computed(() => inputMode.value === 'voice' ? '/static/chat/icon-keyboard.png' : '/static/chat/mkf.png')

const footerPanelHeight = computed(() => {
  // 1. 键盘弹起
  if (inputFocus.value) {
    return keyboardHeight.value > 0 ? keyboardHeight.value : 0
  }
  // 2. 面板打开 (功能面板 或 语音面板 或 表情面板)
  if (panelOpen.value) {
    return panelHeightPx
  }
  // 3. 收起状态，仅保留安全区
  return safeAreaBottom.value
})

const shouldShowSafeArea = computed(() => {
  return !panelOpen.value && !inputFocus.value
})

// 模拟消息数据
const messages = ref([
  { id: 'msg_1', type: 'received', messageType: 'text', content: '您好,请问有什么需要小客服为您做的', time: '10:20', avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg' },
  { id: 'msg_2', type: 'sent', messageType: 'text', content: '这款商品现在有没有优惠?', time: '10:21', avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg' },
  { id: 'msg_3', type: 'received', messageType: 'product', productImage: '/static/chat/Product Image.png', productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片...', productTag: '99新 iPhone', productPrice: '¥5.21/天', time: '10:22', avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg' },
  { id: 'msg_4', type: 'received', messageType: 'text', content: '现在下单,包邮到家。', time: '10:23', avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg' },
  { id: 'msg_5', type: 'received', messageType: 'order', orderNumber: '777788889999', productImage: '/static/chat/Product Image.png', productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片...', orderPrice: '666', orderTime: '2026-01-15 10:20', time: '2026-01-15 10:24', avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg' }
])

// 生命周期
onMounted(() => {
  initSystemInfo()
  initRecorder()
  
  // 监听键盘高度（仅在非 H5 环境下）
  const systemInfo = uni.getSystemInfoSync()
  if (systemInfo.platform !== 'h5' && uni.onKeyboardHeightChange) {
    uni.onKeyboardHeightChange((res) => {
      if (res.height > 0) {
        keyboardHeight.value = res.height
        uni.setStorage({ key: 'chat_keyboard_height', data: res.height })
        
        // 键盘弹起，自动关闭面板，切回文本模式
        panelOpen.value = false
        if (inputMode.value === 'voice') {
          inputMode.value = 'text'
        }
      } else {
        // 键盘收起
        if (!panelOpen.value && inputMode.value === 'text') {
          inputFocus.value = false
        }
      }
    })
  } else {
    // H5 环境下的处理逻辑
    // 可以根据需要添加 H5 端的键盘处理逻辑
  }

  // 读取缓存键盘高度
  try {
    const height = uni.getStorageSync('chat_keyboard_height')
    if (height) keyboardHeight.value = height
  } catch (e) {}

  // 延迟显示页面，确保布局渲染完成，避免 chat-input-bar 先显示的问题
  setTimeout(() => {
    isReady.value = true
    nextTick(() => {
      scrollToBottom()
    })
  })
})

onUnmounted(() => {
  destroyed = true
  safeStop()
})

onHide(() => {
  safeStop()
})

// 方法定义
const initSystemInfo = () => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
    safeAreaBottom.value = systemInfo.safeAreaInsets?.bottom || 0
  } catch (e) {
    statusBarHeight.value = 0
    safeAreaBottom.value = 0
  }
  
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  if (currentPage?.options?.shopName) {
    shopName.value = decodeURIComponent(currentPage.options.shopName)
  }
}

const initRecorder = () => {
  // #ifdef MP-WEIXIN
  if (!recorderManager) recorderManager = uni.getRecorderManager()
  if (!listenersInited) {
    recorderManager.onStart(() => {
      recordState = 'recording'
      isRecording.value = true
    })
    recorderManager.onStop((res) => {
      recordState = 'idle'
      isRecording.value = false
      if (recordingTimer) {
        clearInterval(recordingTimer)
        recordingTimer = null
      }
      
      // 如果是取消状态，不发送
      if (isCanceling.value) {
         isCanceling.value = false
         return
      }

      if (res.tempFilePath) {
        let durationSec = res.duration ? Math.ceil(res.duration / 1000) : 1
        handleVoiceRecorded(res.tempFilePath, Math.max(1, durationSec))
      } else {
        uni.showToast({ title: '录音失败', icon: 'none' })
      }
    })
    recorderManager.onError((err) => {
      recordState = 'idle'
      isRecording.value = false
      uni.showToast({ title: '录音失败', icon: 'none' })
    })
    
    // 监听录音帧，用于模拟声波
    recorderManager.onFrameRecorded((res) => {
      if (!res.frameBuffer || !isRecording.value) return
      // 简单模拟：计算 buffer 的一部分作为“音量”
      // 这里使用 byteLength 作为随机种子的依据，让波纹看起来更随机
      const view = new DataView(res.frameBuffer)
      const byteLength = res.frameBuffer.byteLength
      // 简单取几个采样点计算平均值作为能量 (假设 16bit PCM)
      let sum = 0
      for (let i = 0; i < byteLength; i += 100) { // 抽样
        sum += Math.abs(view.getInt8(i))
      }
      const avg = sum / (byteLength / 100)
      let volume = Math.min(100, Math.max(0, avg * 5)) // 调整放大系数
      
      // 添加静音门限，过滤底噪
      if (volume < 10) volume = 0
      
      updateWaveHeights(volume)
    })
    
    listenersInited = true
  }
  // #endif
}

const handleBack = () => navigateBack()

const scrollToBottom = () => {
  if (destroyed) return
  nextTick(() => {
    // 强制先重置一下 scrollTop，确保值发生变化能触发视图更新
    // 尤其是当容器高度变化时，如果 scrollTop 值本身没变，可能导致界面不重绘
    scrollTop.value = scrollTop.value - 1
    
    setTimeout(() => {
      if (destroyed) return
      // 使用 scrollTop 滚动到底部
      const query = uni.createSelectorQuery().in(proxy)
      query.select('.chat-messages').boundingClientRect((res) => {
        if (res) {
          scrollTop.value = res.height + 10000 // 确保滚动到底部
        }
      }).exec()
    }) // 缩短延时，提高响应速度
  })
}

const handleScrollToUpper = () => { /* TODO: Load history */ }

const handleVoiceToggle = async() => {
  if (inputMode.value === 'text') {
    // 先关闭其他面板，再切换到语音面板
    panelOpen.value = true
    panelType.value = 'voice'
    // 如果输入框有焦点，先强制失去焦点
    if (inputFocus.value) {
      inputFocus.value = false
      // 确保键盘完全收起
      uni.hideKeyboard()
      
      // 重要：添加延迟，等待键盘动画完成
      await new Promise(resolve => setTimeout(resolve, 150))
    }
    inputMode.value = 'voice'
  } else {
    // 切换到文本模式
    panelOpen.value = false
    inputMode.value = 'text'
    // 获取输入焦点
    inputFocus.value = true
  }
  nextTick(() => {
    scrollToBottom()
  })
}

const handlePlusClick = () => {
  if (panelOpen.value && panelType.value === 'function') {
    panelOpen.value = false
    inputFocus.value = true
    inputMode.value = 'text'
  } else {
    panelOpen.value = true
    panelType.value = 'function'
    inputFocus.value = false
    uni.hideKeyboard()
    if (inputMode.value === 'voice') inputMode.value = 'text'
  }
  scrollToBottom()
}

const handleInputFocus = () => {
  inputFocus.value = true
  panelOpen.value = false
  if (inputMode.value === 'voice') inputMode.value = 'text'
  nextTick(() => {
    scrollToBottom()
  })
}

const handleInputBlur = () => {
  inputFocus.value = false
}

const handleInputChange = (e) => {
  inputText.value = e.detail?.value || ''
}

const handleEmojiSelect = (emoji) => {
  inputText.value += emoji
}

const handleSendMessage = () => {
  const text = inputText.value.trim()
  if (!text) return
  messages.value.push({
    id: 'msg_' + Date.now(),
    type: 'sent',
    messageType: 'text',
    content: text,
    time: getCurrentTime(),
    avatar: authStore.userAvatar
  })
  inputText.value = ''
  scrollToBottom()
}

const handleVoiceStart = (e) => {
  // #ifdef MP-WEIXIN
  if (inputMode.value !== 'voice' || recordState !== 'idle') return
  
  stopCurrentPlay()

  pressToken++
  const currentToken = pressToken
  recordState = 'starting'
  startTime = Date.now()
  startY = e.touches[0].clientY // 记录起始 Y 坐标
  isCanceling.value = false
  recordingDuration.value = 0
  
  uni.authorize({
    scope: 'scope.record',
    success: () => {
      if (currentToken !== pressToken || recordState !== 'starting') return
      try {
        recorderManager.start({ 
          format: 'mp3', 
          frameSize: 5,
          duration: 60000 // 系统限制 60秒
        }) 
        startWaveAnimation()
        
        // 开启计时器
        if (recordingTimer) clearInterval(recordingTimer)
        recordingTimer = setInterval(() => {
          recordingDuration.value++
          if (recordingDuration.value >= 60) {
             handleVoiceEnd() // 超过60秒自动结束
          }
        }, 1000)
        
      } catch (e) {
        recordState = 'idle'
      }
    },
    fail: () => {
      recordState = 'idle'
      uni.showModal({ title: '提示', content: '请开启麦克风权限', success: (res) => res.confirm && uni.openSetting() })
    }
  })
  // #endif
}

const handleVoiceMove = (e) => {
  if (recordState !== 'recording' && recordState !== 'starting') return
  const currentY = e.touches[0].clientY
  // 上滑超过 50px 触发取消状态
  if (startY - currentY > 50) {
    isCanceling.value = true
  } else {
    isCanceling.value = false
  }
}

const handleVoiceEnd = () => {
  // #ifdef MP-WEIXIN
  if (inputMode.value !== 'voice') return
  pressToken++
  stopWaveAnimation()
  
  if (recordingTimer) {
    clearInterval(recordingTimer)
    recordingTimer = null
  }

  if (['starting', 'recording'].includes(recordState)) {
    recordState = 'stopping'
    recorderManager?.stop()
  }
  // #endif
}

const handleVoiceCancel = () => {
  // #ifdef MP-WEIXIN
  pressToken++
  stopWaveAnimation()
  if (['starting', 'recording'].includes(recordState)) {
    recordState = 'stopping'
    recorderManager?.stop()
  }
  recordState = 'idle'
  isRecording.value = false
  // #endif
}

const safeStop = () => {
  stopWaveAnimation()
  // #ifdef MP-WEIXIN
  if (['starting', 'recording'].includes(recordState)) recorderManager?.stop()
  // #endif
  recordState = 'idle'
  isRecording.value = false
}

const startWaveAnimation = () => {
  if (waveTimer) clearInterval(waveTimer)
  // 移除随机模拟，完全依赖 onFrameRecorded
  // 仅重置为初始状态
  leftWaveHeights.value = leftWaveHeights.value.map(() => 10)
  centerWaveHeights.value = centerWaveHeights.value.map(() => 10)
  rightWaveHeights.value = rightWaveHeights.value.map(() => 10)
}

const stopWaveAnimation = () => {
  if (waveTimer) clearInterval(waveTimer)
  waveTimer = null
  leftWaveHeights.value = leftWaveHeights.value.map(() => 10)
  centerWaveHeights.value = centerWaveHeights.value.map(() => 10)
  rightWaveHeights.value = rightWaveHeights.value.map(() => 10)
}

const updateWaveHeights = (volume) => {
    // 基于音量生成波动
    leftWaveHeights.value = leftWaveHeights.value.map(() => Math.random() * volume * 0.5 + 10)
    centerWaveHeights.value = centerWaveHeights.value.map(() => Math.random() * volume + 20)
    rightWaveHeights.value = rightWaveHeights.value.map(() => Math.random() * volume * 0.5 + 10)
}

const handleVoiceRecorded = (path, duration) => {
  messages.value.push({
    id: 'msg_' + Date.now(),
    type: 'sent',
    messageType: 'voice',
    content: { localPath: path, duration },
    time: getCurrentTime(),
    avatar: authStore.userAvatar
  })
  scrollToBottom()
}

const handlePanelItemClick = (item) => {
  if (item.key === 'album') {
    uni.chooseImage({
      count: 9,
      sizeType: ['original', 'compressed'],
      sourceType: ['album'],
      success: (res) => {
        // 发送选中的图片
        res.tempFilePaths.forEach(path => {
          handleSendImage(path)
        })
        // 关闭面板
        panelOpen.value = false
      }
    })
  } else if (item.key === 'camera') {
    uni.chooseImage({
      count: 1,
      sizeType: ['original', 'compressed'],
      sourceType: ['camera'],
      success: (res) => {
        if (res.tempFilePaths.length > 0) {
          handleSendImage(res.tempFilePaths[0])
        }
        panelOpen.value = false
      }
    })
  } else {
    uni.showToast({ title: `点击了${item.label}`, icon: 'none' })
  }
}

const handleSendImage = (path) => {
  messages.value.push({
    id: 'msg_' + Date.now() + Math.random(),
    type: 'sent',
    messageType: 'image',
    content: path,
    time: getCurrentTime(),
    avatar: authStore.userAvatar
  })
  scrollToBottom()
}

const handleImageClick = (url) => {
  uni.previewImage({
    urls: [url],
    current: url
  })
}

const handleEmojiClick = () => {
  if (panelOpen.value && panelType.value === 'emoji') {
    panelOpen.value = false
    inputFocus.value = true
    inputMode.value = 'text'
  } else {
    panelOpen.value = true
    panelType.value = 'emoji'
    inputFocus.value = false
    uni.hideKeyboard()
    if (inputMode.value === 'voice') inputMode.value = 'text'
  }
  scrollToBottom()
}

const getCurrentTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

const getIsSelf = (msg) => {
  if (msg.type === 'sent') return true
  if (msg.from === 'user' || msg.from === 'self') return true
  return String(msg.senderId) === String(userId.value)
}

const getVoiceBubbleWidth = (d) => {
  const duration = Math.min(60, Math.max(1, d || 1))
  // 1. 调小基础宽度：从 280 降到 160，避免短语音太宽
  const minWidth = 160 
  // 2. 设置最大宽度：屏幕宽度的约 60% (750 * 0.6 = 450)
  const maxWidth = 450
  
  // 3. 计算增长比例
  // 1-10秒增长较快，10-60秒增长平缓
  let ratio = 0
  if (duration <= 10) {
    ratio = (duration - 1) / 15 // 10秒时达到约 60% 增量
  } else {
    ratio = 0.6 + ((duration - 10) / 50) * 0.4 // 剩余 40% 在后 50秒分配
  }
  
  return Math.round(minWidth + (maxWidth - minWidth) * ratio)
}

const formatVoiceDuration = (msg) => `${msg?.content?.duration || msg?.duration || 0}"`

const innerAudioContext = uni.createInnerAudioContext()
innerAudioContext.obeyMuteSwitch = false

const currentPlayingId = ref('') // 当前正在播放的消息 ID
const currentPlayTime = ref(0) // 当前播放秒数
const totalVoiceTime = ref(0) // 当前播放总时长
const isPlaying = ref(false) // 播放状态
const playProgress = ref(0) // 播放进度 0-100
let playTimer = null

const getVoiceDurationText = (msg) => {
  if (currentPlayingId.value === msg.id && isPlaying.value) {
    return Math.floor(currentPlayTime.value) + '"'
  }
  return formatVoiceDuration(msg)
}

const handlePlayVoice = (msg) => {
  const path = msg?.content?.localPath || msg?.content
  if (!path) return
  
  // 如果点击的是当前正在播放的音频
  if (currentPlayingId.value === msg.id) {
    if (isPlaying.value) {
      innerAudioContext.pause()
      isPlaying.value = false
      // 暂停计时器
      if (playTimer) clearInterval(playTimer)
    } else {
      innerAudioContext.play()
      isPlaying.value = true
      startPlayProgress(msg)
    }
    return
  }
  
  // 播放新的音频
  stopCurrentPlay() // 先停止旧的
  
  currentPlayingId.value = msg.id
  isPlaying.value = true
  innerAudioContext.src = path
  innerAudioContext.play()
  
  startPlayProgress(msg)
}

const stopCurrentPlay = () => {
  innerAudioContext.stop()
  currentPlayingId.value = ''
  isPlaying.value = false
  playProgress.value = 0
  if (playTimer) {
    clearInterval(playTimer)
    playTimer = null
  }
}

const startPlayProgress = (msg) => {
  if (playTimer) clearInterval(playTimer)
  const duration = msg?.content?.duration || msg?.duration || 1 
  totalVoiceTime.value = duration
  currentPlayTime.value = 0
  // 这里的进度只是简单模拟，更精确的做法是监听 innerAudioContext.onTimeUpdate
  // 但 onTimeUpdate 在某些端可能不准，简单起见用定时器模拟 UI 进度
  const step = 100 / (duration * 10) // 每 100ms 更新一次
  
  playTimer = setInterval(() => {
    if (!isPlaying.value) return
    playProgress.value += step
    if (playProgress.value >= 100) {
      playProgress.value = 100
      clearInterval(playTimer)
    }
    currentPlayTime.value += 0.1
  }, 100)
  
  innerAudioContext.onEnded(() => {
    stopCurrentPlay()
  })
  
  innerAudioContext.onError((res) => {
    console.error('播放失败', res)
    uni.showToast({ title: '播放失败', icon: 'none' })
    stopCurrentPlay()
  })
}

const handleMessageAreaClick = () => {
  if (panelOpen.value) panelOpen.value = false
  if (inputMode.value === 'voice') inputMode.value = 'text'
}
</script>

<style lang="scss" scoped>
/* 根容器：Flex Column 布局，高度 100vh */
.page-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--c-bg-secondary, #f7f8fa);
  overflow: hidden;
}

/* 导航栏 */
.nav-bar {
  background-color: #fff;
  border-bottom: 1px solid #f2f3f5;
  flex-shrink: 0;
}
.nav-bar-inner {
  height: 44px; /* 标准导航栏高度 */
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  position: relative;
}
.nav-bar-back { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }
.nav-bar-back-icon { font-size: 32px; font-weight: 300; line-height: 1; }
.nav-bar-title { font-size: 17px; font-weight: 700; }
.nav-bar-placeholder { width: 44px; }

/* 消息列表：Flex 1，占据剩余空间 */
.chat-list {
  flex: 1;
  min-height: 0; /* 关键：防止 flex 子项溢出 */
  box-sizing: border-box;
  opacity: 0;
  transition: opacity 0.2s ease;
}
.chat-list.visible {
  opacity: 1;
}
.chat-messages {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 消息气泡样式（保持原有设计） */
.chat-message-item { display: flex; width: 100%; margin-bottom: 16px; }
.chat-message-item-sent { flex-direction: row-reverse; }
.chat-message-item-received { flex-direction: row; }
.chat-message-avatar { width: 40px; height: 40px; border-radius: 50%; background: #eee; flex-shrink: 0; }
.chat-message-item-sent .chat-message-avatar { margin-left: 8px; }
.chat-message-item-received .chat-message-avatar { margin-right: 8px; }

.chat-message-content { max-width: 70%; display: flex; flex-direction: column; }
.chat-message-item-sent .chat-message-content { align-items: flex-end; }
.chat-message-item-received .chat-message-content { align-items: flex-start; }

.chat-message-bubble { padding: 8px 12px; border-radius: 8px; word-break: break-all; font-size: 28rpx; }
.chat-message-bubble-sent { background: rgba(251, 110, 25, 0.1); color: #333333; }
.chat-message-bubble-received { background: #fff; color: #333; }

/* 语音消息样式 */
.chat-image-container { max-width: 360rpx; border-radius: 8px; overflow: hidden; font-size: 0; }
.voice-bubble { display: flex; align-items: center; padding: 8px 12px; border-radius: 8px; gap: 8px; font-size: 28rpx; box-sizing: border-box; justify-content: space-between; }
.voice-bubble.is-self { background: rgba(251, 110, 25, 0.1); color: #333333; flex-direction: row; }
.voice-bubble:not(.is-self) { background: #fff; color: #333; }
.voice-icon { width: 20px; height: 20px; flex-shrink: 0; }
.voice-duration { font-size: 28rpx; color: #333; flex-shrink: 0; min-width: 40rpx; text-align: right; }

/* 模拟声纹条样式 */
.voice-play-icon { 
  width: 40rpx; height: 40rpx; background: #333; border-radius: 50%; 
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.voice-play-img { width: 40rpx; height: 40rpx; } /* 暂停按钮 */
.voice-play-triangle {
  width: 0; height: 0; 
  border-top: 8rpx solid transparent; border-bottom: 8rpx solid transparent; 
  border-left: 12rpx solid #fff; margin-left: 4rpx;
}
.voice-visual-bars { 
  display: flex; align-items: center; gap: 6rpx; height: 40rpx; margin: 0 0rpx; 
  flex: 1; /* 关键：自动填充剩余空间 */
  overflow: hidden; /* 关键：隐藏溢出的声纹条 */
  position: relative; /* 为遮罩层提供定位上下文 */
}
.v-bar { width: 4rpx; background: #333; border-radius: 2rpx; flex-shrink: 0; }
.voice-progress-mask {
  position: absolute; left: 0; top: 0; height: 100%;
  background: rgba(251, 110, 25, 0.4); /* 橙色高亮遮罩，稍微透明一点 */
  mix-blend-mode: screen; /* 混合模式，让黑色声纹条变色 */
  /* 或者直接用不透明背景覆盖，配合 mix-blend-mode: source-in (需要层级配合) */
  /* 这里简单起见，使用半透明遮罩覆盖 */
  pointer-events: none;
  transition: width 0.1s linear;
}

/* 商品/订单卡片样式 (重构版) */
.chat-product-card { 
  background: #fff; 
  padding: 24rpx; 
  border-radius: 16rpx; 
  width: 520rpx; 
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
}

.chat-order-card { 
  background: #fff; 
  padding: 16rpx; /* 进一步减小 padding */
  border-radius: 16rpx; 
  width: 520rpx; 
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
}

.chat-product-card-body, .chat-order-body { display: flex; gap: 16rpx; /* 减小间距 */ }

/* 图片区域 */
.chat-product-image-wrapper { 
  position: relative; width: 160rpx; height: 160rpx; 
  border-radius: 12rpx; overflow: hidden; flex-shrink: 0; 
  border: 1rpx solid #f0f0f0; /* 添加细微边框 */
}
.chat-product-image-wrapper.small { width: 120rpx; height: 120rpx; /* 减小订单图片尺寸 */ }
.chat-product-image, .chat-order-image { width: 100%; height: 100%; background: #eee; }

/* 图片上的标签 - 已移除 */

/* 信息区域 */
.chat-product-info { flex: 1; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; height: 160rpx; /* 强制高度与图片一致 */ }
.chat-order-info { flex: 1; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; height: 120rpx; /* 强制高度与小图片一致 */ }

.chat-product-title, .chat-order-title { 
  font-size: 28rpx; color: #333; line-height: 1.4; 
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; white-space: normal;
  line-clamp: 2; /* 标准属性，用于兼容性 */
  font-weight: 500;
}

/* 标签行 */
.chat-product-tags-row { display: flex; gap: 8rpx; margin-top: 8rpx; align-items: center; }
.chat-product-tag { 
  font-size: 20rpx; padding: 2rpx 10rpx; border-radius: 8rpx; line-height: 1.4;
}
.chat-product-tag.primary { background: #fff1e6; color: #ff6b35; border: 1rpx solid rgba(255,107,53,0.1); }
.chat-product-tag.secondary { background: #fff1e6; color: #ff6b35; border: 1rpx solid rgba(255,107,53,0.1); } /* 统一用橙色标签风格 */

/* 底部价格行 */
.chat-product-footer-row { display: flex; align-items: center; justify-content: space-between; margin-top: 16rpx; }
.chat-product-price-box { display: flex; align-items: baseline; color: #ff6b35; line-height: 1; }
.price-symbol { font-size: 24rpx; font-weight: bold; }
.price-value { font-size: 40rpx; font-weight: bold; margin: 0 2rpx; font-family: DINAlternate-Bold, sans-serif; }
.price-unit { font-size: 22rpx; color: #ff6b35; }

.chat-product-btn { 
  margin: 0; padding: 0 32rpx; height: 60rpx; line-height: 60rpx;
  background: linear-gradient(90deg, #ff8f1f, #ff540a); /* 渐变背景 */
  color: #fff; font-size: 26rpx; border-radius: 10rpx;
  font-weight: 500;
  box-shadow: 0 4rpx 10rpx rgba(255, 84, 10, 0.3);
}
.chat-product-btn::after { border: none; }

/* 订单卡片特有 */
.chat-order-header { 
  display: flex; align-items: center; margin-bottom: 8rpx; 
  padding-bottom: 8rpx; border-bottom: 1px solid #f5f5f5;
}
.chat-order-label { font-size: 24rpx; color: #999; }
.chat-order-number { font-size: 24rpx; color: #666; font-family: monospace; }
.chat-order-footer-row { display: flex; align-items: center; justify-content: space-between; margin-top: auto; }
.chat-order-price { color: #ff6b35; font-size: 32rpx; font-weight: bold; }
.chat-order-time { font-size: 22rpx; color: #999; }

/* 底部区域 */
.chat-footer {
  flex-shrink: 0;
  background: #fff;
  border-top: 1px solid #f2f3f5;
  opacity: 0;
  transition: opacity 0.2s ease;
  transition-delay: 0.05s;
}
.chat-footer.visible {
  opacity: 1;
}

.chat-input-bar {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  gap: 8px;
  min-height: 50px;
}

.chat-input-wrapper {
  flex: 1;
  background: #f7f8fa;
  border-radius: 20px;
  padding: 0 12px;
  height: 36px;
  display: flex;
  align-items: center;
}
.chat-input { flex: 1; height: 36px; font-size: 14px; }
.chat-voice-input-placeholder { flex: 1; text-align: center; color: #666; font-size: 14px; }

.chat-input-icon { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; }
.chat-input-icon.active { opacity: 0.5; }
.chat-icon-img { width: 24px; height: 24px; }

/* 面板容器 */
.chat-panel-container {
  overflow: hidden;
  /* transition: height 0.2s ease; 移除动画，避免键盘弹起时布局滞后 */
  background: #f7f8fa;
}

.panel-content { height: 100%; display: flex; flex-direction: column; }
.panel-swiper { flex: 1; }
.panel-grid { display: flex; flex-wrap: wrap; padding: 16px; }
.panel-item { width: 25%; display: flex; flex-direction: column; align-items: center; margin-bottom: 16px; }
.panel-icon { width: 128rpx; height: 128rpx; background: #fff; padding: 0px; border-radius: 16px; margin-bottom: 8px; }
.panel-text { font-size: 13px; color: #333; }

/* 语音面板 */
.voice-panel { align-items: center; justify-content: center; padding: 20px 0; }
.voice-wave-container { display: flex; align-items: center; gap: 20px; height: 100%; }
.voice-wave-center { position: relative; width: 100px; height: 100px; display: flex; align-items: center; justify-content: center; }
.voice-icon-center { 
  position: absolute; left: 0; top: 0; width: 100%; height: 100%; 
  display: flex; align-items: center; justify-content: center; 
  z-index: 10; 
  background: #ff6b35; 
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
  transition: all 0.2s ease;
}
.voice-icon-center:active { transform: scale(0.95); box-shadow: 0 2px 6px rgba(255, 107, 53, 0.2); }
.voice-center-img { width: 50px; height: 50px; opacity: 1; }
.voice-center-img.recording { transform: scale(1.1); }
.voice-wave-bars { display: flex; gap: 3px; height: 40px; align-items: center; }
.voice-wave-bars.center { opacity: 0; pointer-events: none; } /* 隐藏中间波纹，因为被图标挡住了 */
.wave-bar { width: 4px; background: #ff6b35; border-radius: 2px; }

.voice-status-overlay {
  position: fixed; bottom: 400rpx; left: 50%; transform: translateX(-50%);
  white-space: nowrap; pointer-events: none; z-index: 999;
}
.voice-status-text {
  background: rgba(0,0,0,0.7); color: #fff; font-size: 28rpx; padding: 12rpx 24rpx; border-radius: 12rpx;
  transition: all 0.2s;
}
.voice-status-text.warning { background: #fa5151; }

/* 表情面板 */
.emoji-panel { height: 100%; }
.emoji-grid { display: flex; flex-wrap: wrap; padding: 16px; }
.emoji-item { width: 12.5%; height: 40px; display: flex; align-items: center; justify-content: center; font-size: 24px; }

</style>
