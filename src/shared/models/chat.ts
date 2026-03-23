/**
 * 聊天领域模型（共享类型定义）
 * 职责：定义聊天相关的类型/接口/枚举，供 services、domains、components 等层使用
 * 位置：shared/models（纯类型，无业务逻辑，无运行时依赖）
 */

/** 会话列表项 */
export interface Conversation {
    id: string
    title: string
    avatar: string
    lastMessage: string
    lastTime: number // timestamp (ms)
    unreadCount: number
    merchantId?: string
    shopId?: string
}

/** 聊天消息 */
export interface ChatMessage {
    id: string
    conversationId: string
    from: 'user' | 'service' // 决定左右布局
    type: 'text' | 'product' | 'order' | 'voice' | 'image' | 'systemTime'
    content: ChatMessageContent
    createdAt: number // timestamp (ms)
    status?: 'sending' | 'sent' | 'failed' // 预留，乐观更新
}

/** 文本消息 content */
export interface TextContent {
    text: string
}

/** 图片消息 content */
export interface ImageContent {
    url: string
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

/** 系统时间消息 content */
export interface SystemTimeContent {
    text: string
}

export type ChatMessageContent =
    | TextContent
    | ImageContent
    | ProductContent
    | OrderContent
    | VoiceContent
    | SystemTimeContent
