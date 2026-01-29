/**
 * 收货地址状态管理
 * 职责：管理收货地址的增删改查和持久化
 * 使用者：地址列表页、地址编辑页
 */
import { defineStore } from 'pinia'
import { setWithTTL, getWithTTL } from '@/utils/native/storage'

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
     * 从本地存储加载地址列表
     */
    async loadAddresses() {
      try {
        const saved = await getWithTTL(STORAGE_KEY)
        if (saved && Array.isArray(saved)) {
          // 兼容旧数据结构：如果有 address 字段但没有 province/city/district/detail，进行转换
          this.addresses = saved.map(item => {
            if (item.address && (!item.province && !item.city && !item.district && !item.detail)) {
              // 旧格式：{id, name, phone, address, isDefault}
              // 转换为新格式：{id, name, phone, province, city, district, region, detail, isDefault}
              return {
                ...item,
                province: '',
                city: '',
                district: '',
                region: '',
                detail: item.address || ''
              }
            }
            // Phase 3 修复：统一 id 类型为 number（避免 strict equality 类型坑）
            return {
              ...item,
              id: typeof item.id === 'string' ? Number(item.id) : item.id
            }
          })

          // Phase 3 修复：数据规范化 - 确保只有一个默认地址
          const defaultCount = this.addresses.filter(x => x.isDefault).length
          if (defaultCount > 1) {
            // 多个默认：只保留第一个，其它置 false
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
            await this.saveAddresses()
            console.warn('[address-default] loadAddresses 发现多个默认地址，已规范化', {
              beforeCount: defaultCount,
              afterCount: 1
            })
          } else if (defaultCount === 0 && this.addresses.length > 0) {
            // 无默认地址：将第一个设为默认
            this.addresses[0].isDefault = true
            await this.saveAddresses()
            console.log('[address-default] loadAddresses 无默认地址，已设置第一个为默认')
          }

          // [address-default] Phase 1 日志：loadAddresses 加载后
          const finalDefaultCount = this.addresses.filter(x => x.isDefault).length
          const defaultIds = this.addresses.filter(x => x.isDefault).map(x => x.id)
          console.log('[address-default] loadAddresses 加载后', {
            len: this.addresses.length,
            defaultCount: finalDefaultCount,
            defaultIds,
            allIds: this.addresses.map(x => ({ id: x.id, isDefault: x.isDefault }))
          })
        } else {
          console.log('[address-default] loadAddresses 无数据', { saved })
          this.addresses = []
        }
      } catch (e) {
        console.warn('[address-default] loadAddresses 失败', e)
        this.addresses = []
      }
    },

    /**
     * 保存地址列表到本地存储
     * 使用极长 TTL（100年）实现永久存储
     */
    async saveAddresses() {
      // [address-default] Phase 2 日志：saveAddresses 执行前
      const defaultCount = this.addresses.filter(x => x.isDefault).length
      const defaultIds = this.addresses.filter(x => x.isDefault).map(x => x.id)
      console.log('[address-default] saveAddresses 执行前', {
        len: this.addresses.length,
        defaultCount,
        defaultIds
      })

      try {
        // Phase 3 修复：优先使用 setWithTTL，失败时降级为同步 API
        try {
          await setWithTTL(STORAGE_KEY, this.addresses, 100 * 365 * 24 * 60 * 60 * 1000)
        } catch (ttlError) {
          console.warn('[address-default] setWithTTL 失败，降级为同步 API', ttlError)
          // 降级方案：直接使用同步 API（注意：setWithTTL 会自动添加前缀，降级时也要加）
          try {
            const fullKey = 'lease_app_' + STORAGE_KEY
            uni.setStorageSync(fullKey, this.addresses)
          } catch (syncError) {
            console.error('[address-default] uni.setStorageSync 也失败', syncError)
            throw new Error('saveAddresses: storage write failed (both setWithTTL and sync failed)')
          }
        }

        // [address-default] Phase 2 日志：saveAddresses 执行后
        console.log('[address-default] saveAddresses 执行后', {
          saved: true,
          len: this.addresses.length,
          defaultCount,
          defaultIds
        })
      } catch (e) {
        console.error('[address-default] saveAddresses 失败', e)
        // Phase 3 修复：保存失败必须抛出，避免静默失败
        throw e
      }
    },

    /**
     * 添加地址
     * @param {Object} payload - 地址信息
     */
    async addAddress(payload) {
      const newId = this.addresses.length > 0
        ? Math.max(...this.addresses.map(a => a.id)) + 1
        : Date.now()

      const now = Date.now()
      const newAddress = {
        id: newId,
        name: payload.name,
        phone: payload.phone,
        province: payload.province || '',
        city: payload.city || '',
        district: payload.district || '',
        region: payload.region || '',
        detail: payload.detail || '',
        isDefault: payload.isDefault || false,
        createdAt: now,
        updatedAt: now
      }

      // 如果设置为默认地址，取消其他默认
      if (newAddress.isDefault) {
        this.addresses.forEach(item => {
          item.isDefault = false
        })
      }

      this.addresses.push(newAddress)
      await this.saveAddresses()
      return newAddress
    },

    /**
     * 更新地址
     * @param {number} id - 地址ID
     * @param {Object} payload - 更新的地址信息
     */
    async updateAddress(id, payload) {
      const index = this.addresses.findIndex(a => a.id === Number(id))
      if (index === -1) {
        throw new Error('地址不存在')
      }

      const address = this.addresses[index]
      const updatedAddress = {
        ...address,
        name: payload.name !== undefined ? payload.name : address.name,
        phone: payload.phone !== undefined ? payload.phone : address.phone,
        province: payload.province !== undefined ? payload.province : address.province,
        city: payload.city !== undefined ? payload.city : address.city,
        district: payload.district !== undefined ? payload.district : address.district,
        region: payload.region !== undefined ? payload.region : address.region,
        detail: payload.detail !== undefined ? payload.detail : address.detail,
        isDefault: payload.isDefault !== undefined ? payload.isDefault : address.isDefault,
        updatedAt: Date.now()
      }

      // 如果设置为默认地址，取消其他默认
      if (updatedAddress.isDefault && !address.isDefault) {
        this.addresses.forEach((item, idx) => {
          if (idx !== index) {
            item.isDefault = false
          }
        })
      }

      this.addresses[index] = updatedAddress
      await this.saveAddresses()
      return updatedAddress
    },

    /**
     * 删除地址
     * @param {number} id - 地址ID
     */
    async removeAddress(id) {
      const index = this.addresses.findIndex(a => a.id === Number(id))
      if (index === -1) {
        throw new Error('地址不存在')
      }

      this.addresses.splice(index, 1)
      await this.saveAddresses()
    },

    /**
     * 设置默认地址
     * @param {number} id - 地址ID
     */
    async setDefault(id) {
      const index = this.addresses.findIndex(a => a.id === Number(id))
      if (index === -1) {
        throw new Error('地址不存在')
      }

      // [address-default] Phase 1 日志：setDefault 执行前
      const beforeDefaults = this.addresses.filter(x => x.isDefault).map(x => x.id)
      console.log('[address-default] setDefault 执行前', {
        targetId: id,
        beforeDefaults,
        beforeCount: beforeDefaults.length
      })

      // 取消所有默认
      this.addresses.forEach(item => {
        item.isDefault = false
      })

      // 设置新的默认
      this.addresses[index].isDefault = true

      // Phase 3 修复：同步更新 selectedAddress，确保首页立即更新
      const newDefaultAddress = { ...this.addresses[index] }
      this.selectedAddress = newDefaultAddress
      // 清除其他选择（GPS定位、省市区选择）
      this.gpsLocation = null
      this.selectedRegion = null

      // [address-default] Phase 1 日志：setDefault 执行后（保存前）
      const afterDefaults = this.addresses.filter(x => x.isDefault).map(x => x.id)
      console.log('[address-default] setDefault 执行后（保存前）', {
        targetId: id,
        afterDefaults,
        afterCount: afterDefaults.length,
        targetIsDefault: this.addresses[index].isDefault,
        selectedAddressId: this.selectedAddress?.id
      })

      try {
        // Phase 3 修复：确保保存成功，失败时抛出错误
        await this.saveAddresses()

        // 同步保存 selectedAddress 到 storage（使用顶部导入的 setWithTTL）
        try {
          await setWithTTL(SELECTED_ADDRESS_KEY, newDefaultAddress, 100 * 365 * 24 * 60 * 60 * 1000)
          await setWithTTL(GPS_LOCATION_KEY, null, 0)
          await setWithTTL(SELECTED_REGION_KEY, null, 0)
        } catch (ttlError) {
          console.warn('[address-default] setWithTTL selectedAddress 失败，降级为同步 API', ttlError)
          // 降级方案：直接使用同步 API（注意：setWithTTL 会自动添加前缀，降级时也要加）
          try {
            const prefix = 'lease_app_'
            uni.setStorageSync(prefix + SELECTED_ADDRESS_KEY, newDefaultAddress)
            uni.removeStorageSync(prefix + GPS_LOCATION_KEY)
            uni.removeStorageSync(prefix + SELECTED_REGION_KEY)
          } catch (syncError) {
            console.error('[address-default] 保存 selectedAddress 失败', syncError)
            // 不抛出，因为地址列表已保存成功
          }
        }

        // [address-default] Phase 1 日志：setDefault 保存后
        console.log('[address-default] setDefault 保存后', {
          targetId: id,
          saved: true,
          selectedAddressId: this.selectedAddress?.id,
          defaultAddressId: this.defaultAddressId
        })
      } catch (e) {
        console.error('[address-default] setDefault 保存失败', e)
        // Phase 3 修复：保存失败必须抛出，让调用方处理
        throw e
      }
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
