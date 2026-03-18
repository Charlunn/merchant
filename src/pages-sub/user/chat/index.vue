<template>
  <view class="chat-page">
    <OverlayNavBar :title="shopName" :withSpacer="true" />

    <scroll-view
      class="chat-scroll"
      scroll-y
      :scroll-into-view="scrollIntoViewId"
      :scroll-with-animation="true"
      @scrolltoupper="handleLoadMore"
    >
      <view class="chat-list">
        <view v-for="item in viewMessages" :key="item.id" :id="`msg-${item.id}`" class="chat-row" :class="item.isSelf ? 'is-self' : ''">
          <image class="avatar" :src="item.isSelf ? authStore.userAvatar : serviceAvatar" mode="aspectFill" />
          <view class="bubble" :class="item.isSelf ? 'bubble-self' : 'bubble-peer'">
            <text v-if="item.type === 'text'" class="text">{{ item.text }}</text>
            <image
              v-else-if="item.type === 'image'"
              class="img"
              :src="item.imageUrl"
              mode="widthFix"
              @click="previewImage(item.imageUrl)"
            />
            <view v-else-if="item.type === 'voice'" class="voice" @click="playVoice(item)">
              <text>{{ formatVoice(item.voiceDuration) }}</text>
            </view>
            <view v-else-if="item.type === 'product'" class="card">
              <image class="card-img" :src="item.productImage" mode="aspectFill" />
              <view class="card-main">
                <text class="card-title">{{ item.productTitle }}</text>
                <text class="card-price">¥{{ item.productPrice }}</text>
              </view>
            </view>
            <view v-else-if="item.type === 'order'" class="card">
              <image class="card-img" :src="item.productImage" mode="aspectFill" />
              <view class="card-main">
                <text class="card-title">订单号：{{ item.orderNumber }}</text>
                <text class="card-price">¥{{ item.orderPrice }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="chat-input-wrap">
      <view class="action" @click="pickImage">+</view>
      <input
        v-model="inputText"
        class="chat-input"
        type="text"
        placeholder="请输入消息"
        :adjust-position="false"
        @confirm="handleSendText"
      />
      <view class="send" @click="handleSendText">发送</view>
    </view>
  </view>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useAuthStore } from '@/store/auth'
import { useChatStore } from '@/store/chat'

const authStore = useAuthStore()
const chatStore = useChatStore()

const shopName = ref('客服')
const conversationId = ref('')
const inputText = ref('')
const scrollIntoViewId = ref('')
const serviceAvatar = ref('https://img.yzcdn.cn/vant/ipad.jpeg')
const loadingMore = ref(false)

const viewMessages = computed(() => {
  const list = chatStore.getMessages(conversationId.value || '')
  return list.map((msg) => {
    if (msg.type === 'text') {
      return {
        id: msg.id,
        type: 'text',
        text: msg.content?.text || '',
        isSelf: msg.from === 'user'
      }
    }

    if (msg.type === 'image') {
      return {
        id: msg.id,
        type: 'image',
        imageUrl: msg.content?.url || '',
        isSelf: msg.from === 'user'
      }
    }

    if (msg.type === 'voice') {
      return {
        id: msg.id,
        type: 'voice',
        voiceUrl: msg.content?.url || '',
        voiceDuration: msg.content?.duration || 0,
        isSelf: msg.from === 'user'
      }
    }

    if (msg.type === 'product') {
      return {
        id: msg.id,
        type: 'product',
        productImage: msg.content?.productImage || '',
        productTitle: msg.content?.productTitle || '',
        productPrice: msg.content?.productPrice || '',
        isSelf: msg.from === 'user'
      }
    }

    if (msg.type === 'order') {
      return {
        id: msg.id,
        type: 'order',
        productImage: msg.content?.productImage || '',
        orderNumber: msg.content?.orderNumber || '',
        orderPrice: msg.content?.orderPrice || '',
        isSelf: msg.from === 'user'
      }
    }

    return {
      id: msg.id,
      type: 'text',
      text: '[暂不支持的消息类型]',
      isSelf: msg.from === 'user'
    }
  })
})

const parseRoute = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage?.options || {}
  const peerId = options.conversationId || options.shopId || ''
  conversationId.value = String(peerId)
  shopName.value = decodeURIComponent(options.shopName || '客服')
}

const scrollToBottom = async () => {
  await nextTick()
  const last = viewMessages.value[viewMessages.value.length - 1]
  if (last?.id) {
    scrollIntoViewId.value = `msg-${last.id}`
  }
}

const initChat = async () => {
  if (!conversationId.value) return
  chatStore.setActiveConversation(conversationId.value)
  chatStore.initSocket()
  await chatStore.fetchMessages(conversationId.value, { refresh: true, pageSize: 20 })
  await chatStore.markRead(conversationId.value).catch(() => {})
  scrollToBottom()
}

const handleLoadMore = async () => {
  if (loadingMore.value || !conversationId.value) return
  if (chatStore.hasMoreByConv[conversationId.value] === false) return
  loadingMore.value = true
  try {
    await chatStore.fetchMessages(conversationId.value, { refresh: false, pageSize: 20 })
  } finally {
    loadingMore.value = false
  }
}

const handleSendText = async () => {
  const text = inputText.value.trim()
  if (!text || !conversationId.value) return
  inputText.value = ''
  await chatStore.sendText(conversationId.value, text)
  scrollToBottom()
}

const pickImage = () => {
  if (!conversationId.value) return
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed', 'original'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const filePath = res.tempFilePaths?.[0]
      if (!filePath) return
      await chatStore.sendImage(conversationId.value, filePath)
      scrollToBottom()
    }
  })
}

const previewImage = (url) => {
  if (!url) return
  uni.previewImage({ urls: [url], current: url })
}

let audioContext = null
const playVoice = (item) => {
  const url = item?.voiceUrl
  if (!url) return
  if (!audioContext) {
    audioContext = uni.createInnerAudioContext()
    audioContext.obeyMuteSwitch = false
  }
  audioContext.src = url
  audioContext.play()
}

const formatVoice = (duration) => `${Math.max(1, Number(duration || 0))}"`

onMounted(async () => {
  parseRoute()
  await initChat()
})

onShow(async () => {
  if (!conversationId.value) parseRoute()
  if (!conversationId.value) return
  chatStore.setActiveConversation(conversationId.value)
  await chatStore.markRead(conversationId.value).catch(() => {})
})

onHide(() => {
  if (conversationId.value) {
    chatStore.markRead(conversationId.value).catch(() => {})
  }
  chatStore.clearActiveConversation()
})
</script>

<style scoped lang="scss">
.chat-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f7f8fa;
}

.chat-scroll {
  flex: 1;
  min-height: 0;
}

.chat-list {
  padding: 24rpx;
}

.chat-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.chat-row.is-self {
  flex-direction: row-reverse;
}

.avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  flex-shrink: 0;
  background: #eee;
}

.bubble {
  max-width: 520rpx;
  padding: 20rpx;
  border-radius: 16rpx;
  word-break: break-all;
}

.bubble-self {
  background: rgba(31, 130, 236, 0.14);
  color: #333;
}

.bubble-peer {
  background: #fff;
  color: #333;
}

.text {
  font-size: 28rpx;
}

.img {
  width: 360rpx;
  border-radius: 12rpx;
}

.voice {
  font-size: 28rpx;
}

.card {
  width: 420rpx;
  display: flex;
  gap: 12rpx;
}

.card-img {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  background: #f2f3f5;
}

.card-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-title {
  font-size: 26rpx;
  color: #333;
}

.card-price {
  font-size: 26rpx;
  color: #1f82ec;
}

.chat-input-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 18rpx 20rpx calc(18rpx + env(safe-area-inset-bottom));
  background: #fff;
  border-top: 1px solid #ececec;
}

.action {
  width: 68rpx;
  height: 68rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44rpx;
  color: #666;
  background: #f4f5f6;
}

.chat-input {
  flex: 1;
  height: 68rpx;
  background: #f4f5f6;
  border-radius: 12rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
}

.send {
  width: 88rpx;
  text-align: center;
  font-size: 28rpx;
  color: #1f82ec;
}
</style>
