/**
 * 聊天服务统一出口
 * 职责：根据 dataMode 切换 mock/api，页面层不感知
 */
import { DATA_MODE } from '@/config/dataMode'
import * as chatMock from './chat.mock'
import * as chatApi from './chat.api'
import type { Conversation, ChatMessage } from '@/domains/chat/models'

const chatService = DATA_MODE === 'mock' ? chatMock : chatApi

export async function getConversations(): Promise<Conversation[]> {
    return chatService.getConversations()
}

export async function getMessages(
    conversationId: string,
    params?: { cursor?: string; limit?: number }
): Promise<{ list: ChatMessage[]; nextCursor?: string }> {
    return chatService.getMessages(conversationId, params)
}

export async function sendMessage(
    conversationId: string,
    msg: { type: ChatMessage['type']; content: any }
): Promise<{ serverId: string; createdAt: number }> {
    return chatService.sendMessage(conversationId, msg)
}

export async function uploadVoice(filePath: string): Promise<{ url: string; duration?: number }> {
    return chatService.uploadVoice(filePath)
}

export async function markRead(conversationId: string): Promise<void> {
    return chatService.markRead(conversationId)
}
