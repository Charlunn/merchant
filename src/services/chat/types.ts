/**
 * 聊天服务类型定义（接口层）
 * 职责：定义 API 返回的原始数据结构
 */

/** API 会话项（示例，根据真实接口调整） */
export interface ApiConversation {
  id: string
  shopName?: string
  title?: string
  avatar?: string
  lastMsg?: string
  lastMessage?: string
  lastTime?: number
  createTime?: number
  timestamp?: number
  unreadCount?: number
  unread?: number
}

/** API 消息项（示例，根据真实接口调整） */
export interface ApiMessage {
  id: string
  conversationId?: string
  msgId?: string
  from?: 'user' | 'service' | 'customer' | 'shop'
  role?: 'customer' | 'service'
  senderId?: string
  senderType?: 'user' | 'service'
  isSelf?: boolean
  type?: 'text' | 'product' | 'order' | 'voice'
  messageType?: 'text' | 'product' | 'order' | 'voice'
  content?: string
  text?: string
  data?: any
  createdAt?: number
  createTime?: number
  timestamp?: number
  // 扩展字段
  productImage?: string
  productTitle?: string
  productTag?: string
  productPrice?: string
  orderNumber?: string
  orderPrice?: string
  orderTime?: string
  voiceUrl?: string
  duration?: number
  tempFilePath?: string
}
