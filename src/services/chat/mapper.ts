/**
 * 聊天数据映射器
 * 职责：将 API 字段映射为领域模型，统一接口差异
 * 使用者：chat service
 */
import type { Conversation, ChatMessage } from '@/domains/chat/models'
import type { ApiConversation, ApiMessage } from './types'

/**
 * 映射会话项
 */
export function mapConversation(apiItem: ApiConversation): Conversation {
  return {
    id: apiItem.id || '',
    title: apiItem.title || apiItem.shopName || '客服',
    avatar: apiItem.avatar || '',
    lastMessage: apiItem.lastMessage || apiItem.lastMsg || '',
    lastTime: apiItem.lastTime || apiItem.createTime || apiItem.timestamp || Date.now(),
    unreadCount: apiItem.unreadCount ?? apiItem.unread ?? 0
  }
}

/**
 * 映射消息项
 */
export function mapMessage(apiItem: ApiMessage, conversationId: string, myUserId?: string): ChatMessage {
  // 统一 from 字段：'user' | 'service'
  let from: 'user' | 'service' = 'service'
  if (apiItem.from === 'user' || apiItem.from === 'customer') {
    from = 'user'
  } else if (apiItem.from === 'service' || apiItem.from === 'shop') {
    from = 'service'
  } else if (apiItem.role === 'customer') {
    from = 'user'
  } else if (apiItem.senderId && myUserId && String(apiItem.senderId) === String(myUserId)) {
    from = 'user'
  } else if (apiItem.isSelf === true) {
    from = 'user'
  } else if (apiItem.senderType === 'user') {
    from = 'user'
  }

  // 统一 type 字段
  const type = (apiItem.type || apiItem.messageType || 'text') as ChatMessage['type']

  // 统一时间字段
  const createdAt = apiItem.createdAt || apiItem.createTime || apiItem.timestamp || Date.now()

  // 构建 content（根据 type）
  let content: any = {}
  if (type === 'text') {
    content = { text: apiItem.content || apiItem.text || '' }
  } else if (type === 'product') {
    content = {
      productId: apiItem.productId,
      productImage: apiItem.productImage || '',
      productTitle: apiItem.productTitle || '',
      productTag: apiItem.productTag,
      productPrice: apiItem.productPrice || ''
    }
  } else if (type === 'order') {
    content = {
      orderId: apiItem.orderId,
      orderNumber: apiItem.orderNumber || '',
      productImage: apiItem.productImage || '',
      productTitle: apiItem.productTitle || '',
      orderPrice: apiItem.orderPrice || '',
      orderTime: apiItem.orderTime || ''
    }
  } else if (type === 'voice') {
    content = {
      url: apiItem.voiceUrl || '',
      duration: apiItem.duration || 0,
      tempFilePath: apiItem.tempFilePath
    }
  }

  return {
    id: apiItem.id || apiItem.msgId || '',
    conversationId: apiItem.conversationId || conversationId,
    from,
    type,
    content,
    createdAt,
    status: 'sent' // 默认已发送，乐观更新时可能为 'sending'/'failed'
  }
}
