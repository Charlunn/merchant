/**
 * 收货地址状态管理
 * 职责：管理收货地址的增删改查和持久化
 * 使用者：地址列表页、地址编辑页
 */
import { defineStore } from 'pinia'
import { setWithTTL, getWithTTL } from '@/utils/native/storage'
import { getAddressList, addAddress, updateAddress, deleteAddress, setDefaultAddress } from '@/services/address'

const STORAGE_KEY = 'address_list'
const SELECTED_ADDRESS_KEY = 'selected_address'
const GPS_LOCATION_KEY = 'gps_location'
const SELECTED_REGION_KEY = 'selected_region'

export const useAddressStore = defineStore('address', {
  state: () => ({
    addresses: [],
    // 当前选择的收货地址（用户从地址列表中选择的）
    selectedAddress: null,
    // 当前定位信息（GPS定位 + 逆地理编码结果）
    gpsLocation: null,
    // 用户手动选择的省市区（从省市区选择页选择）
    selectedRegion: null
  }),

  actions: {
    /**
     * 从后端加载地址列表
     */
    async loadAddresses() {
      try {
        const res = await getAddressList()
        const list = res.data || res || []
        
        if (Array.isArray(list)) {
          this.addresses = list.map(item => ({
            ...item,
            id: Number(item.id),
            // 接口返回的是 phone，前端统一映射为 receiverMobile
            receiverMobile: item.receiverMobile || item.phone || '',
            isDefault: Boolean(item.isDefault),
            // 确保经纬度存在
            lng: item.lng || null,
            lat: item.lat || null
          }))

          // 数据规范化 - 确保只有一个默认地址
          const defaultCount = this.addresses.filter(x => x.isDefault).length
          if (defaultCount > 1) {
            // 多个默认：只保留第一个
            let foundFirst = false
            this.addresses.forEach(item => {
              if (item.isDefault) {
                if (!foundFirst) {
                  foundFirst = true
                } else {
                  item.isDefault = false
                }
              }
            })
          }
        } else {
          this.addresses = []
        }
      } catch (e) {
        console.warn('[address-store] loadAddresses 失败', e)
        this.addresses = []
      }
    },

    /**
     * 添加地址
     * @param {Object} payload - 地址信息
     */
    async addAddress(payload) {
      const data = {
        receiverName: payload.receiverName || payload.name,
        receiverMobile: payload.receiverMobile || payload.phone,
        province: payload.province || '',
        city: payload.city || '',
        district: payload.district || '',
        detail: payload.detail || '',
        isDefault: payload.isDefault ? 1 : 0,
        lng: payload.lng || null,
        lat: payload.lat || null
      }
      
      await addAddress(data)
      await this.loadAddresses()
    },

    /**
     * 更新地址
     * @param {number} id - 地址ID
     * @param {Object} payload - 更新的地址信息
     */
    async updateAddress(id, payload) {
      const data = {
        id: Number(id),
        receiverName: payload.receiverName || payload.name,
        receiverMobile: payload.receiverMobile || payload.phone,
        province: payload.province || '',
        city: payload.city || '',
        district: payload.district || '',
        detail: payload.detail || '',
        isDefault: payload.isDefault ? 1 : 0,
        lng: payload.lng || null,
        lat: payload.lat || null
      }

      await updateAddress(data)
      await this.loadAddresses()
    },

    /**
     * 删除地址
     * @param {number} id - 地址ID
     */
    async removeAddress(id) {
      await deleteAddress(id)
      await this.loadAddresses()
    },

    /**
     * 设置默认地址
     * @param {number} id - 地址ID
     */
    async setDefault(id) {
      const address = this.addresses.find(a => a.id === Number(id))
      if (!address) return

      // Phase 3 修复：调用专门的设为默认接口（而不是更新接口）
      await setDefaultAddress({ id: Number(id) })
      // 重新加载列表以获取最新状态
      await this.loadAddresses()
    },

    /**
     * 根据ID获取地址
     * @param {number} id - 地址ID
     * @returns {Object|null}
     */
    getById(id) {
      return this.addresses.find(a => a.id === Number(id)) || null
    },

    /**
     * 获取默认地址
     * @returns {Object|null}
     */
    getDefaultAddress() {
      return this.addresses.find(a => a.isDefault) || null
    },

    /**
     * 从本地存储加载选择状态
     */
    async loadSelectionState() {
      try {
        const selectedAddress = await getWithTTL(SELECTED_ADDRESS_KEY)
        if (selectedAddress) {
          this.selectedAddress = selectedAddress
        }

        const gpsLocation = await getWithTTL(GPS_LOCATION_KEY)
        if (gpsLocation) {
          this.gpsLocation = gpsLocation
        }

        const selectedRegion = await getWithTTL(SELECTED_REGION_KEY)
        if (selectedRegion) {
          this.selectedRegion = selectedRegion
        }
      } catch (e) {
        console.warn('加载选择状态失败', e)
      }
    },

    /**
     * 设置选择的收货地址
     * @param {Object} address - 地址对象
     */
    async setSelectedAddress(address) {
      this.selectedAddress = address
      // 清除其他选择
      this.gpsLocation = null
      this.selectedRegion = null
      await setWithTTL(SELECTED_ADDRESS_KEY, address, 100 * 365 * 24 * 60 * 60 * 1000)
      await setWithTTL(GPS_LOCATION_KEY, null, 0)
      await setWithTTL(SELECTED_REGION_KEY, null, 0)
    },

    /**
     * 设置GPS定位信息
     * @param {Object} location - 定位信息 { lat, lng, address, province, city, district }
     */
    async setGpsLocation(location) {
      this.gpsLocation = location
      // 清除其他选择
      this.selectedAddress = null
      this.selectedRegion = null
      await setWithTTL(GPS_LOCATION_KEY, location, 100 * 365 * 24 * 60 * 60 * 1000)
      await setWithTTL(SELECTED_ADDRESS_KEY, null, 0)
      await setWithTTL(SELECTED_REGION_KEY, null, 0)
    },

    /**
     * 设置选择的省市区
     * @param {Object} region - 省市区信息 { provinceName, cityName, districtName, provinceCode, cityCode, districtCode }
     */
    async setSelectedRegion(region) {
      this.selectedRegion = region
      // 清除其他选择
      this.selectedAddress = null
      this.gpsLocation = null
      await setWithTTL(SELECTED_REGION_KEY, region, 100 * 365 * 24 * 60 * 60 * 1000)
      await setWithTTL(SELECTED_ADDRESS_KEY, null, 0)
      await setWithTTL(GPS_LOCATION_KEY, null, 0)
    },

    /**
     * 清除所有选择状态
     */
    async clearSelection() {
      this.selectedAddress = null
      this.gpsLocation = null
      this.selectedRegion = null
      await setWithTTL(SELECTED_ADDRESS_KEY, null, 0)
      await setWithTTL(GPS_LOCATION_KEY, null, 0)
      await setWithTTL(SELECTED_REGION_KEY, null, 0)
    }
  },

  getters: {
    /**
     * 获取排序后的地址列表（默认地址在前）
     */
    sortedAddresses: (state) => {
      return [...state.addresses].sort((a, b) => {
        if (a.isDefault && !b.isDefault) return -1
        if (!a.isDefault && b.isDefault) return 1
        return (b.updatedAt || 0) - (a.updatedAt || 0)
      })
    },

    /**
     * 获取默认地址
     */
    defaultAddress: (state) => {
      return state.addresses.find(a => a.isDefault) || null
    },

    /**
     * 获取默认地址ID
     */
    defaultAddressId: (state) => {
      const defaultAddr = state.addresses.find(a => a.isDefault)
      return defaultAddr ? defaultAddr.id : null
    },

    /**
     * 获取当前显示的地址文本（优先级：selectedAddress > defaultAddress > addressList[0] > selectedRegion > gpsLocation > "请选择收货地址"）
     */
    displayAddressText: (state) => {
      // 1. 用户选择的地址
      if (state.selectedAddress) {
        const addr = state.selectedAddress
        if (addr.province || addr.city || addr.district || addr.detail) {
          const region = [addr.province, addr.city, addr.district].filter(Boolean).join('')
          return region ? `${region}${addr.detail || ''}` : (addr.detail || addr.address || '')
        }
        return addr.address || addr.fullText || ''
      }

      // 2. 默认地址
      const defaultAddr = state.addresses.find(a => a.isDefault)
      if (defaultAddr) {
        if (defaultAddr.province || defaultAddr.city || defaultAddr.district || defaultAddr.detail) {
          const region = [defaultAddr.province, defaultAddr.city, defaultAddr.district].filter(Boolean).join('')
          return region ? `${region}${defaultAddr.detail || ''}` : (defaultAddr.detail || defaultAddr.address || '')
        }
        return defaultAddr.address || ''
      }

      // 3. 地址列表第一个
      if (state.addresses.length > 0) {
        const firstAddr = state.addresses[0]
        if (firstAddr.province || firstAddr.city || firstAddr.district || firstAddr.detail) {
          const region = [firstAddr.province, firstAddr.city, firstAddr.district].filter(Boolean).join('')
          return region ? `${region}${firstAddr.detail || ''}` : (firstAddr.detail || firstAddr.address || '')
        }
        return firstAddr.address || ''
      }

      // 4. 手动选择的省市区
      if (state.selectedRegion) {
        const region = [state.selectedRegion.provinceName, state.selectedRegion.cityName, state.selectedRegion.districtName]
          .filter(Boolean).join('')
        return region || ''
      }

      // 5. GPS定位
      if (state.gpsLocation && state.gpsLocation.address) {
        return state.gpsLocation.address
      }

      // 6. 默认提示
      return '请选择收货地址'
    },

    /**
     * 获取当前选择的地址完整信息（用于构建 fullText）
     */
    currentAddressFullText: (state) => {
      if (state.selectedAddress) {
        const addr = state.selectedAddress
        if (addr.province || addr.city || addr.district || addr.detail) {
          const region = [addr.province, addr.city, addr.district].filter(Boolean).join('')
          return region ? `${region}${addr.detail || ''}` : (addr.detail || addr.address || '')
        }
        return addr.address || addr.fullText || ''
      }
      return ''
    }
  }
})
