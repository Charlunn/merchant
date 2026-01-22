/**
 * 聊天服务 API 实现（真实接口）
 * 职责：调用真实后端接口
 * 注意：先占位，后续接真接口时只需改此文件和 mapper.ts
 */
import { get, post } from '../request'
import type { Conversation, ChatMessage } from '@/domains/chat/models'
import { mapConversation, mapMessage } from './mapper'
import type { ApiConversation, ApiMessage } from './types'

export async function getConversations(): Promise<Conversation[]> {
    const res = await get<ApiConversation[]>('/api/chat/conversations')
    return (res || []).map(mapConversation)
}

export async function getMessages(
    conversationId: string,
    params?: { cursor?: string; limit?: number }
): Promise<{ list: ChatMessage[]; nextCursor?: string }> {
    const res = await get<{ list: ApiMessage[]; nextCursor?: string }>(
        `/api/chat/conversations/${conversationId}/messages`,
        params
    )
    // 从 authStore 获取 myUserId（在调用处传入，避免循环依赖）
    const { useAuthStore } = await import('@/store/auth')
    const authStore = useAuthStore()
    const myUserId = authStore.userId || authStore.userInfo?.id || ''
    return {
        list: (res?.list || []).map(msg => mapMessage(msg, conversationId, myUserId)),
        nextCursor: res?.nextCursor
    }
}

export async function sendMessage(
    conversationId: string,
    msg: { type: ChatMessage['type']; content: any }
): Promise<{ serverId: string; createdAt: number }> {
    const res = await post<{ id: string; createdAt: number }>('/api/chat/messages', {
        conversationId,
        ...msg
    })
    return {
        serverId: res.id,
        createdAt: res.createdAt
    }
}

export async function uploadVoice(filePath: string): Promise<{ url: string; duration?: number }> {
    // TODO: 使用 uni.uploadFile 上传
    const res = await post<{ url: string; duration?: number }>('/api/chat/upload-voice', {
        filePath
    })
    return res
}

export async function markRead(conversationId: string): Promise<void> {
    await post(`/api/chat/conversations/${conversationId}/read`)
}
