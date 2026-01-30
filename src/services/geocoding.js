/**
 * 逆地理编码服务
 * 职责：将经纬度转换为地址文本（省市区）
 * 使用者：地址选择页、定位相关业务
 */
import { TENCENT_MAP_KEY, AMAP_KEY, MAP_PROVIDER, TENCENT_MAP_BASE_URL, AMAP_BASE_URL } from '@/config/map'
import { get } from './request'

/**
 * 使用腾讯位置服务进行逆地理编码
 * @param {number} lat 纬度
 * @param {number} lng 经度
 * @returns {Promise<Object>} { province, city, district, address, formatted }
 */
async function reverseGeocodeTencent(lat, lng) {
    try {
        // 腾讯位置服务逆地址解析 API
        // 文档：https://lbs.qq.com/service/webService/webServiceGuide/webServiceGcoder
        const url = `${TENCENT_MAP_BASE_URL}/ws/geocoder/v1/?location=${lat},${lng}&key=${TENCENT_MAP_KEY}&get_poi=0`

        const response = await get(url, {}, {
            header: {
                'Content-Type': 'application/json'
            }
        })

        if (response.status === 0 && response.result) {
            const result = response.result
            const adInfo = result.ad_info || {}
            const addressComponent = result.address_component || {}

            return {
                province: addressComponent.province || adInfo.province || '',
                city: addressComponent.city || adInfo.city || '',
                district: addressComponent.district || adInfo.district || '',
                address: result.formatted_addresses?.recommend || result.address || '',
                formatted: result.formatted_addresses?.recommend || result.address || ''
            }
        }

        // 腾讯 API 返回错误
        const errMsg = response.message || `status: ${response.status}`
        const error = new Error(`逆地理编码失败: ${errMsg}`)
        error.errMsg = errMsg
        error.status = response.status
        error.response = response
        throw error
    } catch (error) {
        // 保留原始错误信息
        if (!error.errMsg) {
            error.errMsg = error.message || 'unknown error'
        }
        if (!error.response && error.originalError) {
            error.response = error.originalError.response
        }
        console.error('[reverseGeocodeTencent] 失败', error)
        throw error
    }
}

/**
 * 使用高德地图进行逆地理编码
 * @param {number} lat 纬度
 * @param {number} lng 经度
 * @returns {Promise<Object>} { province, city, district, address, formatted }
 */
async function reverseGeocodeAmap(lat, lng) {
    try {
        // 高德地图逆地理编码 API
        // 文档：https://lbs.amap.com/api/webservice/guide/api/georegeo
        const url = `${AMAP_BASE_URL}/v3/geocode/regeo?location=${lng},${lat}&key=${AMAP_KEY}&radius=1000&extensions=base`

        const response = await get(url, {}, {
            header: {
                'Content-Type': 'application/json'
            }
        })

        if (response.status === '1' && response.regeocode) {
            const regeocode = response.regeocode
            const addressComponent = regeocode.addressComponent || {}

            return {
                province: addressComponent.province || '',
                city: addressComponent.city || addressComponent.district || '',
                district: addressComponent.district || '',
                address: regeocode.formatted_address || '',
                formatted: regeocode.formatted_address || ''
            }
        }

        // 高德 API 返回错误
        const errMsg = response.info || response.message || `status: ${response.status}`
        const error = new Error(`逆地理编码失败: ${errMsg}`)
        error.errMsg = errMsg
        error.status = response.status
        error.response = response
        throw error
    } catch (error) {
        // 保留原始错误信息
        if (!error.errMsg) {
            error.errMsg = error.message || 'unknown error'
        }
        if (!error.response && error.originalError) {
            error.response = error.originalError.response
        }
        console.error('[reverseGeocodeAmap] 失败', error)
        throw error
    }
}

/**
 * 逆地理编码（根据配置选择服务商）
 * @param {number} lat 纬度
 * @param {number} lng 经度
 * @returns {Promise<Object>} { province, city, district, address, formatted }
 */
export async function reverseGeocode(lat, lng) {
    if (MAP_PROVIDER === 'tencent') {
        return await reverseGeocodeTencent(lat, lng)
    } else if (MAP_PROVIDER === 'amap') {
        return await reverseGeocodeAmap(lat, lng)
    } else {
        throw new Error('未配置地图服务提供商')
    }
}

/**
 * 获取地址简写（省市区）
 * @param {Object} geocodeResult 逆地理编码结果
 * @returns {string} 地址简写，如：四川省宜宾市翠屏区
 */
export function getAddressShortText(geocodeResult) {
    const { province, city, district } = geocodeResult
    return [province, city, district].filter(Boolean).join('')
}
