/**
 * 商家商品服务
 * 职责：封装商家端商品列表与详情接口，并提供页面可直接消费的数据结构
 */
import { get } from './request'
import { getEnvConfig } from '@/config/env'
import { useAuthStore } from '@/store/auth'

const { baseURL } = getEnvConfig()
const MERCHANT_GOODS_BASE = '/merchant/goods'
const DEFAULT_IMAGE = '/static/icons/iPhoneIcon.png'

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]'
}

function removeEmptyFields(payload = {}) {
  const data = { ...payload }
  Object.keys(data).forEach((key) => {
    const value = data[key]
    if (value === undefined || value === null || value === '') {
      delete data[key]
    }
  })
  return data
}

function toNumber(value, defaultValue = 0) {
  const num = Number(value)
  return Number.isFinite(num) ? num : defaultValue
}

function normalizeMoney(value) {
  if (value === undefined || value === null || value === '') return ''
  const num = Number(value)
  if (!Number.isFinite(num)) return ''
  return Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/\.?0+$/, '')
}

function resolveAssetUrl(value) {
  if (!value) return ''
  let raw = String(value).trim()
  raw = raw.replace(/^"+|"+$/g, '')
  raw = raw.replace(/^'+|'+$/g, '')
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (!baseURL) return raw
  if (raw.startsWith('/')) return `${baseURL}${raw}`
  return `${baseURL}/${raw}`
}

function extractListData(resp = {}) {
  const firstLevel = resp?.data
  if (isPlainObject(firstLevel) && Array.isArray(firstLevel.rows)) {
    return firstLevel
  }
  if (isPlainObject(firstLevel?.data) && Array.isArray(firstLevel.data.rows)) {
    return firstLevel.data
  }
  if (Array.isArray(resp?.rows)) {
    return resp
  }
  return { total: 0, rows: [] }
}

function extractDetailData(resp = {}) {
  const firstLevel = resp?.data
  if (
    isPlainObject(firstLevel) &&
    (
      firstLevel.id !== undefined ||
      firstLevel.spuId !== undefined ||
      firstLevel.name !== undefined
    )
  ) {
    return firstLevel
  }
  if (
    isPlainObject(firstLevel?.data) &&
    (
      firstLevel.data.id !== undefined ||
      firstLevel.data.spuId !== undefined ||
      firstLevel.data.name !== undefined
    )
  ) {
    return firstLevel.data
  }
  return null
}

function dedupeStringArray(input = []) {
  const seen = new Set()
  const result = []
  input.forEach((item) => {
    const text = String(item || '').trim()
    if (!text || seen.has(text)) return
    seen.add(text)
    result.push(text)
  })
  return result
}

function safeParseJson(value, fallback = null) {
  if (value === undefined || value === null) return fallback
  if (typeof value === 'object') return value
  const text = String(value).trim()
  if (!text) return fallback
  try {
    return JSON.parse(text)
  } catch (error) {
    return fallback
  }
}

function buildStatusMeta(item = {}) {
  const status = Number(item.status)
  const stock = toNumber(item.totalInventory, 0)
  if (status === 0) {
    return { statusText: '已下架', statusClass: 'off-shelf' }
  }
  if (stock <= 0) {
    return { statusText: '缺货', statusClass: 'out-of-stock' }
  }
  return { statusText: '有货', statusClass: 'in-stock' }
}

function normalizeOptionList(list = [], labelKey = 'label', valueKey = 'value') {
  const options = []
  list.forEach((item) => {
    if (!item) return
    if (typeof item === 'string' || typeof item === 'number') {
      options.push({ label: String(item), value: String(item) })
      return
    }
    const label = String(item[labelKey] ?? item.attrValue ?? item.value ?? item.name ?? '').trim()
    if (!label) return
    const value = item[valueKey] ?? item.id ?? label
    options.push({ label, value: String(value) })
  })
  return options
}

function mergeOptionList(primary = [], fallback = []) {
  const seen = new Set()
  const result = []
  primary.concat(fallback).forEach((item) => {
    const label = String(item?.label || '').trim()
    if (!label || seen.has(label)) return
    seen.add(label)
    result.push(item)
  })
  return result
}

function resolveGoodsImage(item = {}) {
  const imageList = Array.isArray(item.imageList) ? item.imageList : []
  for (const image of imageList) {
    const url = resolveAssetUrl(image)
    if (url) return url
  }
  const mainImage = resolveAssetUrl(item.mainImage)
  return mainImage || DEFAULT_IMAGE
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

export function getMerchantGoodsList(params = {}) {
  const merchantId = params.merchantId || getMerchantIdFromAuth() || getMerchantIdFromStorage()
  const query = removeEmptyFields({
    pageNum: params.pageNum ?? 1,
    pageSize: params.pageSize ?? 10,
    orderByColumn: params.orderByColumn ?? 'createTime',
    isAsc: params.isAsc ?? 'desc',
    id: merchantId,
    categoryId: params.categoryId,
    brandId: params.brandId,
    name: params.name,
    auditStatus: params.auditStatus,
    status: params.status,
    creditDeposit: params.creditDeposit,
    minRentalDays: params.minRentalDays,
    maxRentalDays: params.maxRentalDays
  })
  return get(`${MERCHANT_GOODS_BASE}/list`, query)
}

export function parseMerchantGoodsListResponse(resp = {}) {
  const data = extractListData(resp)
  const rows = Array.isArray(data.rows) ? data.rows : []
  const normalizedRows = rows.map((item) => {
    const statusMeta = buildStatusMeta(item)
    return {
      id: item.id ?? item.spuId ?? '',
      spuId: item.id ?? item.spuId ?? '',
      title: item.name || '未命名商品',
      image: resolveGoodsImage(item),
      price: normalizeMoney(item.dailyRent),
      originalPrice: normalizeMoney(item.originalPrice),
      volume: toNumber(item.totalRentals, 0),
      stock: toNumber(item.totalInventory, 0),
      views: toNumber(item.viewCount, 0),
      brandName: item.brandName || '',
      categoryName: item.categoryName || '',
      goodsTags: Array.isArray(item.goodsTagVoList) ? item.goodsTagVoList : [],
      status: item.status,
      ...statusMeta
    }
  })

  const total = toNumber(data.total, normalizedRows.length)
  return {
    total,
    rows: normalizedRows
  }
}

export function getMerchantGoodsDetail(spuId) {
  return get(`${MERCHANT_GOODS_BASE}/detail`, { spuId })
}

export function parseMerchantGoodsDetailResponse(resp = {}) {
  const detail = extractDetailData(resp)
  if (!detail) return null

  const skuList = Array.isArray(detail.skuList) ? detail.skuList : []
  const leasePlanList = Array.isArray(detail.leasePlanList) ? detail.leasePlanList : []
  const attributeList = Array.isArray(detail.attributeVo) ? detail.attributeVo : []
  const tags = dedupeStringArray(
    (Array.isArray(detail.goodsTagVoList) ? detail.goodsTagVoList : [])
      .map((tag) => tag?.tagName)
  )
  const goodsParamList = Array.isArray(detail.goodsParamVos) ? detail.goodsParamVos : []
  const accessoriesRaw = safeParseJson(detail.accessories, [])
  const accessoryList = Array.isArray(accessoriesRaw) ? accessoriesRaw : []

  const images = dedupeStringArray([
    resolveAssetUrl(detail.mainImage),
    ...(Array.isArray(detail.imageList) ? detail.imageList.map(resolveAssetUrl) : [])
  ].filter(Boolean))

  const attrNameMap = {}
  attributeList.forEach((attr) => {
    const name = String(attr?.attrName || '').trim()
    const value = String(attr?.attrValue || attr?.value || '').trim()
    if (!name || !value) return
    if (!Array.isArray(attrNameMap[name])) {
      attrNameMap[name] = []
    }
    attrNameMap[name].push(value)
  })

  const colorOptions = normalizeOptionList(
    attributeList.filter((attr) => /颜色|色彩|机身颜色/.test(String(attr?.attrName || ''))),
    'attrValue',
    'id'
  )
  const storageOptions = normalizeOptionList(
    attributeList.filter((attr) => /内存|存储|容量/.test(String(attr?.attrName || ''))),
    'attrValue',
    'id'
  )
  const periodOptions = normalizeOptionList(
    attributeList.filter((attr) => /租期|天数|周期/.test(String(attr?.attrName || ''))),
    'attrValue',
    'id'
  )
  const modelOptions = normalizeOptionList(
    attributeList.filter((attr) => /型号|版本|机型/.test(String(attr?.attrName || ''))),
    'attrValue',
    'id'
  )

  const skuModelFallback = normalizeOptionList(
    skuList.map((sku) => ({
      label: sku?.skuName,
      value: sku?.id ?? sku?.skuCode ?? sku?.skuName
    }))
  )

  const leasePlanOptions = normalizeOptionList(
    leasePlanList.map((plan) => ({
      label: plan?.planName,
      value: plan?.id
    }))
  )

  const leasePeriodFallback = normalizeOptionList(
    leasePlanList.map((plan) => ({
      label: (plan?.minDays || plan?.maxDays) ? `${plan.minDays || 0}-${plan.maxDays || 0}天` : '',
      value: plan?.id
    }))
  )

  const totalInventory = detail.totalInventory !== undefined
    ? toNumber(detail.totalInventory, 0)
    : skuList.reduce((sum, sku) => sum + toNumber(sku?.stock, 0), 0)

  const conditionText = tags.find((tag) => /新/.test(tag)) || ''

  return {
    id: detail.id ?? detail.spuId ?? '',
    spuId: detail.id ?? detail.spuId ?? '',
    name: detail.name || '',
    merchantId: detail.merchantId || '',
    merchantName: detail.merchantName || '',
    dailyRent: detail.dailyRent,
    originalPrice: detail.originalPrice,
    deposit: detail.deposit,
    weight: detail.weight,
    deliveryHour: detail.deliveryHour,
    minRentalDays: detail.minRentalDays,
    maxRentalDays: detail.maxRentalDays,
    freeDelivery: detail.freeDelivery,
    totalRentals: toNumber(detail.totalRentals, 0),
    score: toNumber(detail.score, 0),
    viewCount: toNumber(detail.viewCount, 0),
    status: detail.status,
    createTime: detail.createTime || '',
    updateTime: detail.updateTime || '',
    creditFree: Number(detail.creditDeposit) === 1,
    totalInventory,
    conditionText,
    tags,
    brandName: detail.brandName || '',
    categoryName: detail.categoryName || '',
    features: detail.features || '',
    description: detail.description || '',
    videoUrl: detail.videoUrl || '',
    goodsTagVoList: Array.isArray(detail.goodsTagVoList) ? detail.goodsTagVoList : [],
    goodsParamList,
    accessories: detail.accessories || '',
    accessoryList,
    images: images.length ? images : [DEFAULT_IMAGE],
    skuList,
    leasePlanList,
    attributeList,
    optionMap: Object.keys(attrNameMap).reduce((acc, key) => {
      acc[key] = new Set(dedupeStringArray(attrNameMap[key]))
      return acc
    }, {}),
    modelOptions: mergeOptionList(modelOptions, skuModelFallback),
    colorOptions,
    storageOptions,
    periodOptions: mergeOptionList(periodOptions, leasePeriodFallback),
    rentalOptions: leasePlanOptions
  }
}
