/**
 * 通知服务
 * 职责：提供通知列表、详情、已读和关闭能力，并负责字段归一化
 * 使用者：首页通知区、通知详情页、通知状态 Store
 */
import { del, get, post } from '@/services/request'

const NOTIFICATION_TYPE_LABELS = {
  order_new: '新订单通知',
  order_return: '退租通知',
  refund: '退款通知',
  system: '系统通知'
}

const MOCK_NOTIFICATIONS = [
  {
    id: 'mock-order-new',
    type: 'order_new',
    title: '新订单通知',
    content: '您有一条新的租赁订单待处理，请尽快前往订单列表确认。',
    detail: '订单已进入待确认状态。建议尽快处理，避免影响用户下单体验。',
    actionUrl: '/pages-sub/trade/order/list?tab=all',
    createdAt: '2026-03-20 09:30:00',
    priority: 3
  },
  {
    id: 'mock-order-return',
    type: 'order_return',
    title: '退租通知',
    content: '您有一条退租订单待处理，请及时安排验收。',
    detail: '用户已发起退租申请，请前往订单详情查看退租时间与设备状态。',
    actionUrl: '/pages-sub/trade/order/pending-return',
    createdAt: '2026-03-20 08:15:00',
    priority: 2
  },
  {
    id: 'mock-system-maintenance',
    type: 'system',
    title: '系统通知',
    content: '通知模块已切到动态数据结构，当前使用本地演示数据。',
    detail: '后续接入 /merchant/notification 相关接口后，首页和详情页可直接复用当前逻辑。',
    actionUrl: '',
    createdAt: '2026-03-19 18:00:00',
    priority: 1
  }
]

async function withDevNotificationFallback(label, requestTask, fallbackTask) {
  try {
    return await requestTask()
  } catch (error) {
    if (!import.meta.env.DEV) {
      throw error
    }

    console.warn(`[notification] ${label} failed, fallback to mock data`, error)
    return fallbackTask()
  }
}

function toNumber(value, defaultValue = 0) {
  const num = Number(value)
  return Number.isFinite(num) ? num : defaultValue
}

function normalizeId(value) {
  if (value === undefined || value === null || value === '') return `notification-${Date.now()}`
  return String(value)
}

function normalizeDateTime(value) {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(String(value).replace(/-/g, '/'))
  if (Number.isNaN(date.getTime())) return String(value)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

function formatRelativeTime(value) {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(String(value).replace(/-/g, '/'))
  if (Number.isNaN(date.getTime())) return ''

  const diff = Date.now() - date.getTime()
  if (diff < 60 * 1000) return '刚刚'
  if (diff < 60 * 60 * 1000) return `${Math.max(1, Math.floor(diff / (60 * 1000)))}分钟前`
  if (diff < 24 * 60 * 60 * 1000) return `${Math.max(1, Math.floor(diff / (60 * 60 * 1000)))}小时前`
  if (diff < 7 * 24 * 60 * 60 * 1000) return `${Math.max(1, Math.floor(diff / (24 * 60 * 60 * 1000)))}天前`

  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${month}-${day}`
}

function extractNotificationList(resp) {
  if (Array.isArray(resp)) return resp
  if (Array.isArray(resp?.data)) return resp.data
  if (Array.isArray(resp?.rows)) return resp.rows
  if (Array.isArray(resp?.data?.rows)) return resp.data.rows
  if (Array.isArray(resp?.list)) return resp.list
  if (Array.isArray(resp?.data?.list)) return resp.data.list
  return []
}

function extractNotificationDetail(resp) {
  if (resp?.data && typeof resp.data === 'object' && !Array.isArray(resp.data)) return resp.data
  if (resp && typeof resp === 'object' && !Array.isArray(resp)) return resp
  return {}
}

export function normalizeNotification(item = {}) {
  const createdAt = normalizeDateTime(item.createdAt || item.createTime || item.createdTime || item.time)
  const type = item.type || item.bizType || item.noticeType || 'system'

  return {
    id: normalizeId(item.id || item.noticeId || item.messageId),
    type,
    title: item.title || item.noticeTitle || NOTIFICATION_TYPE_LABELS[type] || '通知消息',
    content: item.content || item.description || item.noticeContent || item.summary || '',
    detail: item.detail || item.content || item.noticeContent || item.summary || '',
    actionUrl: item.actionUrl || item.link || item.targetUrl || '',
    actionText: item.actionText || item.buttonText || '查看详情',
    createdAt,
    timeText: item.timeText || formatRelativeTime(createdAt),
    priority: toNumber(item.priority, 0),
    isRead: Boolean(item.isRead || item.readStatus === 1 || item.status === 'read'),
    isClosed: Boolean(item.isClosed || item.closedStatus === 1),
    extra: item.extra || {}
  }
}

export async function fetchMerchantNotifications(params = {}) {
  return withDevNotificationFallback('fetch list', async () => {
    const resp = await get('/merchant/notification/list', params)
    const list = extractNotificationList(resp).map(normalizeNotification)
    return {
      list,
      total: toNumber(resp?.total ?? resp?.data?.total ?? list.length, list.length),
      fromRemote: true
    }
  }, async () => {
    const list = MOCK_NOTIFICATIONS.map(normalizeNotification)
    return {
      list,
      total: list.length,
      fromRemote: false
    }
  })
}

export async function fetchMerchantNotificationDetail(id) {
  return withDevNotificationFallback('fetch detail', async () => {
    const resp = await get('/merchant/notification/detail', { id })
    return normalizeNotification(extractNotificationDetail(resp))
  }, async () => {
    const fallback = MOCK_NOTIFICATIONS.find(item => String(item.id) === String(id))
    return normalizeNotification(fallback || { id })
  })
}

export async function markMerchantNotificationRead(id) {
  return withDevNotificationFallback('mark read', async () => {
    await post('/merchant/notification/read', { id })
    return true
  }, async () => {
    return false
  })
}

export async function dismissMerchantNotification(id) {
  return withDevNotificationFallback('dismiss', async () => {
    await del('/merchant/notification/dismiss', { id })
    return true
  }, async () => {
    return false
  })
}
