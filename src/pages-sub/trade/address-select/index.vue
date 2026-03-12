<template>
  <view class="address-select-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="选择收货地址" :withSpacer="true" />
    
    <view class="address-select-content">
      <!-- A) 顶部搜索框（仅 UI，占位） -->
      <view class="search-box">
        <input
          class="search-input"
          placeholder="请输入小区、街道或公司名称"
          disabled
        />
      </view>
      
      <!-- B+C) 送至和定位区域（合并容器） -->
      <view class="deliver-location-container">
        <!-- B) 第一排橙色区域：送至（当前默认收货地址） -->
        <view class="deliver-to-section" @click="handleDeliverToClick">
          <image
            src="/static/icons/address-position.png"
            class="deliver-to-icon"
            mode="aspectFit"
          />
          <text class="deliver-to-text">{{ deliverToText }}</text>
        </view>
        
        <!-- C) 当前定位区域（第二排） -->
        <view class="location-section">
          <view class="location-header">
            <text class="location-title">当前定位</text>
            <view class="refresh-location-btn" @click.stop="handleRefreshLocation">
              <view class="refresh-wrap" :class="{ 'is-loading': isLoadingLocation }">
                <image
                  src="/static/icons/address-refresh.png"
                  class="refresh-icon"
                  mode="aspectFit"
                />
              </view>
              <text class="refresh-text">刷新定位</text>
            </view>
          </view>
          <view class="location-content" @click="handleSelectGpsLocation">
            <text class="location-text">{{ currentLocationText }}</text>
          </view>
        </view>
      </view>
      
      <!-- D) 我的收货地址（列表） -->
      <view class="address-list-section">
        <text class="section-title">我的收货地址</text>
        <view
          v-for="item in addressList"
          :key="item.id"
          class="address-card"
          :class="{ 'address-card-selected': isAddressSelected(item) }"
          @click="handleSelectAddress(item)"
        >
          <view class="address-card-content">
            <text class="address-card-text">{{ getAddressText(item) }}</text>
            <text class="address-card-info">{{ item.name }} {{ item.phone }}</text>
          </view>
          <image
            v-if="isAddressSelected(item)"
            src="/static/icons/address-check.png"
            class="address-card-check"
            mode="aspectFit"
          />
        </view>
      </view>
      
      <!-- E) 其他城市（省份列表） -->
      <view class="other-cities-section">
        <text class="section-title">其他城市</text>
        <view
          v-for="province in provinceList"
          :key="province.code"
          class="city-item"
          @click="handleSelectProvince(province)"
        >
          <text class="city-item-text">{{ province.name }}</text>
          <text class="city-item-arrow">></text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useAddressStore } from '@/store/address'
import { navigateTo, navigateBack } from '@/utils/router'
import { getLocationSafe, reverseGeocodeSafe } from '@/utils/native/location'
import { getAddressShortText } from '@/services/geocoding'
import { getProvinces } from '@/services/region'

const addressStore = useAddressStore()

// 当前定位文本
const currentLocationText = ref('正在定位...')
const isLoadingLocation = ref(false)

// 省份列表
const provinceList = ref([])

// 地址列表
const addressList = computed(() => {
  return addressStore.sortedAddresses
})

// 送至文本（严格绑定默认地址，优先级：defaultAddress > addressList[0] > selectedRegion > gpsLocation > "请选择收货地址"）
const deliverToText = computed(() => {
  // 1. 默认地址（优先）
  const defaultAddr = addressStore.defaultAddress
  if (defaultAddr) {
    return getAddressFullText(defaultAddr)
  }
  
  // 2. 地址列表第一个（若无默认地址）
  if (addressList.value.length > 0) {
    return getAddressFullText(addressList.value[0])
  }
  
  // 3. 手动选择的省市区
  if (addressStore.selectedRegion) {
    const region = addressStore.selectedRegion
    return [region.provinceName, region.cityName, region.districtName]
      .filter(Boolean).join('')
  }
  
  // 4. GPS定位
  if (addressStore.gpsLocation && addressStore.gpsLocation.address) {
    return addressStore.gpsLocation.address
  }
  
  // 5. 默认提示
  return '请选择收货地址'
})

// 获取地址完整文本
function getAddressFullText(item) {
  if (item.province || item.city || item.district || item.detail) {
    const region = [item.province, item.city, item.district].filter(Boolean).join('')
    return region ? `${region}${item.detail || ''}` : (item.detail || item.address || '')
  }
  return item.address || item.fullText || ''
}

// 获取地址文本（用于列表显示）
function getAddressText(item) {
  if (item.province || item.city || item.district || item.detail) {
    const region = [item.province, item.city, item.district].filter(Boolean).join('')
    return region ? `${region}${item.detail || ''}` : (item.detail || item.address || '')
  }
  return item.address || ''
}

// 判断地址是否被选中（严格绑定默认地址）
// 规则：默认地址ID || 地址列表第一个ID
const selectedAddressId = computed(() => {
  const defaultId = addressStore.defaultAddressId
  if (defaultId) {
    return defaultId
  }
  // 若无默认地址，选中列表第一个
  if (addressList.value.length > 0) {
    return addressList.value[0].id
  }
  return null
})

function isAddressSelected(item) {
  return selectedAddressId.value === item.id
}

// 处理"送至"区域点击（使用默认地址）
async function handleDeliverToClick() {
  // 优先使用默认地址
  const targetAddress = addressStore.defaultAddress || (addressList.value.length > 0 ? addressList.value[0] : null)
  
  if (targetAddress) {
    // 如果已有默认地址，直接返回
    if (addressStore.defaultAddress) {
      navigateBack()
      return
    }
    // 如果没有默认地址，将第一个设为默认并返回
    try {
      await addressStore.setDefault(targetAddress.id)
      await addressStore.setSelectedAddress(targetAddress)
      navigateBack()
    } catch (error) {
      console.error('[handleDeliverToClick] 设置默认地址失败', error)
      uni.showToast({
        title: '设置失败，请重试',
        icon: 'none'
      })
    }
  } else {
    // 如果无地址 -> 跳转到新增地址页
    navigateTo('/pages-sub/trade/address/edit')
  }
}

// 处理刷新定位
async function handleRefreshLocation() {
  // 防止并发触发
  if (isLoadingLocation.value) {
    console.log('[handleRefreshLocation] 定位进行中，忽略重复点击')
    return
  }
  
  isLoadingLocation.value = true
  currentLocationText.value = '正在定位...'
  
  try {
    // 步骤1：获取经纬度
    const location = await getLocationSafe()
    
    // 步骤2：逆地理编码
    const geocodeResult = await reverseGeocodeSafe(location.latitude, location.longitude)
    const shortText = getAddressShortText(geocodeResult)
    
    // 更新显示
    currentLocationText.value = shortText || geocodeResult.formatted || '定位成功'
    
    // 保存到 store（但不自动选择，需要用户点击）
    const gpsLocationData = {
      lat: location.latitude,
      lng: location.longitude,
      address: shortText || geocodeResult.formatted,
      province: geocodeResult.province,
      city: geocodeResult.city,
      district: geocodeResult.district
    }
    // 直接赋值到 state，不调用 setGpsLocation（因为 setGpsLocation 会清除其他选择）
    addressStore.gpsLocation = gpsLocationData
    // 同时保存到本地存储
    const { setWithTTL } = await import('@/utils/native/storage')
    await setWithTTL('gps_location', gpsLocationData, 100 * 365 * 24 * 60 * 60 * 1000)
    
    console.log('[handleRefreshLocation] 定位成功', { location, geocodeResult })
  } catch (error) {
    // 根据错误类型显示不同的提示
    const kind = error.kind || 'unknown'
    const platformInfo = error.platformInfo || {}
    
    let toastTitle = '定位失败'
    if (kind === 'location') {
      toastTitle = '定位失败，请检查定位权限或系统定位服务'
    } else if (kind === 'geocode') {
      toastTitle = '定位成功但解析地址失败，请稍后重试'
    }
    
    // 输出详细错误信息
    console.error('[handleRefreshLocation] 定位失败', {
      kind,
      errMsg: error.errMsg || error.message,
      platform: platformInfo.platform,
      isDevTools: platformInfo.isDevTools,
      model: platformInfo.model,
      system: platformInfo.system,
      SDKVersion: platformInfo.SDKVersion,
      statusCode: error.statusCode,
      responseBody: error.responseBody,
      fullError: error
    })
    
    uni.showToast({
      title: toastTitle,
      icon: 'none',
      duration: 3000
    })
    
    currentLocationText.value = '定位失败'
  } finally {
    isLoadingLocation.value = false
  }
}

// 处理选择GPS定位
async function handleSelectGpsLocation() {
  // 如果当前定位文本为空或失败，先尝试定位
  if (!currentLocationText.value || currentLocationText.value === '正在定位...' || currentLocationText.value === '定位失败') {
    await handleRefreshLocation()
    // 如果定位失败，不继续
    if (!addressStore.gpsLocation) {
      return
    }
  }
  
  // 如果已有定位信息，直接使用
  if (addressStore.gpsLocation) {
    await addressStore.setGpsLocation(addressStore.gpsLocation)
    navigateBack()
  } else {
    // 否则先定位
    await handleRefreshLocation()
    if (addressStore.gpsLocation) {
      await addressStore.setGpsLocation(addressStore.gpsLocation)
      navigateBack()
    }
  }
}

// 处理选择地址（选中即设为默认地址）
async function handleSelectAddress(item) {
  // 防止并发点击
  if (isLoadingLocation.value) {
    return
  }
  
  // [address-default] Phase 1 日志：选择地址点击前
  const listBefore = addressStore.sortedAddresses
  const defaultIdBefore = addressStore.defaultAddressId
  const defaultCountBefore = listBefore.filter(x => x.isDefault).length
  console.log('[address-default] address-select handleSelectAddress 点击前', {
    clickId: item.id,
    clickItemIsDefault: item.isDefault,
    defaultIdBefore,
    defaultCountBefore,
    selectedIdBefore: selectedAddressId.value
  })
  
  try {
    // 立即设为默认地址（这会更新 store 的 isDefault 字段）
    await addressStore.setDefault(item.id)
    
    // 同时更新 selectedAddress（用于显示）
    await addressStore.setSelectedAddress(item)
    
    // [address-default] Phase 1 日志：选择地址点击后
    const listAfter = addressStore.sortedAddresses
    const defaultIdAfter = addressStore.defaultAddressId
    const defaultCountAfter = listAfter.filter(x => x.isDefault).length
    const selectedIdAfter = selectedAddressId.value
    console.log('[address-default] address-select handleSelectAddress 点击后', {
      clickId: item.id,
      defaultIdAfter,
      defaultCountAfter,
      selectedIdAfter,
      allDefaults: listAfter.filter(x => x.isDefault).map(x => x.id)
    })
    
    // 返回上一页
    navigateBack()
  } catch (error) {
    console.error('[address-default] address-select handleSelectAddress 失败', error)
    uni.showToast({
      title: '设置失败，请重试',
      icon: 'none'
    })
  }
}

// 处理选择省份
function handleSelectProvince(province) {
  navigateTo('/pages-sub/trade/region-select/index', {
    level: 'province',
    parentCode: '',
    title: province.name
  })
}

// 初始化定位
async function initLocation() {
  // 如果 store 中已有定位信息，直接显示
  if (addressStore.gpsLocation) {
    currentLocationText.value = addressStore.gpsLocation.address || '已定位'
    return
  }
  
  // 否则尝试定位
  await handleRefreshLocation()
}

// 加载省份列表
async function loadProvinces() {
  try {
    const provinces = await getProvinces()
    provinceList.value = provinces
  } catch (error) {
    console.error('加载省份列表失败', error)
  }
}

onMounted(async () => {
  // 加载地址列表
  await addressStore.loadAddresses()
  await addressStore.loadSelectionState()
  
  // [address-default] Phase 1 日志：选择收货地址页 onMounted
  const list = addressStore.sortedAddresses
  const defaultAddressId = addressStore.defaultAddressId
  const defaultFromList = list.find(x => x.isDefault)
  const defaultCount = list.filter(x => x.isDefault).length
  const selectedId = selectedAddressId.value
  console.log('[address-default] address-select onMounted', {
    defaultAddressId,
    selectedId,
    len: list.length,
    defaultFromList: defaultFromList?.id || null,
    defaultCount,
    allIds: list.map(x => ({ id: x.id, isDefault: x.isDefault }))
  })
  
  // 初始化定位
  await initLocation()
  
  // 加载省份列表
  await loadProvinces()
})

onShow(async () => {
  // 每次显示时重新加载地址列表和选择状态
  await addressStore.loadAddresses()
  await addressStore.loadSelectionState()
  
  // [address-default] Phase 1 日志：选择收货地址页 onShow
  const list = addressStore.sortedAddresses
  const defaultAddressId = addressStore.defaultAddressId
  const defaultFromList = list.find(x => x.isDefault)
  const defaultCount = list.filter(x => x.isDefault).length
  const selectedId = selectedAddressId.value
  console.log('[address-default] address-select onShow', {
    defaultAddressId,
    selectedId,
    len: list.length,
    defaultFromList: defaultFromList?.id || null,
    defaultCount,
    allIds: list.map(x => ({ id: x.id, isDefault: x.isDefault }))
  })
})
</script>

<style lang="scss" scoped>
.address-select-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.address-select-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

// 搜索框
.search-box {
  width: 100%;
}

.search-input {
  width: 100%;
  height: 40px;
  padding: 0 16px;
  background-color: #ffffff;
  border-radius: 8px;
  font-size: 14px;
  color: #323233;
}

// 送至和定位容器（合并）
.deliver-location-container {
  background-color: #ffffff;
  border-radius: 8px;
  overflow: hidden;
}

// 送至区域（橙色）
.deliver-to-section {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: #fff4e6;
}

.deliver-to-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.deliver-to-text {
  flex: 1;
  font-size: 14px;
  color: #1F82EC;
  line-height: 1.5;
  word-break: break-all;
}

// 当前定位区域
.location-section {
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

.location-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.location-title {
  font-size: 16px;
  color: #323233;
  font-weight: 500;
}

.refresh-location-btn {
  display: flex;
  align-items: center;
  gap: 4px;
}

.refresh-wrap {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: addr_refresh_rotate 1s linear infinite;
  animation-play-state: paused;
  transform: translateZ(0);
  will-change: transform;
  backface-visibility: hidden;
  transform-origin: 50% 50%;
}

.refresh-wrap.is-loading {
  animation-play-state: running;
}

.refresh-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

@keyframes addr_refresh_rotate {
  from {
    transform: rotate(0deg) translateZ(0);
  }
  to {
    transform: rotate(360deg) translateZ(0);
  }
}

.refresh-text {
  font-size: 14px;
  color: #1F82EC;
}

.location-content {
  padding-top: 8px;
}

.location-text {
  font-size: 14px;
  color: #323233;
  line-height: 1.5;
}

// 我的收货地址
.address-list-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  font-size: 16px;
  color: #323233;
  font-weight: 500;
  margin-bottom: 4px;
}

.address-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background-color: #ffffff;
  border-radius: 8px;
  gap: 12px;
}

.address-card-selected {
  border: 1px solid #1F82EC;
}

.address-card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.address-card-text {
  font-size: 14px;
  color: #323233;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.address-card-info {
  font-size: 12px;
  color: #969799;
}

.address-card-check {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

// 其他城市
.other-cities-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.city-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background-color: #ffffff;
  border-radius: 8px;
}

.city-item-text {
  font-size: 14px;
  color: #323233;
}

.city-item-arrow {
  font-size: 16px;
  color: #c8c9cc;
}
</style>
