<template>
  <view class="page">
    <!-- Header -->
    <view class="header" :style="{ paddingTop: safeTop + 'px' }">
      <view class="nav-bar">
        <view class="back-btn" @click="handleBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="title">商品详情</text>
      </view>
    </view>

    <!-- Content -->
    <scroll-view scroll-y class="content" :style="{ marginTop: (safeTop + 44) + 'px' }">
      
      <!-- Basic Info Card -->
      <view class="card">
        <view class="card-title">商品基本信息</view>
        
        <view class="info-row">
          <text class="label">商品名称</text>
          <text class="value">{{ titleText }}</text>
        </view>
        
        <view class="info-row">
          <text class="label">商品价格</text>
          <text class="value price">{{ priceText }}</text>
        </view>
        
        <view class="info-row">
          <text class="label">成新度</text>
          <text class="value">{{ conditionText }}</text>
        </view>
        
        <view class="info-row">
          <text class="label">商品押金</text>
          <text class="value">¥{{ depositAmount }}</text>
        </view>
        
        <view class="info-row checkbox-row">
          <view class="checkbox" :class="{ checked: creditFree }">
            <text class="checkmark" v-if="creditFree">✓</text>
          </view>
          <text class="checkbox-label">微信分满550及以上免押</text>
        </view>
        
        <view class="info-row">
          <text class="label">商品库存</text>
          <text class="value">{{ stock }}</text>
        </view>
      </view>

      <!-- Tags Card -->
      <view class="card">
        <view class="card-title">商品标签</view>
        <view class="tags-container">
          <view class="tag" v-for="(tag, index) in tagList" :key="index">{{ tag }}</view>
        </view>
      </view>

      <!-- Images Card -->
      <view class="card">
        <view class="card-title">商品图片</view>
        <view class="images-grid">
          <image 
            v-for="(img, index) in productImages" 
            :key="index" 
            :src="img" 
            class="grid-image" 
            mode="aspectFill"
            @click="handlePreviewImage(index, productImages)"
          />
        </view>
      </view>

      <!-- Specs Card -->
      <view class="card">
        <view class="card-title">商品规格</view>
        
        <view class="spec-row">
          <text class="spec-label">商品型号</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorModelOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>

        <view class="spec-row">
          <text class="spec-label">租赁方案</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorRentalOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>

        <view class="spec-row">
          <text class="spec-label">颜色</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorColorOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>

        <view class="spec-row">
          <text class="spec-label">内存</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorStorageOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>

        <view class="spec-row">
          <text class="spec-label">租期</text>
          <view class="chips-container">
            <view class="chip" v-for="(opt, i) in selectorPeriodOptions" :key="i">{{ opt.label }}</view>
          </view>
        </view>
      </view>

      <!-- Service & Policy Card -->
      <view class="card">
        <view class="card-title">服务与政策</view>
        
        <view class="info-row">
          <text class="label">配送信息</text>
          <text class="value">{{ deliveryText }}</text>
        </view>
        
        <view class="info-row">
          <text class="label">归还政策</text>
          <text class="value">{{ returnPolicyText }}</text>
        </view>

        <view class="info-row">
          <text class="label">服务内容</text>
          <text class="value">{{ serviceContentText }}</text>
        </view>

        <view class="info-row" v-if="videoUrlText !== '--'">
          <text class="label">视频地址</text>
          <text class="value params-text">{{ videoUrlText }}</text>
        </view>
      </view>

      <!-- Product Params Card -->
      <view class="card">
        <view class="card-title">参数信息</view>
        <view class="param-list" v-if="paramsList.length">
          <view class="param-row" v-for="(item, index) in paramsList" :key="item.id || item.paramName || index">
            <text class="param-name">{{ item.paramName || '--' }}</text>
            <text class="param-value">{{ item.paramValue || '--' }}</text>
          </view>
        </view>
        <view class="info-row" v-else>
          <text class="label">参数信息</text>
          <text class="value params-text">{{ paramsInfoText }}</text>
        </view>
      </view>

      <!-- Accessories Card -->
      <view class="card">
        <view class="card-title">配件信息</view>
        <view class="param-list" v-if="accessoryList.length">
          <view class="param-row" v-for="(item, index) in accessoryList" :key="`${item.name || 'accessory'}-${index}`">
            <text class="param-name">
              {{ item.name || '--' }}
              <text v-if="item.count || item.unit">（{{ item.count || 0 }}{{ item.unit || '' }}）</text>
            </text>
            <text class="param-value">{{ item.description || '--' }}</text>
          </view>
        </view>
        <view class="info-row" v-else>
          <text class="label">配件信息</text>
          <text class="value">{{ accessoriesText }}</text>
        </view>
      </view>

      <!-- Rent Plan Card -->
      <view class="card">
        <view class="card-title">租赁方案</view>
        <view class="param-list" v-if="leasePlanRows.length">
          <view class="param-row" v-for="(item, index) in leasePlanRows" :key="item.id || index">
            <text class="param-name">{{ item.planName || '--' }}</text>
            <text class="param-value">{{ item.summary || '--' }}</text>
          </view>
        </view>
        <view class="info-row" v-else>
          <text class="label">租赁方案</text>
          <text class="value">--</text>
        </view>
      </view>

      <!-- SKU Card -->
      <view class="card">
        <view class="card-title">SKU信息</view>
        <view class="param-list" v-if="skuRows.length">
          <view class="param-row" v-for="(item, index) in skuRows" :key="item.id || item.skuCode || index">
            <text class="param-name">{{ item.skuCode || '--' }}</text>
            <text class="param-value">{{ item.summary || '--' }}</text>
          </view>
        </view>
        <view class="info-row" v-else>
          <text class="label">SKU信息</text>
          <text class="value">--</text>
        </view>
      </view>

      <!-- Business Data Card -->
      <view class="card">
        <view class="card-title">经营数据</view>
        <view class="info-row">
          <text class="label">商家信息</text>
          <text class="value">{{ merchantText }}</text>
        </view>
        <view class="info-row">
          <text class="label">原价</text>
          <text class="value">{{ originalPriceText }}</text>
        </view>
        <view class="info-row">
          <text class="label">重量</text>
          <text class="value">{{ weightText }}</text>
        </view>
        <view class="info-row">
          <text class="label">租期范围</text>
          <text class="value">{{ rentalRangeText }}</text>
        </view>
        <view class="info-row">
          <text class="label">总租赁量</text>
          <text class="value">{{ totalRentalsText }}</text>
        </view>
        <view class="info-row">
          <text class="label">浏览量</text>
          <text class="value">{{ viewCountText }}</text>
        </view>
        <view class="info-row">
          <text class="label">上架状态</text>
          <text class="value">{{ statusText }}</text>
        </view>
        <view class="info-row">
          <text class="label">创建时间</text>
          <text class="value">{{ createTimeText }}</text>
        </view>
        <view class="info-row">
          <text class="label">更新时间</text>
          <text class="value">{{ updateTimeText }}</text>
        </view>
      </view>

      <!-- Description Card -->
      <view class="card">
        <view class="card-title">商品描述</view>
        <view class="info-row">
          <text class="label">商品描述</text>
          <text class="value params-text">{{ descriptionText }}</text>
        </view>
        <view class="info-row">
          <text class="label">商品特征</text>
          <text class="value params-text">{{ featureText }}</text>
        </view>
      </view>

    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { navigateBack } from '@/utils/router'
import { getSpuDetail, parseSpuDetailResponse } from '@/services/product'
import { getMerchantGoodsDetail, parseMerchantGoodsDetailResponse } from '@/services/merchantGoods'

const safeTop = ref(0)
const sourceType = ref('user')
const titleText = ref('')
const priceText = ref('')
const creditFree = ref(true)
const depositAmount = ref(0)
const stock = ref(0)
const conditionText = ref('--')
const tagList = ref([])
const productImages = ref([])
const deliveryText = ref('付款后24小时内发货')
const returnPolicyText = ref('满180天归还包邮')
const paramsInfoText = ref('苹果 | iPhone17 pro | 全网通 | 256G、512G | 官方未公布 | 双卡双待 | 面容识别 | 2025年9月19日 | 120Hz | 6.3英寸 | 租赁服务设备零售机 | A19仿生芯片 | Type-C | 支持 | 国行')
const serviceContentText = ref('包邮')
const accessoriesText = ref('--')
const merchantText = ref('--')
const originalPriceText = ref('--')
const weightText = ref('--')
const rentalRangeText = ref('--')
const totalRentalsText = ref('--')
const viewCountText = ref('--')
const statusText = ref('--')
const createTimeText = ref('--')
const updateTimeText = ref('--')
const descriptionText = ref('--')
const featureText = ref('--')
const videoUrlText = ref('--')

const paramsList = ref([])
const accessoryList = ref([])
const leasePlanRows = ref([])
const skuRows = ref([])

const selectorModelOptions = ref([])
const selectorRentalOptions = ref([])
const selectorColorOptions = ref([])
const selectorStorageOptions = ref([])
const selectorPeriodOptions = ref([])

const defaultImages = [
  '/static/icons/iPhoneIcon.png',
  '/static/icons/iPhoneIcon.png',
  '/static/icons/iPhoneIcon.png',
  '/static/icons/iPhoneIcon.png',
  '/static/icons/iPhoneIcon.png'
]

const handleBack = () => {
  navigateBack()
}

const handlePreviewImage = (index, images) => {
  if (!images || images.length === 0) return
  uni.previewImage({
    current: index,
    urls: images
  })
}

function normalizeOptionList(source = [], fallback = []) {
  const result = []
  const seen = new Set()
  const addOption = (item) => {
    if (!item) return
    let label = ''
    let value = ''
    if (typeof item === 'string' || typeof item === 'number') {
      label = String(item).trim()
      value = label
    } else {
      label = String(item.label ?? item.attrValue ?? item.value ?? item.name ?? '').trim()
      value = String(item.value ?? item.id ?? label).trim()
    }
    if (!label || seen.has(label)) return
    seen.add(label)
    result.push({ label, value: value || label })
  }
  source.forEach(addOption)
  fallback.forEach(addOption)
  return result
}

function normalizeImageList(images = []) {
  const list = []
  const seen = new Set()
  images.forEach((item) => {
    const text = String(item || '').trim()
    if (!text || seen.has(text)) return
    seen.add(text)
    list.push(text)
  })
  return list
}

function toDisplayText(value, fallback = '--') {
  if (value === undefined || value === null) return fallback
  const text = String(value).trim()
  return text || fallback
}

function toMoneyText(value, suffix = '') {
  if (value === undefined || value === null || value === '') return '--'
  const num = Number(value)
  if (!Number.isFinite(num)) return '--'
  const display = Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/\.?0+$/, '')
  return `¥${display}${suffix}`
}

function getConditionText(tags = [], fallback = '--') {
  const fromTag = tags.find((tag) => /新/.test(String(tag)))
  if (fromTag) return String(fromTag)
  return fallback || '--'
}

function applyCommonDetail(detail = {}) {
  titleText.value = detail.name || '商品详情'
  const daily = detail.dailyRent ?? detail.rentalPrice
  priceText.value = daily !== undefined && daily !== null && daily !== '' ? `¥${daily}/天` : '--'
  depositAmount.value = Number(detail.deposit) || 0
  stock.value = Number(detail.totalInventory ?? detail.stock ?? 0) || 0
  creditFree.value = Boolean(detail.creditFree)
  const imageList = normalizeImageList(detail.images || [])
  productImages.value = imageList.length ? imageList : defaultImages
  originalPriceText.value = toMoneyText(detail.originalPrice)
  descriptionText.value = toDisplayText(detail.description)
  featureText.value = toDisplayText(detail.features)
  videoUrlText.value = toDisplayText(detail.videoUrl)
}

function applyUserDetail(detail = {}) {
  applyCommonDetail(detail)
  tagList.value = ['iPhone', '99新', '信用免押']
  conditionText.value = getConditionText(tagList.value, '99新')
  deliveryText.value = '付款后24小时内发货'
  returnPolicyText.value = '满180天归还包邮'
  serviceContentText.value = '包邮'
  paramsInfoText.value = '苹果 | iPhone17 pro | 全网通 | 256G、512G | 官方未公布 | 双卡双待 | 面容识别 | 2025年9月19日 | 120Hz | 6.3英寸 | 租赁服务设备零售机 | A19仿生芯片 | Type-C | 支持 | 国行'
  accessoriesText.value = '--'
  paramsList.value = []
  accessoryList.value = []
  leasePlanRows.value = []
  skuRows.value = []
  merchantText.value = toDisplayText(detail.merchantId || detail.merchantName)
  weightText.value = '--'
  rentalRangeText.value = '--'
  totalRentalsText.value = '--'
  viewCountText.value = '--'
  statusText.value = '--'
  createTimeText.value = '--'
  updateTimeText.value = '--'

  const optionMap = detail.optionMap || {}
  const toArray = (setLike) => Array.from(setLike || [])

  selectorColorOptions.value = normalizeOptionList(
    detail.colorOptions || [],
    toArray(optionMap['颜色'])
  )
  selectorStorageOptions.value = normalizeOptionList(
    detail.storageOptions || [],
    toArray(optionMap['内存'])
  )
  selectorModelOptions.value = normalizeOptionList(
    detail.modelOptions || [],
    ['iPhone17', 'iPhone17 pro', 'iPhone17 pro max']
  )
  selectorRentalOptions.value = normalizeOptionList(
    detail.rentalOptions || [],
    ['随租随还/随时购买', '到期可归还/续租/购买', '随租随还(1个月起)/随时购买', '随租随还(6个月起)/随时购买']
  )
  selectorPeriodOptions.value = normalizeOptionList(
    detail.periodOptions || [],
    ['90天', '180天', '365天', '400天']
  )
}

function applyMerchantDetail(detail = {}) {
  applyCommonDetail(detail)

  const tags = Array.isArray(detail.tags) ? detail.tags : []
  const fallbackTags = [detail.brandName, detail.categoryName].filter(Boolean)
  tagList.value = normalizeOptionList(tags, fallbackTags).map((item) => item.label)
  if (!tagList.value.length) {
    tagList.value = ['暂无标签']
  }
  conditionText.value = getConditionText(tagList.value, detail.conditionText || '--')

  const optionMap = detail.optionMap || {}
  const mapValues = (key) => Array.from(optionMap[key] || [])
  const skuNameFallback = (detail.skuList || []).map((sku) => sku?.skuName).filter(Boolean)
  const leaseNameFallback = (detail.leasePlanList || []).map((plan) => plan?.planName).filter(Boolean)
  const leasePeriodFallback = (detail.leasePlanList || [])
    .map((plan) => (plan?.minDays || plan?.maxDays ? `${plan.minDays || 0}-${plan.maxDays || 0}天` : ''))
    .filter(Boolean)

  selectorColorOptions.value = normalizeOptionList(
    detail.colorOptions || [],
    mapValues('颜色')
  )
  selectorStorageOptions.value = normalizeOptionList(
    detail.storageOptions || [],
    mapValues('内存')
  )
  selectorModelOptions.value = normalizeOptionList(
    detail.modelOptions || [],
    skuNameFallback
  )
  selectorRentalOptions.value = normalizeOptionList(
    detail.rentalOptions || [],
    leaseNameFallback
  )
  selectorPeriodOptions.value = normalizeOptionList(
    detail.periodOptions || [],
    leasePeriodFallback
  )

  deliveryText.value = detail.deliveryHour
    ? `付款后${detail.deliveryHour}小时内发货`
    : '以商家配送说明为准'

  if (detail.minRentalDays || detail.maxRentalDays) {
    const min = Number(detail.minRentalDays) || 0
    const max = Number(detail.maxRentalDays) || 0
    returnPolicyText.value = `支持${min}-${max}天租期`
    rentalRangeText.value = `${min}-${max}天`
  } else {
    returnPolicyText.value = '以商家归还政策为准'
    rentalRangeText.value = '--'
  }

  serviceContentText.value = Number(detail.freeDelivery) === 1 ? '包邮' : '不包邮'
  paramsList.value = Array.isArray(detail.goodsParamList) ? detail.goodsParamList : []
  paramsInfoText.value = paramsList.value.length
    ? paramsList.value.map((item) => `${item.paramName}:${item.paramValue}`).join(' | ')
    : [
        detail.brandName,
        detail.categoryName,
        detail.features,
        detail.description
      ].filter(Boolean).join(' | ') || '--'

  accessoryList.value = Array.isArray(detail.accessoryList) ? detail.accessoryList : []
  accessoriesText.value = accessoryList.value.length
    ? accessoryList.value.map((item) => `${item.name || '--'} x ${item.count || 0}${item.unit || ''}`).join('，')
    : toDisplayText(detail.accessories)

  leasePlanRows.value = (Array.isArray(detail.leasePlanList) ? detail.leasePlanList : []).map((item) => {
    const min = Number(item?.minDays) || 0
    const max = Number(item?.maxDays) || 0
    const cycle = Number(item?.billingCycle) || 0
    return {
      id: item?.id,
      planName: item?.planName || '--',
      summary: [
        cycle ? `计费周期${cycle}天` : '',
        (min || max) ? `租期${min}-${max}天` : '',
        `可续租:${Number(item?.canRenew) === 1 ? '是' : '否'}`,
        `可买断:${Number(item?.canBuy) === 1 ? '是' : '否'}`
      ].filter(Boolean).join(' | ')
    }
  })

  skuRows.value = (Array.isArray(detail.skuList) ? detail.skuList : []).map((item) => ({
    id: item?.id,
    skuCode: item?.skuCode || '--',
    summary: [
      item?.serialNumber ? `SN:${item.serialNumber}` : '',
      item?.goodsCateId ? `分类:${item.goodsCateId}` : '',
      item?.createTime ? `创建:${item.createTime}` : ''
    ].filter(Boolean).join(' | ') || '--'
  }))

  const merchantName = [detail.merchantName, detail.merchantId].filter(Boolean).join(' / ')
  merchantText.value = merchantName || '--'
  weightText.value = detail.weight !== undefined && detail.weight !== null ? `${detail.weight}kg` : '--'
  totalRentalsText.value = toDisplayText(detail.totalRentals)
  viewCountText.value = toDisplayText(detail.viewCount)
  statusText.value = Number(detail.status) === 1 ? '上架' : Number(detail.status) === 0 ? '下架' : '--'
  createTimeText.value = toDisplayText(detail.createTime)
  updateTimeText.value = toDisplayText(detail.updateTime)
}

async function loadUserDetail(productId) {
  const resp = await getSpuDetail(productId)
  const detail = parseSpuDetailResponse(resp)
  if (!detail) {
    throw new Error(resp?.msg || '获取商品详情失败')
  }
  applyUserDetail(detail)
}

async function loadMerchantDetail(productId) {
  const resp = await getMerchantGoodsDetail(productId)
  if (resp?.code && Number(resp.code) !== 200) {
    throw new Error(resp?.msg || '获取商家商品详情失败')
  }
  const detail = parseMerchantGoodsDetailResponse(resp)
  if (!detail) {
    throw new Error('商家商品详情为空')
  }
  applyMerchantDetail(detail)
}

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync()
  const safeArea = systemInfo.safeArea
  if (safeArea) {
    safeTop.value = safeArea.top || systemInfo.statusBarHeight || 0
  } else {
    safeTop.value = systemInfo.statusBarHeight || 0
  }
})

onLoad(async (options = {}) => {
  const productId = options.id || options.spuId || ''
  sourceType.value = options.source === 'merchant' ? 'merchant' : 'user'

  if (!productId) {
    setupMockData()
    return
  }

  try {
    if (sourceType.value === 'merchant') {
      try {
        await loadMerchantDetail(productId)
        return
      } catch (error) {
        console.warn('[product-detail] load merchant detail failed, fallback to user detail', error)
      }
    }
    await loadUserDetail(productId)
  } catch (error) {
    console.error('[product-detail] load detail failed', error)
    setupMockData()
  }
})

const setupMockData = () => {
  titleText.value = 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新品上新'
  priceText.value = '¥5.21/天'
  depositAmount.value = 1234
  stock.value = 1234
  creditFree.value = true
  conditionText.value = '99新'
  tagList.value = ['iPhone', '99新', '信用免押']
  productImages.value = defaultImages
  deliveryText.value = '付款后24小时内发货'
  returnPolicyText.value = '满180天归还包邮'
  serviceContentText.value = '包邮'
  paramsInfoText.value = '苹果 | iPhone17 pro | 全网通 | 256G、512G | 官方未公布 | 双卡双待 | 面容识别 | 2025年9月19日 | 120Hz | 6.3英寸 | 租赁服务设备零售机 | A19仿生芯片 | Type-C | 支持 | 国行'
  accessoriesText.value = '充电器 x 1个，数据线 x 1条，手机壳 x 1个'
  merchantText.value = '示例商家 / 2015685724565000198'
  originalPriceText.value = '¥100'
  weightText.value = '0.5kg'
  rentalRangeText.value = '7-365天'
  totalRentalsText.value = '5000'
  viewCountText.value = '10000'
  statusText.value = '上架'
  createTimeText.value = '2026-01-21 10:36:35'
  updateTimeText.value = '2026-03-09 10:27:37'
  descriptionText.value = 'ThinkPad X1 Carbon 14英寸高端商务笔记本电脑，采用碳纤维材质，轻薄坚固，适合商务出差使用。'
  featureText.value = '--'
  videoUrlText.value = '--'
  paramsList.value = [
    { paramName: '品牌', paramValue: '苹果' },
    { paramName: '型号', paramValue: 'iPhone 17 Pro Max' },
    { paramName: '网络制式', paramValue: '全网通' }
  ]
  accessoryList.value = [
    { name: '充电器', count: 1, unit: '个', description: '20W快充充电器' },
    { name: '数据线', count: 1, unit: '条', description: 'USB-C数据线' },
    { name: '手机壳', count: 1, unit: '个', description: '透明硅胶手机壳' }
  ]
  leasePlanRows.value = [
    { id: 1, planName: '随借随还', summary: '计费周期1天 | 租期7-30天 | 可续租:是 | 可买断:是' },
    { id: 2, planName: '长租优惠', summary: '计费周期30天 | 租期31-365天 | 可续租:是 | 可买断:是' }
  ]
  skuRows.value = [
    { skuCode: 'SKU00000012', summary: 'SN:6827444377208 | 分类:1,4,7 | 创建:2026-01-28 14:39:18' },
    { skuCode: 'SKU00000013', summary: 'SN:7555518085627 | 分类:2,5,8 | 创建:2026-01-28 14:39:18' }
  ]

  selectorModelOptions.value = normalizeOptionList(['iPhone17', 'iPhone17 pro', 'iPhone17 pro max'])
  selectorRentalOptions.value = normalizeOptionList(['随租随还/随时购买', '到期可归还/续租/购买', '随租随还(1个月起)/随时购买', '随租随还(6个月起)/随时购买'])
  selectorColorOptions.value = normalizeOptionList(['银色', '星宇橙', '深蓝色', '随机颜色'])
  selectorStorageOptions.value = normalizeOptionList(['256G', '512G', '1TB'])
  selectorPeriodOptions.value = normalizeOptionList(['90天', '180天', '365天', '400天'])
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f6f7;
}

.header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  z-index: 100;
  border-bottom: 1rpx solid #eee;
}

.nav-bar {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.back-btn {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 32px;
  color: #333;
  font-weight: 300;
}

.title {
  font-size: 17px;
  font-weight: 600;
  color: #333;
}

.content {
  padding: 20rpx;
  box-sizing: border-box;
  padding-bottom: 40rpx;
}

.card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 30rpx;
}

.info-row {
  display: flex;
  margin-bottom: 24rpx;
}

.info-row:last-child {
  margin-bottom: 0;
}

.label {
  width: 140rpx;
  font-size: 26rpx;
  color: #999;
  flex-shrink: 0;
}

.value {
  flex: 1;
  font-size: 26rpx;
  color: #333;
  line-height: 1.4;
}

.value.price {
  color: #333;
}

.checkbox-row {
  display: flex;
  align-items: center;
  margin-left: 140rpx; /* Align with value column */
}

.checkbox {
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid #333;
  border-radius: 4rpx;
  margin-right: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #333; /* Checked state */
}

.checkbox.checked {
  background-color: #333;
  border-color: #333;
}

.checkmark {
  color: #fff;
  font-size: 24rpx;
  line-height: 1;
}

.checkbox-label {
  font-size: 26rpx;
  color: #333;
}

/* Tags */
.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.tag {
  border: 1rpx solid #1890ff;
  color: #1890ff;
  font-size: 24rpx;
  padding: 6rpx 20rpx;
  border-radius: 8rpx;
}

/* Images Grid */
.images-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.grid-image {
  width: 100%;
  height: 200rpx;
  border-radius: 8rpx;
  background-color: #f0f0f0;
}

/* Specs */
.spec-row {
  display: flex;
  margin-bottom: 30rpx;
}

.spec-row:last-child {
  margin-bottom: 0;
}

.spec-label {
  width: 140rpx;
  font-size: 26rpx;
  color: #999;
  flex-shrink: 0;
  padding-top: 10rpx;
}

.chips-container {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.chip {
  border: 1rpx solid #1890ff;
  color: #1890ff;
  font-size: 24rpx;
  padding: 10rpx 24rpx;
  border-radius: 8rpx;
  background-color: #fff;
}

/* Params Text */
.params-text {
  font-size: 24rpx;
  color: #666;
  line-height: 1.6;
  text-align: justify;
}

.param-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.param-row {
  display: flex;
  gap: 20rpx;
}

.param-name {
  width: 200rpx;
  font-size: 26rpx;
  color: #999;
  flex-shrink: 0;
}

.param-value {
  flex: 1;
  font-size: 26rpx;
  color: #333;
  line-height: 1.5;
}
</style>
