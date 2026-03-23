/**
 * 聊天接口类型
 * 职责：定义聊天接口入参与出参的结构类型
 * 使用者：聊天 API 服务、字段映射层
 */
type JsonRecord = Record<string, unknown>

export interface ApiEnvelope<T> {
  code?: number
  msg?: string
  data?: T
}

export interface ApiConversation {
  id?: string | number
  peerId?: string | number
  peerName?: string
  peerAvatar?: string
  peerAvatarUrl?: string
  unreadCount?: number
  lastMsgContent?: string
  lastMsgTime?: string | number
  createTime?: string | number
  updateTime?: string | number
  timestamp?: number
  title?: string
  avatar?: string
  lastMessage?: string
  lastMsg?: string
  lastTime?: number
  unread?: number
  merchantId?: string | number
  shopId?: string | number
  storeId?: string | number
}

export interface ApiMessage {
  id?: string
  msgId?: string
  conversationId?: string
  from?: 'user' | 'service' | 'customer' | 'shop'
  role?: 'customer' | 'service'
  senderId?: string | number
  senderType?: 'user' | 'service'
  isSelf?: boolean
  fromId?: string | number
  toId?: string | number
  type?: number | string
  msgType?: number | string
  msgKind?: number | string
  messageType?: number | string
  content?: string
  text?: string
  extend?: string | JsonRecord | null
  data?: unknown
  createdAt?: number
  createTime?: string | number
  updateTime?: string | number
  timestamp?: number | string
  status?: number
}

export interface ApiSendMessageResp {
  id?: string
  msgId?: string
  createdAt?: number | string
  timestamp?: number | string
}
