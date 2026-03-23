/**
 * 聊天领域模型（兼容层）
 * 职责：re-export shared 类型，保持向后兼容
 * 使用者：domains 层其他文件（如需引用，建议直接使用 @/shared/models/chat）
 * 
 * 注意：类型定义已迁移至 @/shared/models/chat，此文件仅做兼容层
 */
export type {
    Conversation,
    ChatMessage,
    ChatMessageContent,
    TextContent,
    ImageContent,
    ProductContent,
    OrderContent,
    VoiceContent,
    SystemTimeContent
} from '@/shared/models/chat'
