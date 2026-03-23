/**
 * 订单 Mock 数据
 * 职责：在开发环境为订单服务提供兜底演示数据
 * 使用者：src/services/order.js
 */
function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function buildAddress() {
  return {
    receiverName: '马云',
    receiverMobile: '14725883699',
    province: '上海市',
    city: '浦东新区',
    district: '',
    detail: '花园石桥路28弄 (陆家嘴地铁站9B口步行160米) 1栋1单元1号'
  }
}

function buildOrder(overrides = {}) {
  return {
    orderId: '',
    merchantName: 'Apple产品影音数码专营店',
    goodsName: 'Apple/苹果 iPhone 17 Pro Max 256G',
    mainImage: '/static/icons/iPhoneIcon.png',
    goodsSpec: 'iPhone17 Pro; 到期可归还/买断',
    goodsTagId: '99新;iPhone',
    tagName: '99新,iPhone',
    buyNum: 1,
    type: 1,
    status: 0,
    creditDeposit: 1,
    deposit: '6666.00',
    totalPrice: '666.66',
    firstPeriodRent: '666.66',
    periodRentAmount: '339.43',
    totalRentAmount: '4024.15',
    leaseStartDate: '2026.02.08',
    leaseEndDate: '2027.02.07',
    expiryPurchase: '3160.12',
    createTime: '2026-03-20 09:30:00',
    payTime: '2026-03-20 09:35:00',
    shippingTypeText: '顺丰快递',
    payExpireTime: '',
    note: '',
    shopDiscount: '200.00',
    platformDiscount: '200.00',
    logisticsDesc: '您的订单由宜宾市翠屏区发出,正在前往四川省自贡市途中',
    daysToExpire: 0,
    overdueDays: 0,
    depositPending: false,
    depositStatus: 'none',
    depositRefundAmount: '0.00',
    depositDeductRemark: '',
    userAddressVo: buildAddress(),
    ...overrides
  }
}

let mockOrders = [
  buildOrder({
    orderId: 'ORDER-10001',
    status: 0,
    payExpireTime: '2026-03-20 23:59:59',
    createTime: '2026-03-20 10:00:00',
    payTime: ''
  }),
  buildOrder({
    orderId: 'ORDER-10002',
    status: 1,
    createTime: '2026-03-19 14:23:10'
  }),
  buildOrder({
    orderId: 'ORDER-10003',
    status: 2,
    createTime: '2026-03-18 12:08:00'
  }),
  buildOrder({
    orderId: 'ORDER-10004',
    status: 5,
    daysToExpire: 3,
    createTime: '2026-03-12 18:26:00'
  }),
  buildOrder({
    orderId: 'ORDER-10005',
    status: 6,
    createTime: '2026-03-10 16:50:00'
  }),
  buildOrder({
    orderId: 'ORDER-10006',
    status: 9,
    depositPending: true,
    depositStatus: 'pending',
    depositRefundAmount: '6000.00',
    depositDeductRemark: '设备边框轻微磨损，建议扣减押金 10%',
    createTime: '2026-03-05 09:20:00'
  }),
  buildOrder({
    orderId: 'ORDER-20001',
    type: 2,
    status: 2,
    creditDeposit: 0,
    deposit: '0.00',
    goodsName: 'Apple AirPods Pro 3',
    goodsSpec: '官方标配',
    goodsTagId: '全新;AirPods',
    tagName: '全新,AirPods',
    totalPrice: '1899.00',
    firstPeriodRent: '1899.00',
    periodRentAmount: '1899.00',
    totalRentAmount: '1899.00',
    leaseStartDate: '',
    leaseEndDate: '',
    expiryPurchase: '',
    createTime: '2026-03-17 11:11:11'
  }),
  buildOrder({
    orderId: 'ORDER-20002',
    type: 2,
    status: 10,
    creditDeposit: 0,
    deposit: '0.00',
    goodsName: 'Apple Pencil Pro',
    goodsSpec: '白色',
    goodsTagId: '全新;配件',
    tagName: '全新,配件',
    totalPrice: '899.00',
    firstPeriodRent: '899.00',
    periodRentAmount: '899.00',
    totalRentAmount: '899.00',
    leaseStartDate: '',
    leaseEndDate: '',
    expiryPurchase: '',
    createTime: '2026-03-15 08:36:00'
  }),
  buildOrder({
    orderId: 'ORDER-10007',
    status: 11,
    createTime: '2026-03-14 13:45:00'
  }),
  buildOrder({
    orderId: 'ORDER-10008',
    status: 12,
    overdueDays: 4,
    createTime: '2026-03-01 07:30:00'
  }),
  buildOrder({
    orderId: 'ORDER-10009',
    status: 5,
    daysToExpire: 1,
    createTime: '2026-03-16 07:30:00'
  })
]

function findOrderIndex(orderId) {
  return mockOrders.findIndex(item => String(item.orderId) === String(orderId))
}

function filterOrders(params = {}) {
  const type = params.type != null ? Number(params.type) : null
  const status = params.status != null ? Number(params.status) : null
  let list = [...mockOrders]

  if (type) {
    list = list.filter(item => Number(item.type) === type)
  }

  if (status !== null && !Number.isNaN(status)) {
    list = list.filter(item => Number(item.status) === status)
  }

  list.sort((a, b) => String(b.createTime).localeCompare(String(a.createTime)))
  return list
}

function paginate(list, params = {}) {
  const page = Math.max(Number(params.page) || 1, 1)
  const pageSize = Math.max(Number(params.pageSize) || list.length || 1, 1)
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    records: list.slice(start, end),
    total: list.length
  }
}

export async function getMockOrderList(params = {}) {
  const filtered = filterOrders(params)
  const paged = paginate(filtered, params)
  return {
    code: 200,
    data: paged.records,
    rows: paged.records,
    records: paged.records,
    total: paged.total,
    fromRemote: false
  }
}

export async function getMockOrderDetail(orderId) {
  const index = findOrderIndex(orderId)
  const detail = index >= 0 ? mockOrders[index] : buildOrder({ orderId: String(orderId || '') })
  return {
    code: 200,
    data: clone(detail),
    fromRemote: false
  }
}

export async function cancelMockOrder(orderId) {
  const index = findOrderIndex(orderId)
  if (index >= 0) {
    mockOrders[index] = {
      ...mockOrders[index],
      status: 10,
      payExpireTime: ''
    }
  }

  return {
    code: 200,
    msg: 'ok'
  }
}

export async function confirmMockReceipt(orderId) {
  const index = findOrderIndex(orderId)
  if (index >= 0) {
    const current = mockOrders[index]
    mockOrders[index] = {
      ...current,
      status: Number(current.type) === 1 ? 5 : 9
    }
  }

  return {
    code: 200,
    msg: 'ok'
  }
}
