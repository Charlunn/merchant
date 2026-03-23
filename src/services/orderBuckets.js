/**
 * 订单分桶服务
 * 职责：基于订单列表整理退押、临期、异常订单
 * 使用者：商家订单快捷入口页面
 */
import { getOrderList } from './order'

function extractOrderList(resp) {
  const list =
    resp?.data?.records ||
    resp?.data?.rows ||
    resp?.data?.list ||
    resp?.records ||
    resp?.rows ||
    resp?.list ||
    resp?.data ||
    []

  return Array.isArray(list) ? list : []
}

function toNumber(value, defaultValue = 0) {
  const num = Number(value)
  return Number.isFinite(num) ? num : defaultValue
}

function normalizeOrder(item = {}) {
  return {
    id: String(item.orderId || item.id || ''),
    orderNo: String(item.orderId || item.orderNo || item.id || ''),
    name: item.goodsName || item.title || '',
    image: item.mainImage || item.image || '/static/chat/Product Image.png',
    rentStartDate: item.leaseStartDate || '',
    rentEndDate: item.leaseEndDate || '',
    rentPeriodText: item.leaseStartDate && item.leaseEndDate ? `${item.leaseStartDate} ~ ${item.leaseEndDate}` : '',
    depositAmount: String(item.deposit ?? '0'),
    depositRefundAmount: String(item.depositRefundAmount ?? item.deposit ?? '0'),
    depositDeductRemark: item.depositDeductRemark || item.depositRemark || '待确认验收结果后处理押金',
    depositPending: Boolean(item.depositPending || item.depositStatus === 'pending'),
    daysToExpire: toNumber(item.daysToExpire, 0),
    overdueDays: toNumber(item.overdueDays, 0),
    status: toNumber(item.status, -1)
  }
}

async function loadAllRentalOrders() {
  const resp = await getOrderList({ type: 1, page: 1, pageSize: 100 })
  return extractOrderList(resp).map(normalizeOrder)
}

export async function getDepositOrders() {
  const list = await loadAllRentalOrders()
  return list.filter(item => item.depositPending)
}

export async function getExpiringOrders() {
  const list = await loadAllRentalOrders()
  return list
    .filter(item => item.status === 5 && item.daysToExpire > 0 && item.daysToExpire <= 7)
    .sort((a, b) => a.daysToExpire - b.daysToExpire)
}

export async function getAbnormalOrders() {
  const list = await loadAllRentalOrders()
  return list
    .filter(item => item.status === 12 || item.overdueDays > 0)
    .sort((a, b) => b.overdueDays - a.overdueDays)
}
