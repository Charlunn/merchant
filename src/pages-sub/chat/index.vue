/**
 * 聊天页
 * 职责：客服聊天对话界面
 * 使用者：用户
 */
<template>
  <view class="chat-page">
    <!-- 统一黄条诊断栏（真机必须可见） -->
    <view v-if="debugFloat"
      style="position: fixed; left: 0; right: 0; top: 120rpx; z-index: 999999;
      background: #ffeb3b; color:#000; padding: 12rpx; font-size: 22rpx; line-height: 1.4;">
      <text>DBG len={{ messages?.length || 0 }} renderLen={{ renderList.length }} lastType={{ messages?.[messages.length-1]?.type || '-' }} lastMsgType={{ messages?.[messages.length-1]?.messageType || '-' }} forceVisible={{ probeResult.forceVisible }}</text>
      <text style="display:block; margin-top: 4rpx;">qRect({{ probeResult.qRect }}) qChildren={{ probeResult.qChildren }} qMsgNodes={{ probeResult.qMsgNodes }}</text>
      <text style="display:block; margin-top: 4rpx;">msgRect({{ probeResult.msgRect }})</text>
    </view>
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
      :class="['chat-content', debugFloat ? 'dbg-force-top' : '', debugFloat && debugForceVisible ? 'dbg-force-visible-container' : '']"
      :scroll-top="scrollTop"
      :scroll-into-view="scrollIntoViewId"
      :scroll-with-animation="true"
      @scrolltoupper="handleScrollToUpper"
      @tap="handleMessageAreaClick"
      style="border: 2px solid red; background: rgba(255,0,0,0.05);"
    >
      <view class="chat-messages">
        <view
          v-for="(msg, index) in messages"
          :key="msg.id || index"
          :id="'msg-' + (msg.id || index)"
          class="chat-message-item"
          :class="{ 
            'chat-message-item-sent': getIsSelf(msg), 
            'chat-message-item-received': !getIsSelf(msg),
            'dbg-force-visible': debugFloat && debugForceVisible
          }"
        >
          <!-- 极简气泡兜底（只在 debug 时显示） -->
          <text v-if="debugFloat && debugForceVisible" 
            style="font-size: 24rpx; color: #111; max-width: 520rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; margin-bottom: 4rpx;">
            #{{index}} {{msg.type}}/{{msg.messageType}} {{msg.content || msg.text || ''}}
          </text>
          <!-- 头像（目标1：用户消息强制用 userStore.userAvatar，完全忽略 msg.avatar） -->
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
            <!-- 调试：如果 messageType 不匹配，显示调试信息（真机也显示） -->
            <view v-else-if="msg.messageType !== 'voice' && msg.messageType !== 'product' && msg.messageType !== 'order'" style="padding: 10px; background: red; color: white; font-size: 12px;">
              未匹配的消息类型: {{ msg.messageType }}, content: {{ msg.content }}, type: {{ msg.type }}
            </view>
            
            <!-- 语音消息（Step 3：动态宽度随时长增长） -->
            <view
              v-else-if="msg.messageType === 'voice'"
              class="voice-bubble"
              :class="{ 'is-self': getIsSelf(msg) }"
              :style="{ width: getVoiceBubbleWidth(msg?.content?.duration || msg?.duration) + 'rpx' }"
              @tap="handlePlayVoice(msg)"
            >
              <template v-if="!getIsSelf(msg)">
                <!-- 客服消息（左侧）：图标在左，秒数在右 -->
                <image class="voice-icon" src="/static/chat/icon-voice-wave-left.png" mode="aspectFit" />
                <text class="voice-duration">{{ formatVoiceDuration(msg) }}</text>
              </template>
              <template v-else>
                <!-- 用户消息（右侧）：秒数在左，图标在右 -->
                <text class="voice-duration">{{ formatVoiceDuration(msg) }}</text>
                <image class="voice-icon" src="/static/chat/icon-voice-wave-right.png" mode="aspectFit" />
              </template>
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
            @input="handleInputChange"
          />
          
          <!-- 语音输入模式：C3 防重复触发 -->
          <view
            v-else
            class="chat-voice-btn"
            @touchstart.stop.prevent="handleVoiceStart"
            @touchend.stop.prevent="handleVoiceEnd"
            @touchcancel.stop.prevent="handleVoiceCancel"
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
// 第1段：真机调试浮层开关（改为 false 可关闭）
const debugFloat = true
// 强制可见开关（用于验证节点是否存在）
const debugForceVisible = ref(true)

import { ref, computed, onMounted, onUnmounted, nextTick, getCurrentInstance } from 'vue'
import { navigateBack } from '@/utils/router'
import { useAuthStore } from '@/store/auth'
import { onHide, onReady } from '@dcloudio/uni-app'

const authStore = useAuthStore()
// 保存 getCurrentInstance 结果，避免在异步回调中获取失败
const instance = getCurrentInstance()
const proxy = instance?.proxy
const inst = instance // DOM 查询用
// 页面销毁标志，用于保护异步回调
let destroyed = false

// DOM 查询结果（用于黄条显示）
const probeResult = ref({
  qRect: 'h=0,b=0',
  qChildren: 0,
  qMsgNodes: 0,
  msgRect: 'minTop=0 maxBottom=0 avgH=0 zeroH=0 inView=0',
  forceVisible: 'off'
})

// DOM 查询函数（稳定可复现）
const runDomProbe = (reason) => {
  if (destroyed) return
  try {
    const q = uni.createSelectorQuery().in(proxy || inst)
    // 查询 .chat-content 的 boundingClientRect
    q.select('.chat-content').boundingClientRect()
    // 查询 .chat-content 的所有子节点
    q.selectAll('.chat-content *').boundingClientRect()
    // 查询 .chat-message-item 节点数量
    q.selectAll('.chat-message-item').boundingClientRect()
    q.exec((res) => {
      if (destroyed) return
      const rect = res?.[0] || {}
      const allChildren = res?.[1] || []
      const msgNodes = res?.[2] || []
      
      const rectStr = `h=${Math.round(rect.height || 0)},b=${Math.round(rect.bottom || 0)}`
      const childrenCount = Array.isArray(allChildren) ? allChildren.length : 0
      const msgCount = Array.isArray(msgNodes) ? msgNodes.length : 0
      
      // 计算消息节点 rect 统计信息
      let msgRectStr = 'minTop=0 maxBottom=0 avgH=0 zeroH=0 inView=0'
      if (Array.isArray(msgNodes) && msgNodes.length > 0) {
        const validNodes = msgNodes.filter(n => n && typeof n.top === 'number')
        if (validNodes.length > 0) {
          const tops = validNodes.map(n => n.top)
          const bottoms = validNodes.map(n => n.bottom)
          const heights = validNodes.map(n => n.height || 0)
          const minTop = Math.min(...tops)
          const maxBottom = Math.max(...bottoms)
          const zeroH = heights.filter(h => h <= 1).length
          const sumH = heights.reduce((a, b) => a + b, 0)
          const avgH = Math.round(sumH / heights.length)
          
          // 计算在视窗内的数量
          const rectTop = rect.top || 0
          const rectBottom = rect.bottom || 0
          const inViewCount = validNodes.filter(n => 
            n.bottom > rectTop && n.top < rectBottom
          ).length
          
          msgRectStr = `minTop=${Math.round(minTop)} maxBottom=${Math.round(maxBottom)} avgH=${avgH} zeroH=${zeroH} inView=${inViewCount}`
        }
      }
      
      probeResult.value = {
        qRect: rectStr,
        qChildren: childrenCount,
        qMsgNodes: msgCount,
        msgRect: msgRectStr,
        forceVisible: debugForceVisible.value ? 'on' : 'off'
      }
      
      console.log(`[Q] ${reason} - rect:`, rect, `children: ${childrenCount}`, `msgNodes: ${msgCount}`, `msgRect: ${msgRectStr}`)
    })
  } catch (e) {
    console.log(`[Q] ${reason} query error:`, e)
  }
}
const statusBarHeight = ref(0)
const shopName = ref('Apple产品影音数码专营店') // mock默认值
const scrollTop = ref(0)
const scrollIntoViewId = ref('') // 用于 scroll-into-view 滚动定位
const safeAreaBottom = ref(0)
const serviceAvatar = ref('https://img.yzcdn.cn/vant/ipad.jpeg') // 客服头像
// 目标1：使用 mine 页同源的 userStore.userAvatar（computed：avatar || defaultAvatar）
// 不再自己定义 userAvatar，直接使用 authStore.userAvatar

// Step 1: 强制统一 isSelf 判断
const userId = computed(() => authStore.userId || authStore.userInfo?.id || '')
function getIsSelf(msg) {
  // 1) from 优先
  if (msg.from !== undefined && msg.from !== null) {
    return msg.from === 'user' || msg.from === 'self'
  }
  // 2) role
  if (msg.role !== undefined && msg.role !== null) {
    return msg.role === 'user' || msg.role === 'customer' || msg.role === 'self'
  }
  // 3) senderId
  if (msg.senderId && userId.value) {
    return String(msg.senderId) === String(userId.value)
  }
  // 4) 兜底：type === 'sent'（当前 mock 数据使用）
  if (msg.type === 'sent') {
    return true
  }
  // 5) 如果 msg.isSelf 有
  if (typeof msg.isSelf === 'boolean') {
    return msg.isSelf
  }
  return false
}

// 输入相关状态
const inputMode = ref('text') // 'text' | 'voice'
const inputText = ref('')
const inputFocus = ref(false)
const panelOpen = ref(false)
const isRecording = ref(false)

// Step 3: 录音管理器（单例 + 状态机）
let recorderManager = null
let listenersInited = false
let recordState = 'idle' // 'idle' | 'starting' | 'recording' | 'stopping'
let pressToken = 0
let startTime = 0 // 记录开始时间，用于计算 duration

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

// Step 1：定位模板渲染数组
const renderSourceName = 'messages'
const renderList = computed(() => messages.value || [])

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
  
  // DOM 查询：页面 onReady 后触发
  onReady(() => {
    setTimeout(() => {
      runDomProbe('onReady')
    }, 50)
  })
  
  // Step 3: 初始化录音管理器（单例 + 只注册一次监听）
  // #ifdef MP-WEIXIN
  if (!recorderManager) {
    recorderManager = uni.getRecorderManager()
  }
  if (!listenersInited) {
    recorderManager.onStart(() => {
      recordState = 'recording'
      isRecording.value = true
      // #ifdef APP-PLUS || MP-WEIXIN
      if (import.meta.env.DEV) {
        console.log('[voice] onStart')
      }
      // #endif
    })
    recorderManager.onStop((res) => {
      recordState = 'idle'
      isRecording.value = false
      
      // #ifdef APP-PLUS || MP-WEIXIN
      if (import.meta.env.DEV) {
        console.log('[voice] onStop', res)
      }
      // #endif
      
      if (res.tempFilePath) {
        // Step 5: 计算 duration（双保险，clamp 到 60）
        let durationSec = 0
        if (res.duration) {
          durationSec = clampDurationSec(Math.ceil(res.duration / 1000))
        } else if (startTime > 0) {
          durationSec = clampDurationSec(Math.ceil((Date.now() - startTime) / 1000))
        } else {
          durationSec = 1 // 默认 1 秒
        }
        // 确保至少 1 秒
        if (durationSec < 1) durationSec = 1
        
        handleVoiceRecorded(res.tempFilePath, durationSec)
      } else {
        uni.showToast({ title: '录音失败/时间过短', icon: 'none' })
        // #ifdef APP-PLUS || MP-WEIXIN
        if (import.meta.env.DEV) {
          console.error('[voice] onStop: no tempFilePath')
        }
        // #endif
      }
    })
    recorderManager.onError((err) => {
      recordState = 'idle'
      isRecording.value = false
      console.error('[voice] onError', err)
      uni.showToast({ title: err.errMsg || '录音失败', icon: 'none' })
    })
    listenersInited = true
  }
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
  // Phase 3 优化：使用 scroll-into-view 方式，不依赖 createSelectorQuery / $scope，更稳定
  if (destroyed) return
  
  // 获取最后一条消息的 id
  const lastMsg = messages.value[messages.value.length - 1]
  if (lastMsg) {
    const msgId = lastMsg.id || `msg-${messages.value.length - 1}`
    // 使用 nextTick 确保 DOM 已更新
    nextTick(() => {
      if (destroyed) return
      scrollIntoViewId.value = `msg-${msgId}`
      // 滚动完成后清空 scrollIntoViewId，避免影响后续滚动
      setTimeout(() => {
        if (!destroyed) {
          scrollIntoViewId.value = ''
        }
      }, 300)
    })
  } else {
    // 降级方案：如果没有消息，使用 scrollTop（保留原有逻辑作为兜底）
    setTimeout(() => {
      if (destroyed) return
      try {
        const query = proxy ? uni.createSelectorQuery().in(proxy) : uni.createSelectorQuery()
        query.select('.chat-content').scrollOffset()
        query.exec((res) => {
          if (destroyed) return
          if (res && res[0]) {
            scrollTop.value = res[0].scrollHeight
          }
        })
      } catch (err) {
        console.warn('[chat] scrollToBottom failed:', err)
        if (!destroyed) {
          scrollTop.value = 999999
        }
      }
    }, 100)
  }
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

// 输入框内容变化（修复：统一取值逻辑，避免 "<Undefined>"）
const handleInputChange = (e) => {
  // 兼容写法：优先取 e.detail.value，其次 e.target.value，最后用 v-model 绑定的值
  const val = e?.detail?.value ?? e?.target?.value ?? inputText.value ?? ''
  // 统一转成 string，确保不会是 undefined
  const text = String(val || '')
  inputText.value = text
  // 调试日志：确保打印的是真实文本，不是 "<Undefined>"
  if (import.meta.env.DEV) {
    console.log('[chat] input changed', { text, time: Date.now() })
  }
}

// 发送消息
const handleSendMessage = () => {
  // 第1段：确认发送点击事件在真机是否触发
  console.error('[CHAT_DIAG] send tap fired', { 
    time: Date.now(),
    text: inputText?.value ?? inputText ?? '', 
  })
  // 修复：确保 text 是字符串，不会是 undefined
  const text = String(inputText.value || '').trim()
  if (import.meta.env.DEV) {
    console.log('[chat] send tap fired', { text, time: Date.now() })
  }
  if (!text) return
  
  // 添加到消息列表
  const newMsg = {
    id: 'msg_' + Date.now(),
    type: 'sent',
    messageType: 'text',
    content: text,
    time: getCurrentTime(),
    avatar: authStore.userAvatar // 目标1：使用 userStore.userAvatar
  }
  
  // 调试：确认消息对象结构
  if (import.meta.env.DEV) {
    console.log('[chat] adding message', { newMsg, messagesLength: messages.value.length })
    console.log('[chat] getIsSelf check', { 
      isSelf: getIsSelf(newMsg), 
      type: newMsg.type, 
      messageType: newMsg.messageType,
      content: newMsg.content 
    })
  }
  
  // 使用数组展开确保响应式更新（真机兼容性更好）
  // 强制触发响应式更新：先清空再重新赋值（真机兼容性）
  const currentMessages = [...messages.value]
  currentMessages.push(newMsg)
  messages.value = currentMessages
  
  // 调试：确认消息已添加
  if (import.meta.env.DEV) {
    console.log('[chat] message added', { 
      newLength: messages.value.length, 
      lastMsg: messages.value[messages.value.length - 1],
      allMessages: messages.value,
      messageType: messages.value[messages.value.length - 1]?.messageType,
      content: messages.value[messages.value.length - 1]?.content
    })
    // 强制触发 Vue 更新
    nextTick(() => {
      console.log('[chat] after nextTick, messages length:', messages.value.length)
      // 第2段：确认消息是否进入了"渲染分支"
      const last = messages.value[messages.value.length - 1]
      console.error('[CHAT_DIAG] last message snapshot', {
        keys: Object.keys(last || {}),
        last,
        type: last?.type,
        isSelf: last?.isSelf,
        messageType: last?.messageType,
        content: last?.content,
      })
      // DOM 查询：发送后触发（等待渲染完成）
      requestAnimationFrame(() => {
        setTimeout(() => {
          runDomProbe('afterSend')
        }, 50)
      })
    })
  }
  
  // 清空输入框
  inputText.value = ''
  
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
}

// Step 3.1: 语音开始（状态机 + 防重复 start）
const handleVoiceStart = () => {
  if (inputMode.value !== 'voice') return
  
  // #ifdef H5
  uni.showToast({ title: 'H5暂不支持录音', icon: 'none' })
  return
  // #endif
  
  // #ifdef MP-WEIXIN
  // DEV 打点
  if (import.meta.env.DEV) {
    console.log('[voice] pressStart')
  }
  
  pressToken++
  const currentToken = pressToken
  
  // 状态机：禁止重复 start
  if (recordState !== 'idle') {
    if (import.meta.env.DEV) {
      console.warn('[voice] pressStart: state not idle, current:', recordState)
    }
    return
  }
  
  recordState = 'starting'
  startTime = Date.now() // 记录开始时间（用于计算 duration）
  
  // 先关键盘、关面板
  inputFocus.value = false
  panelOpen.value = false
  uni.hideKeyboard && uni.hideKeyboard()
  
  // 请求权限
  uni.authorize({
    scope: 'scope.record',
    success: () => {
      // token 校验（防乱序）
      if (currentToken !== pressToken) {
        recordState = 'idle'
        if (import.meta.env.DEV) {
          console.warn('[voice] pressStart: token expired')
        }
        return
      }
      
      // 再次校验状态
      if (recordState !== 'starting') {
        if (import.meta.env.DEV) {
          console.warn('[voice] pressStart: state changed, current:', recordState)
        }
        return
      }
      
      try {
        recorderManager.start({
          duration: 60000, // 最大 60s
          format: 'mp3',
          sampleRate: 16000,
          numberOfChannels: 1,
          encodeBitRate: 96000,
          frameSize: 50
        })
        
        // DEV 打点
        if (import.meta.env.DEV) {
          console.log('[voice] start called')
        }
      } catch (e) {
        recordState = 'idle'
        console.error('[voice] start error:', e)
        uni.showToast({ title: e.errMsg || '录音失败', icon: 'none' })
      }
    },
    fail: () => {
      recordState = 'idle'
      uni.showToast({ title: '未开启麦克风权限，请到设置中开启', icon: 'none' })
      // 可引导打开设置
      uni.showModal({
        title: '提示',
        content: '需要麦克风权限才能录音，是否前往设置开启？',
        success: (res) => {
          if (res.confirm) {
            uni.openSetting()
          }
        }
      })
    }
  })
  // #endif
}

// Step 3.1: 语音结束（状态机 + token 防乱序）
const handleVoiceEnd = () => {
  if (inputMode.value !== 'voice') return
  
  // #ifdef MP-WEIXIN
  // DEV 打点
  if (import.meta.env.DEV) {
    console.log('[voice] pressEnd')
  }
  
  pressToken++ // token 失效，让之前 start 失效
  
  if (recordState === 'starting' || recordState === 'recording') {
    recordState = 'stopping'
    if (recorderManager) {
      recorderManager.stop()
      if (import.meta.env.DEV) {
        console.log('[voice] stop called')
      }
    }
  }
  // #endif
}

// Step 3.1: 语音取消（状态机 + token 防乱序）
const handleVoiceCancel = () => {
  if (inputMode.value !== 'voice') return
  
  // #ifdef MP-WEIXIN
  // DEV 打点
  if (import.meta.env.DEV) {
    console.log('[voice] pressCancel')
  }
  
  pressToken++ // token 失效
  
  if (recordState === 'starting' || recordState === 'recording') {
    recordState = 'stopping'
    if (recorderManager) {
      recorderManager.stop()
      if (import.meta.env.DEV) {
        console.log('[voice] stop called (cancel)')
      }
    }
  }
  
  recordState = 'idle'
  isRecording.value = false
  startTime = 0
  // #endif
}

// Step 3.2: 安全停止（生命周期兜底）
const safeStop = () => {
  // #ifdef MP-WEIXIN
  if (recorderManager && (recordState === 'recording' || recordState === 'starting')) {
    try {
      recorderManager.stop()
      if (import.meta.env.DEV) {
        console.log('[voice] safeStop: stop called')
      }
    } catch (e) {
      console.error('[voice] safeStop error:', e)
    }
  }
  // #endif
  recordState = 'idle'
  isRecording.value = false
  startTime = 0
}

// Step 3.3: 录音结束后先插入消息，再上传/发送
const handleVoiceRecorded = async (tempFilePath, durationSec) => {
  if (!tempFilePath) {
    uni.showToast({ title: '录音失败', icon: 'none' })
    return
  }
  
  // 第一步：插入本地语音消息（立刻显示）
  const localMsgId = 'msg_voice_local_' + Date.now()
  const localMsg = {
    id: localMsgId,
    type: 'sent',
    messageType: 'voice',
    content: {
      localPath: tempFilePath,
      url: '',
      duration: durationSec
    },
    status: 'sending', // 发送中状态
    time: getCurrentTime(),
    avatar: authStore.userAvatar
  }
  
  messages.value.push(localMsg)
  
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
  
  // 第二步：上传/发送
  try {
    // 如果有上传接口，调用 uploadVoice
    // 这里先用 mock，后续接接口只改这里
    const uploadRes = await uploadVoice(tempFilePath)
    
    // 更新消息状态
    const msgIndex = messages.value.findIndex(m => m.id === localMsgId)
    if (msgIndex !== -1) {
      messages.value[msgIndex].content.url = uploadRes.url || ''
      messages.value[msgIndex].status = 'sent'
      if (uploadRes.duration) {
        messages.value[msgIndex].content.duration = clampDurationSec(uploadRes.duration)
      }
    }
  } catch (error) {
    // 上传失败
    const msgIndex = messages.value.findIndex(m => m.id === localMsgId)
    if (msgIndex !== -1) {
      messages.value[msgIndex].status = 'failed'
    }
    console.error('[voice] upload failed:', error)
    uni.showToast({ title: '语音发送失败', icon: 'none' })
  }
}

// 上传语音（mock 实现，后续接接口只改这里）
async function uploadVoice(filePath) {
  // #ifdef APP-PLUS || MP-WEIXIN
  if (import.meta.env.DEV) {
    console.log('[voice] uploadVoice:', filePath)
  }
  // #endif
  
  // TODO: 接真实接口时，这里调用 uni.uploadFile 或 service
  // 现在 mock 返回假 url
  await new Promise(resolve => setTimeout(resolve, 500))
  return {
    url: `https://mock-cdn.example.com/voice/${Date.now()}.mp3`,
    duration: undefined
  }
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

// Step 1: 时长统一与 clamp（1~60秒）
const MIN_W = 120 // 最小宽度（rpx）
const MAX_W = 420 // 最大宽度（rpx，60s 时达到）

function clampDurationSec(d) {
  const n = Number(d || 0)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.min(60, Math.round(n)))
}

// Step 2: 根据时长计算气泡宽度（线性映射）
function getVoiceBubbleWidth(d) {
  const sec = clampDurationSec(d)
  const ratio = sec <= 0 ? 0 : sec / 60
  return Math.round(MIN_W + (MAX_W - MIN_W) * ratio)
}

// Step 1: 语音时长格式化（clamp 到 60s）
function formatVoiceDuration(msg) {
  const durationSec = clampDurationSec(msg?.content?.duration || msg?.duration || 0)
  return `${durationSec}"`
}

// 点击消息区域收起面板
const handleMessageAreaClick = () => {
  if (panelOpen.value) {
    panelOpen.value = false
  }
}

// Step 4: 点击播放语音
let currentAudioContext = null

const handlePlayVoice = (msg) => {
  if (!msg || msg.messageType !== 'voice') return
  
  const audioUrl = msg.content?.url || msg.content?.localPath || msg.voiceUrl
  if (!audioUrl) {
    uni.showToast({ title: '语音文件不存在', icon: 'none' })
    return
  }
  
  // 停止之前的播放
  if (currentAudioContext) {
    currentAudioContext.stop()
    currentAudioContext.destroy()
    currentAudioContext = null
  }
  
  // 创建新的音频上下文
  currentAudioContext = uni.createInnerAudioContext()
  currentAudioContext.src = audioUrl
  
  currentAudioContext.onPlay(() => {
    if (import.meta.env.DEV) {
      console.log('[voice] play started:', audioUrl)
    }
  })
  
  currentAudioContext.onEnded(() => {
    if (import.meta.env.DEV) {
      console.log('[voice] play ended')
    }
    if (currentAudioContext) {
      currentAudioContext.destroy()
      currentAudioContext = null
    }
  })
  
  currentAudioContext.onError((err) => {
    console.error('[voice] play error:', err)
    uni.showToast({ title: '播放失败', icon: 'none' })
    if (currentAudioContext) {
      currentAudioContext.destroy()
      currentAudioContext = null
    }
  })
  
  currentAudioContext.play()
}

// C3: 生命周期兜底（onHide + onUnmounted）
onHide(() => {
  safeStop()
})

onUnmounted(() => {
  // 标记页面已销毁，防止异步回调执行
  destroyed = true
  safeStop()
})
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

// Step 2：强制置顶（仅 debug 模式）
.dbg-force-top {
  position: relative !important;
  z-index: 9999 !important;
  opacity: 1 !important;
  transform: none !important;
  filter: none !important;
  font-size: 28rpx !important;
  color: #000 !important;
  overflow: visible !important;
}

// 强制可见容器（仅 debug 模式）
.dbg-force-visible-container {
  overflow: visible !important;
}

// 强制可见消息项（仅 debug 模式）
.dbg-force-visible {
  min-height: 80rpx !important;
  opacity: 1 !important;
  visibility: visible !important;
  transform: none !important;
  display: flex !important;
  outline: 2rpx solid #00c853 !important;
  background: rgba(0, 200, 83, 0.08) !important;
}

.chat-messages {
  display: flex;
  flex-direction: column;
  gap: var(--sp-md, 16px);
  min-height: 100%;
}

.chat-message-item {
  display: flex !important; // 确保 flex 生效
  flex-direction: row; // 目标2：统一用 row，不用 row-reverse
  align-items: flex-start;
  margin-bottom: var(--sp-md, 16px);
  width: 100% !important; // 目标2：占满宽度
  box-sizing: border-box;
  padding: 0 24rpx; // 目标2：保持现有边距
  
  &-sent {
    // 目标2：用 row + flex-end 实现最稳贴边（不要依赖 row-reverse）
    flex-direction: row !important;
    justify-content: flex-end !important; // 整体靠右，头像贴着右边
    margin-right: calc(-1 * var(--sp-md, 16px)) !important; // 抵消父容器的 padding-right，让头像贴着视窗右边
    padding-right: 0 !important; // 确保消息行贴着右边
    
    .chat-message-avatar {
      margin-left: var(--sp-sm, 8px);
      margin-right: 0 !important; // 头像贴着视窗右边
      flex-shrink: 0;
      order: 2; // 目标2：头像在右（通过 order 调整顺序）
    }
    
    .chat-message-content {
      display: flex;
      flex-direction: column;
      align-items: flex-end !important; // 目标2：消息内容右对齐
      margin-right: 0 !important;
      order: 1; // 目标2：内容在左（通过 order 调整顺序）
    }
  }
  
  &-received {
    flex-direction: row; // 头像在左，消息在右
    justify-content: flex-start !important; // 目标2：整体靠左
    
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
  width: 40px !important; // 确保头像尺寸生效
  height: 40px !important; // 确保头像尺寸生效
  border-radius: 50% !important; // 确保圆形生效
  background-color: var(--c-bg-secondary, #f7f8fa) !important; // 确保背景色生效
  overflow: hidden;
  flex-shrink: 0;
  display: block !important; // 确保头像显示
}

.chat-message-content {
  display: flex;
  flex-direction: column; // 目标2：msg-body 用 flex 列
  max-width: 70%; // 目标2：不要撑满导致无法贴边
  min-width: 0;
  flex: 0 1 auto;
}

// 用户消息内容贴着右边
.chat-message-item-sent .chat-message-content {
  margin-right: 0 !important;
  padding-right: 0 !important;
}

// 文本消息气泡
.chat-message-bubble {
  max-width: 100%;
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  border-radius: var(--radius-md, 8px);
  word-wrap: break-word;
  
  &-sent {
    background-color: #FFEFDF !important; // 确保背景色生效
    color: #ff6b35 !important; // 确保文字颜色生效
    align-self: flex-end; // 右对齐
    margin-left: auto !important; // 目标2：确保右侧气泡靠右
  }
  
  &-received {
    background-color: var(--c-bg-primary, #ffffff) !important; // 确保背景色生效
    color: var(--c-text-primary, #323233) !important; // 确保文字颜色生效
    align-self: flex-start; // 左对齐
  }
}

.chat-message-text {
  font-size: var(--fs-base, 14px);
  line-height: 1.5;
  word-break: break-word;
  color: inherit !important; // 继承父元素的颜色，确保文本可见
}

// Step 4: 语音气泡样式（动态宽度，保证内容对齐）
.voice-bubble {
  display: flex;
  align-items: center;
  justify-content: space-between; // Step 4: 让图标和秒数分布更稳
  gap: 10rpx;
  padding: 14rpx 18rpx;
  border-radius: 18rpx;
  box-sizing: border-box;
  cursor: pointer;
  min-width: 120rpx; // Step 4: 防止太窄挤压
  max-width: 420rpx; // Step 4: 60s 时达到最大宽度
}

// 客服消息（左侧）：背景白色
.chat-message-item-received .voice-bubble {
  background: #fff;
}

// 用户消息（右侧）：背景色沿用现有用户气泡色
.chat-message-item-sent .voice-bubble {
  background: rgba(255, 122, 0, 0.12);
}

.voice-icon {
  width: 34rpx;
  height: 34rpx;
  flex: 0 0 auto; // Step 4: 防止宽度增长时挤压
}

.voice-duration {
  font-size: 26rpx;
  color: #666;
  line-height: 1;
  white-space: nowrap;
  flex: 0 0 auto; // Step 4: 防止宽度增长时挤压
}

// 目标4：调试标记已删除

// 商品卡片
.chat-product-card {
  max-width: 280px;
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: var(--radius-md, 8px);
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  align-self: flex-start; // 默认左对齐（客服消息）
}

// 目标2：用户消息时卡片也右对齐
.chat-message-item-sent .chat-product-card {
  align-self: flex-end !important; // 用户消息右对齐
  margin-left: auto !important; // 目标2：确保右侧卡片靠右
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
}

// 目标2：用户消息时卡片也右对齐
.chat-message-item-sent .chat-order-card {
  align-self: flex-end !important; // 用户消息右对齐
  margin-left: auto !important; // 目标2：确保右侧卡片靠右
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
