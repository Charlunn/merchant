/**
 * 店铺收藏状态管理
 * 职责：管理用户收藏的店铺列表和状态
 * 使用者：商品详情页、店铺详情页
 */
import { defineStore } from 'pinia'
import { setWithTTL, getWithTTL } from '@/utils/native/storage'

const STORAGE_KEY = 'user_favorite_shops'

export const useShopStore = defineStore('shop', {
    state: () => ({
        favoriteShops: [] // 收藏的店铺 ID 列表
    }),

    getters: {
        /**
         * 检查店铺是否已收藏
         */
        isShopFavorited: (state) => (shopId) => {
            return state.favoriteShops.includes(shopId)
        }
    },

    actions: {
        /**
         * 从本地存储加载收藏列表
         */
        async loadFavoriteShops() {
            try {
                const saved = await getWithTTL(STORAGE_KEY)
                if (saved && Array.isArray(saved)) {
                    this.favoriteShops = saved
                }
            } catch (e) {
                console.warn('加载店铺收藏列表失败', e)
            }
        },

        /**
         * 保存收藏列表到本地存储
         */
        async saveFavoriteShops() {
            try {
                await setWithTTL(STORAGE_KEY, this.favoriteShops, 365 * 24 * 60 * 60 * 1000) // 1年
            } catch (e) {
                console.error('保存店铺收藏列表失败', e)
            }
        },

        /**
         * 切换店铺收藏状态
         */
        async toggleFavorite(shopId) {
            if (!shopId) return false

            const index = this.favoriteShops.indexOf(shopId)
            if (index > -1) {
                // 取消收藏
                this.favoriteShops.splice(index, 1)
            } else {
                // 添加收藏
                this.favoriteShops.push(shopId)
            }

            await this.saveFavoriteShops()
            return this.favoriteShops.includes(shopId)
        },

        /**
         * 设置店铺收藏状态
         */
        async setFavorite(shopId, isFavorite) {
            if (!shopId) return

            const index = this.favoriteShops.indexOf(shopId)
            const isCurrentlyFavorite = index > -1

            if (isFavorite && !isCurrentlyFavorite) {
                // 添加收藏
                this.favoriteShops.push(shopId)
                await this.saveFavoriteShops()
            } else if (!isFavorite && isCurrentlyFavorite) {
                // 取消收藏
                this.favoriteShops.splice(index, 1)
                await this.saveFavoriteShops()
            }
        }
    }
})
