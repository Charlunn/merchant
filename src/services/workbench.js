/**
 * 商家工作台服务
 * 职责：封装工作台接口与数据标准化逻辑
 */
import { get } from './request'
import { useAuthStore } from '@/store/auth'

const WORKBENCH_DEFAULT_DATA = {
  id: '',
  userId: '',
  merchantName: '',
  contactPerson: '',
  contactPhone: '',
  status: 0,
  statusName: '',
  createTime: '',
  updateTime: '',
  balance: 0,
  totalAmount: 0,
  todayRevenueAmount: 0,
  todayOrderCount: 0,
  todayRefundAmount: 0,
  totalRevenueAmount: 0,
  totalOrderCount: 0,
  totalCustomerCount: 0,
  totalVisitorCount: 0,
  totalRefundAmount: 0,
  refundOrderCount: 0,
  totalFinishDepositReturn: 0,
  totalRefundDepositReturn: 0,
  periodRefundDeposit: 0
}

function toNumber(value, defaultValue = 0) {
  const num = Number(value)
  return Number.isFinite(num) ? num : defaultValue
}

function toInteger(value, defaultValue = 0) {
  const num = parseInt(value, 10)
  return Number.isFinite(num) ? num : defaultValue
}

function pad2(value) {
  return String(value).padStart(2, '0')
}

export function formatDate(dateValue) {
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = pad2(date.getMonth() + 1)
  const day = pad2(date.getDate())
  return `${year}-${month}-${day}`
}

export function formatDateTime(dateValue) {
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = pad2(date.getMonth() + 1)
  const day = pad2(date.getDate())
  const hour = pad2(date.getHours())
  const minute = pad2(date.getMinutes())
  const second = pad2(date.getSeconds())

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}

function toLegacyLocalDateTime(value) {
  if (!value || typeof value !== 'string') return value
  return value.includes('T') ? value.replace('T', ' ') : value
}

function toLocalDate(value) {
  if (!value) return ''
  if (value instanceof Date) return formatDate(value)
  const str = String(value).trim()
  if (!str) return ''

  // Supports "yyyy-MM-dd", "yyyy-MM-dd HH:mm:ss", "yyyy-MM-ddTHH:mm:ss"
  const normalized = str.replace('T', ' ')
  const datePart = normalized.split(' ')[0]
  return /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : formatDate(str)
}

function withDayBoundary(date, type = 'start') {
  const base = new Date(date.getTime())
  if (type === 'start') {
    base.setHours(0, 0, 0, 0)
  } else {
    base.setHours(23, 59, 59, 999)
  }
  return base
}

function normalizeMonth(month) {
  const m = toInteger(month, 0)
  return m > 0 && m <= 12 ? m : 0
}

function getMerchantIdFromStorage() {
  try {
    const userInfo = uni.getStorageSync('userInfo')
    return userInfo?.merchantId || ''
  } catch (error) {
    return ''
  }
}

function getMerchantIdFromAuth() {
  try {
    const authStore = useAuthStore()
    return authStore?.userInfo?.merchantId || ''
  } catch (error) {
    return ''
  }
}

export function getRangeByDays(days, now = new Date()) {
  const end = withDayBoundary(now, 'end')
  const start = new Date(end.getTime())
  start.setDate(start.getDate() - Math.max(0, toInteger(days, 0) - 1))
  return {
    startTime: formatDate(withDayBoundary(start, 'start')),
    endTime: formatDate(end)
  }
}

export function getMonthRange(year, month) {
  const normalizedYear = toInteger(year, new Date().getFullYear())
  const normalizedMonth = normalizeMonth(month) || new Date().getMonth() + 1

  const start = new Date(normalizedYear, normalizedMonth - 1, 1, 0, 0, 0, 0)
  const end = new Date(normalizedYear, normalizedMonth, 0, 23, 59, 59, 999)
  return {
    startTime: formatDate(start),
    endTime: formatDate(end)
  }
}

function normalizeQueryParams(params = {}) {
  const payload = {}
  const keys = [
    'id',
    'merchantId',
    'userId',
    'merchantName',
    'contactPerson',
    'contactPhone',
    'status',
    'startTime',
    'endTime'
  ]

  keys.forEach((key) => {
    const value = params[key]
    if (value === undefined || value === null || value === '') return

    if ((key === 'startTime' || key === 'endTime') && value instanceof Date) {
      payload[key] = toLocalDate(value)
      return
    }

    if (key === 'startTime' || key === 'endTime') {
      payload[key] = toLocalDate(value)
      return
    }
    payload[key] = value
  })

  return payload
}

function extractWorkbenchPayload(resp = {}) {
  const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value)
  const hasWorkbenchField = (value) => {
    if (!isObject(value)) return false
    return (
      value.id !== undefined ||
      value.userId !== undefined ||
      value.merchantName !== undefined ||
      value.todayRevenueAmount !== undefined ||
      value.totalRevenueAmount !== undefined
    )
  }

  if (hasWorkbenchField(resp?.data)) return resp.data
  if (hasWorkbenchField(resp?.data?.data)) return resp.data.data
  if (hasWorkbenchField(resp)) return resp
  return {}
}

export function normalizeWorkbenchData(data = {}) {
  return {
    ...WORKBENCH_DEFAULT_DATA,
    ...data,
    balance: toNumber(data.balance),
    totalAmount: toNumber(data.totalAmount),
    todayRevenueAmount: toNumber(data.todayRevenueAmount),
    todayOrderCount: toInteger(data.todayOrderCount),
    todayRefundAmount: toNumber(data.todayRefundAmount),
    totalRevenueAmount: toNumber(data.totalRevenueAmount),
    totalOrderCount: toInteger(data.totalOrderCount),
    totalCustomerCount: toInteger(data.totalCustomerCount),
    totalVisitorCount: toInteger(data.totalVisitorCount),
    totalRefundAmount: toNumber(data.totalRefundAmount),
    refundOrderCount: toInteger(data.refundOrderCount),
    totalFinishDepositReturn: toNumber(data.totalFinishDepositReturn),
    totalRefundDepositReturn: toNumber(data.totalRefundDepositReturn),
    periodRefundDeposit: toNumber(data.periodRefundDeposit)
  }
}

/**
 * 获取商家工作台数据（原始响应）
 * @param {Object} params
 */
export async function getWorkbenchIndex(params = {}) {
  const merchantId = params.id || params.merchantId || getMerchantIdFromAuth() || getMerchantIdFromStorage()
  const query = normalizeQueryParams({
    ...params,
    id: merchantId || params.id,
    merchantId: merchantId || params.merchantId
  })
  let resp = await get('/merchant/workbench/index', query)

  // Retry once for date parsing edge cases when backend returns conversion errors.
  const mayBeDateFormatError = Number(resp?.code) !== 200 && /LocalDate|LocalDateTime|Failed to convert/i.test(String(resp?.msg || ''))
  if (mayBeDateFormatError && (query.startTime || query.endTime)) {
    const legacyQuery = {
      ...query,
      startTime: toLegacyLocalDateTime(query.startTime),
      endTime: toLegacyLocalDateTime(query.endTime)
    }
    resp = await get('/merchant/workbench/index', legacyQuery)
  }

  const normalizedData = normalizeWorkbenchData(extractWorkbenchPayload(resp))
  return {
    ...resp,
    data: normalizedData
  }
}

/**
 * 获取商家工作台数据（仅返回 data）
 * @param {Object} params
 */
export async function fetchWorkbenchData(params = {}) {
  const resp = await getWorkbenchIndex(params)
  if (resp?.code && resp.code !== 200) {
    throw new Error(resp?.msg || '获取工作台数据失败')
  }
  return resp.data
}
