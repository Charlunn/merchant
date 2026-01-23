/**
 * 聊天服务 Mock 实现
 * 职责：提供 mock 数据，用于开发和测试
 */
import type { Conversation, ChatMessage } from '@/domains/chat/models'
import { mapConversation, mapMessage } from './mapper'
import type { ApiConversation, ApiMessage } from './types'

/** Mock 会话列表 */
const mockConversations: ApiConversation[] = [
  {
    id: 'conv_service_001',
    shopName: 'Apple产品影音数码专营店',
    title: 'Apple产品影音数码专营店',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    lastMessage: '感谢您的支持和理解,小客服这边会加倍努力...',
    lastTime: Date.now() - 1000 * 60 * 5,
    unreadCount: 1
  },
  {
    id: 'conv_service_002',
    shopName: 'Apple产品影音数码专营店',
    title: 'Apple产品影音数码专营店',
    avatar: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    lastMessage: '感谢您的支持和理解,小客服这边会加倍努力...',
    lastTime: Date.now() - 1000 * 60 * 60 * 24,
    unreadCount: 0
  }
]

/** Mock 消息列表（按会话ID） */
const mockMessagesByConv: Record<string, ApiMessage[]> = {
  conv_service_001: [
    {
      id: 'msg_1',
      from: 'service',
      type: 'text',
      content: '您好,请问有什么需要小客服为您做的',
      createdAt: Date.now() - 1000 * 60 * 60 * 2
    },
    {
      id: 'msg_2',
      from: 'user',
      type: 'text',
      content: '这款商品现在有没有优惠?',
      createdAt: Date.now() - 1000 * 60 * 60 * 2 + 60000
    },
    {
      id: 'msg_3',
      from: 'service',
      type: 'product',
      productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片...',
      productTag: '99新 iPhone',
      productPrice: '¥5.21/天',
      createdAt: Date.now() - 1000 * 60 * 60 * 2 + 120000
    },
    {
      id: 'msg_4',
      from: 'service',
      type: 'text',
      content: '现在下单,包邮到家。',
      createdAt: Date.now() - 1000 * 60 * 60 * 2 + 180000
    },
    {
      id: 'msg_5',
      from: 'service',
      type: 'order',
      orderNumber: '777788889999',
      productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片...',
      orderPrice: '666',
      orderTime: '2026-01-15 10:20',
      createdAt: Date.now() - 1000 * 60 * 60 * 2 + 240000
    }
  ]
}

export async function getConversations(): Promise<Conversation[]> {
  await new Promise(resolve => setTimeout(resolve, 300))
  return mockConversations.map(mapConversation)
}

export async function getMessages(
  conversationId: string,
  params?: { cursor?: string; limit?: number }
): Promise<{ list: ChatMessage[]; nextCursor?: string }> {
  await new Promise(resolve => setTimeout(resolve, 200))
  const messages = mockMessagesByConv[conversationId] || []
  // 从 authStore 获取 myUserId
  const { useAuthStore } = await import('@/store/auth')
  const authStore = useAuthStore()
  const myUserId = authStore.userId || authStore.userInfo?.id || ''
  return {
    list: messages.map(msg => mapMessage(msg, conversationId, myUserId)),
    nextCursor: undefined
  }
}

export async function sendMessage(
  conversationId: string,
  msg: { type: ChatMessage['type']; content: any }
): Promise<{ serverId: string; createdAt: number }> {
  await new Promise(resolve => setTimeout(resolve, 500))
  return {
    serverId: 'msg_' + Date.now(),
    createdAt: Date.now()
  }
}

export async function uploadVoice(filePath: string): Promise<{ url: string; duration?: number }> {
  await new Promise(resolve => setTimeout(resolve, 800))
  return {
    url: `https://mock-cdn.example.com/voice/${Date.now()}.mp3`,
    duration: 5
  }
}

export async function markRead(conversationId: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 100))
}
