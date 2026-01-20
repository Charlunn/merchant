/**
 * 收货地址状态管理
 * 职责：管理收货地址的增删改查和持久化
 * 使用者：地址列表页、地址编辑页
 */
import { defineStore } from 'pinia'
import { setWithTTL, getWithTTL } from '@/utils/native/storage'

const STORAGE_KEY = 'address_list'

export const useAddressStore = defineStore('address', {
  state: () => ({
    addresses: []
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
            return item
          })
        }
      } catch (e) {
        console.warn('加载地址列表失败', e)
        this.addresses = []
      }
    },
    
    /**
     * 保存地址列表到本地存储
     * 使用极长 TTL（100年）实现永久存储
     */
    async saveAddresses() {
      try {
        await setWithTTL(STORAGE_KEY, this.addresses, 100 * 365 * 24 * 60 * 60 * 1000)
      } catch (e) {
        console.error('保存地址列表失败', e)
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
      
      // 取消所有默认
      this.addresses.forEach(item => {
        item.isDefault = false
      })
      
      // 设置新的默认
      this.addresses[index].isDefault = true
      await this.saveAddresses()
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
    }
  }
})
