/**
 * 聊天领域模型
 * 职责：定义 UI 层统一使用的数据模型，与接口字段解耦
 * 使用者：聊天页面、消息列表页面、chatStore
 */

/** 会话列表项 */
export interface Conversation {
    id: string
    title: string
    avatar: string
    lastMessage: string
    lastTime: number // timestamp (ms)
    unreadCount: number
}

/** 聊天消息 */
export interface ChatMessage {
    id: string
    conversationId: string
    from: 'user' | 'service' // 决定左右布局
    type: 'text' | 'product' | 'order' | 'voice' | 'systemTime'
    content: any // 不同 type 的 payload
    createdAt: number // timestamp (ms)
    status?: 'sending' | 'sent' | 'failed' // 预留，乐观更新
}

/** 文本消息 content */
export interface TextContent {
    text: string
}

/** 商品卡片 content */
export interface ProductContent {
    productId?: string
    productImage: string
    productTitle: string
    productTag?: string
    productPrice: string
}

/** 订单卡片 content */
export interface OrderContent {
    orderId?: string
    orderNumber: string
    productImage: string
    productTitle: string
    orderPrice: string
    orderTime: string
}

/** 语音消息 content */
export interface VoiceContent {
    url: string // 音频文件 URL
    duration: number // 秒
    tempFilePath?: string // 小程序临时路径（上传前）
}
