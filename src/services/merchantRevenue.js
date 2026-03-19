import { get } from './request'
import { useAuthStore } from '@/store/auth'

const REVENUE_BASE = '/merchant/revenue'

const REVENUE_DEFAULT_DATA = {
  id: '',
  merchantId: '',
  revenue: 0,
  visitorCount: 0,
  orderCount: 0,
  avgOrderValue: 0,
  refundAmount: 0,
  depositRefund: 0,
  totalRefundDeposit: 0,
  notRefundDeposit: 0,
  createTime: '',
  totalAmount: 0,
  balance: 0,
  totalRevenueAmount: 0,
  totalVisitorCount: 0,
  totalOrderCount: 0,
  totalCustomerCount: 0,
  totalRefundAmount: 0,
  periodRefundDeposit: 0,
  totalFinishDepositReturn: 0,
  totalRefundDepositReturn: 0
}

function isPlainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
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

function formatDate(dateValue) {
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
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

function resolveMerchantId(params = {}) {
  return params.merchantId || params.id || getMerchantIdFromAuth() || getMerchantIdFromStorage() || ''
}

function buildDateQuery(params = {}) {
  const payload = {}
  if (params.startTime) payload.startTime = formatDate(params.startTime)
  if (params.endTime) payload.endTime = formatDate(params.endTime)
  return payload
}

function buildDefaultDateQuery() {
  return {
    startTime: '1970-01-01',
    endTime: formatDate(new Date())
  }
}

function extractRevenuePayload(resp = {}) {
  const hasRevenueShape = (value) => {
    if (!isPlainObject(value)) return false
    return (
      value.revenue !== undefined ||
      value.orderCount !== undefined ||
      value.visitorCount !== undefined ||
      value.refundAmount !== undefined ||
      value.depositRefund !== undefined
    )
  }

  if (hasRevenueShape(resp?.data)) return resp.data
  if (hasRevenueShape(resp?.data?.data)) return resp.data.data
  if (hasRevenueShape(resp)) return resp
  return {}
}

function normalizeMonthRevenueList(monthRevenueList = [], year = new Date().getFullYear()) {
  const source = Array.isArray(monthRevenueList) ? monthRevenueList : []
  const map = new Map()

  source.forEach((item) => {
    if (!item) return
    const monthText = String(item.month || '').trim()
    const revenue = toNumber(item.revenue)
    if (!monthText) return

    const parts = monthText.split('-')
    const monthValue = parts[1] || parts[0]
    const monthNumber = toInteger(monthValue)
    if (monthNumber < 1 || monthNumber > 12) return

    map.set(monthNumber, {
      month: `${year}-${pad2(monthNumber)}`,
      revenue
    })
  })

  return Array.from({ length: 12 }, (_, index) => {
    const monthNumber = index + 1
    return map.get(monthNumber) || {
      month: `${year}-${pad2(monthNumber)}`,
      revenue: 0
    }
  })
}

export function normalizeRevenueData(data = {}) {
  const revenue = toNumber(data.revenue)
  const refundAmount = toNumber(data.refundAmount)
  const depositRefund = toNumber(data.depositRefund)
  const totalRefundDeposit = toNumber(data.totalRefundDeposit)
  const notRefundDeposit = toNumber(data.notRefundDeposit)
  const withdrawable = Math.max(revenue - refundAmount - depositRefund, 0)

  return {
    ...REVENUE_DEFAULT_DATA,
    ...data,
    revenue,
    visitorCount: toInteger(data.visitorCount),
    orderCount: toInteger(data.orderCount),
    avgOrderValue: toNumber(data.avgOrderValue),
    refundAmount,
    depositRefund,
    totalRefundDeposit,
    notRefundDeposit,
    totalAmount: revenue,
    balance: withdrawable,
    totalRevenueAmount: revenue,
    totalVisitorCount: toInteger(data.visitorCount),
    totalOrderCount: toInteger(data.orderCount),
    totalCustomerCount: toInteger(data.orderCount),
    totalRefundAmount: refundAmount,
    periodRefundDeposit: depositRefund,
    totalFinishDepositReturn: totalRefundDeposit,
    totalRefundDepositReturn: notRefundDeposit
  }
}

export function normalizeRevenueStatisticsData(data = {}, year = new Date().getFullYear()) {
  const base = normalizeRevenueData(data)
  return {
    ...base,
    monthRevenueList: normalizeMonthRevenueList(data.monthRevenueList, year)
  }
}

export function getRevenueRangeByDays(days, now = new Date()) {
  const end = new Date(now)
  end.setHours(23, 59, 59, 999)

  const start = new Date(end)
  start.setDate(start.getDate() - Math.max(0, toInteger(days, 0) - 1))
  start.setHours(0, 0, 0, 0)

  return {
    startTime: formatDate(start),
    endTime: formatDate(end)
  }
}

export function getRevenueMonthRange(year, month) {
  const normalizedYear = toInteger(year, new Date().getFullYear())
  const normalizedMonth = Math.min(12, Math.max(1, toInteger(month, new Date().getMonth() + 1)))

  const start = new Date(normalizedYear, normalizedMonth - 1, 1)
  const end = new Date(normalizedYear, normalizedMonth, 0)

  return {
    startTime: formatDate(start),
    endTime: formatDate(end)
  }
}

export async function getMerchantRevenueOverview(params = {}) {
  const merchantId = resolveMerchantId(params)
  const query = buildDateQuery(params)

  if (!query.startTime || !query.endTime) {
    const fallback = buildDefaultDateQuery()
    query.startTime = query.startTime || fallback.startTime
    query.endTime = query.endTime || fallback.endTime
  }

  if (merchantId) {
    query.id = merchantId
    query.merchantId = merchantId
  }

  const resp = await get(`${REVENUE_BASE}/overview`, query)
  return {
    ...resp,
    data: normalizeRevenueData(extractRevenuePayload(resp))
  }
}

export async function fetchMerchantRevenueOverview(params = {}) {
  const resp = await getMerchantRevenueOverview(params)
  if (resp?.code && Number(resp.code) !== 200) {
    throw new Error(resp?.msg || '获取营收概览失败')
  }
  return resp.data
}

export async function getMerchantRevenueStatistics(params = {}) {
  const year = toInteger(params.year, new Date().getFullYear())
  const merchantId = resolveMerchantId(params)
  const query = { year }
  if (merchantId) query.merchantId = merchantId

  const resp = await get(`${REVENUE_BASE}/statistics`, query)
  return {
    ...resp,
    data: normalizeRevenueStatisticsData(extractRevenuePayload(resp), year)
  }
}

export async function fetchMerchantRevenueStatistics(params = {}) {
  const resp = await getMerchantRevenueStatistics(params)
  if (resp?.code && Number(resp.code) !== 200) {
    throw new Error(resp?.msg || '获取营收统计失败')
  }
  return resp.data
}
