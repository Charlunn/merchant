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
  extend?: string | Record<string, any> | null
  data?: any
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
