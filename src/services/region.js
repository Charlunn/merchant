/**
 * 省市区数据服务
 * 职责：提供省市区三级行政区数据
 * 使用者：省市区选择页
 */
import { TENCENT_MAP_KEY, AMAP_KEY, MAP_PROVIDER, TENCENT_MAP_BASE_URL, AMAP_BASE_URL } from '@/config/map'
import { get } from './request'
import { setWithTTL, getWithTTL } from '@/utils/native/storage'

// 缓存 key
const CACHE_KEY_PREFIX = 'region_cache_'
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000 // 7天

/**
 * 使用高德地图获取省份列表
 * @returns {Promise<Array>} 省份列表 [{ name, code, ... }]
 */
async function getProvincesAmap() {
  try {
    // 高德地图行政区查询 API
    // 文档：https://lbs.amap.com/api/webservice/guide/api/district
    const url = `${AMAP_BASE_URL}/v3/config/district?key=${AMAP_KEY}&keywords=&subdistrict=0&extensions=base`
    
    console.log('[region] getProvincesAmap 请求 URL', url)
    
    const response = await get(url, {}, {
      header: {
        'Content-Type': 'application/json'
      }
    })
    
    console.log('[region] getProvincesAmap 响应', {
      status: response.status,
      hasDistricts: !!response.districts,
      districtsLength: response.districts?.length || 0,
      responseData: JSON.stringify(response).substring(0, 500)
    })
    
    if (response.status === '1' && response.districts && response.districts.length > 0) {
      // 中国作为根节点，取第一级的省份
      const china = response.districts[0]
      return (china.districts || []).map(item => ({
        name: item.name,
        code: item.adcode,
        level: 'province',
        center: item.center
      }))
    }
    
    throw new Error(`获取省份列表失败: status=${response.status}`)
  } catch (error) {
    console.error('[region] 高德获取省份列表失败', {
      error: error.message,
      url: `${AMAP_BASE_URL}/v3/config/district?key=${AMAP_KEY}&keywords=&subdistrict=0&extensions=base`,
      fullError: error
    })
    throw error
  }
}

/**
 * 使用高德地图获取城市列表
 * @param {string} provinceCode 省份代码
 * @returns {Promise<Array>} 城市列表 [{ name, code, ... }]
 */
async function getCitiesAmap(provinceCode) {
  try {
    const url = `${AMAP_BASE_URL}/v3/config/district?key=${AMAP_KEY}&keywords=${provinceCode}&subdistrict=1&extensions=base`
    
    const response = await get(url, {}, {
      header: {
        'Content-Type': 'application/json'
      }
    })
    
    if (response.status === '1' && response.districts && response.districts.length > 0) {
      const province = response.districts[0]
      return (province.districts || []).map(item => ({
        name: item.name,
        code: item.adcode,
        level: 'city',
        center: item.center
      }))
    }
    
    throw new Error('获取城市列表失败')
  } catch (error) {
    console.error('高德获取城市列表失败', error)
    throw error
  }
}

/**
 * 使用高德地图获取区县列表
 * @param {string} cityCode 城市代码
 * @returns {Promise<Array>} 区县列表 [{ name, code, ... }]
 */
async function getDistrictsAmap(cityCode) {
  try {
    const url = `${AMAP_BASE_URL}/v3/config/district?key=${AMAP_KEY}&keywords=${cityCode}&subdistrict=1&extensions=base`
    
    const response = await get(url, {}, {
      header: {
        'Content-Type': 'application/json'
      }
    })
    
    if (response.status === '1' && response.districts && response.districts.length > 0) {
      const city = response.districts[0]
      return (city.districts || []).map(item => ({
        name: item.name,
        code: item.adcode,
        level: 'district',
        center: item.center
      }))
    }
    
    throw new Error('获取区县列表失败')
  } catch (error) {
    console.error('高德获取区县列表失败', error)
    throw error
  }
}

/**
 * 使用腾讯位置服务获取省份列表（如果支持）
 * 注意：腾讯位置服务可能没有直接的行政区查询接口，这里提供备用方案
 */
async function getProvincesTencent() {
  // 腾讯位置服务可能没有直接的行政区查询接口
  // 这里可以返回一个静态的省份列表，或者通过其他方式获取
  // 暂时使用高德作为备用
  return await getProvincesAmap()
}

/**
 * 获取省份列表（带缓存）
 * @returns {Promise<Array>} 省份列表
 */
export async function getProvinces() {
  const cacheKey = `${CACHE_KEY_PREFIX}provinces`
  
  try {
    // 先尝试从缓存读取
    const cached = await getWithTTL(cacheKey)
    if (cached) {
      return cached
    }
    
    // 从 API 获取
    let provinces = []
    if (MAP_PROVIDER === 'amap') {
      provinces = await getProvincesAmap()
    } else if (MAP_PROVIDER === 'tencent') {
      provinces = await getProvincesTencent()
    } else {
      // 如果没有配置服务商，返回一个默认的省份列表（用于开发测试）
      provinces = [
        { name: '四川', code: '510000', level: 'province' },
        { name: '北京', code: '110000', level: 'province' },
        { name: '天津', code: '120000', level: 'province' },
        { name: '上海', code: '310000', level: 'province' },
        { name: '江苏', code: '320000', level: 'province' },
        { name: '浙江', code: '330000', level: 'province' },
        { name: '广东', code: '440000', level: 'province' }
      ]
    }
    
    // 写入缓存
    await setWithTTL(cacheKey, provinces, CACHE_TTL)
    
    return provinces
  } catch (error) {
    console.error('获取省份列表失败', error)
    // 返回默认列表作为降级方案
    return [
      { name: '四川', code: '510000', level: 'province' },
      { name: '北京', code: '110000', level: 'province' },
      { name: '天津', code: '120000', level: 'province' },
      { name: '上海', code: '310000', level: 'province' },
      { name: '江苏', code: '320000', level: 'province' },
      { name: '浙江', code: '330000', level: 'province' },
      { name: '广东', code: '440000', level: 'province' }
    ]
  }
}

/**
 * 获取城市列表（带缓存）
 * @param {string} provinceCode 省份代码
 * @returns {Promise<Array>} 城市列表
 */
export async function getCities(provinceCode) {
  if (!provinceCode) {
    return []
  }
  
  const cacheKey = `${CACHE_KEY_PREFIX}cities_${provinceCode}`
  
  try {
    // 先尝试从缓存读取
    const cached = await getWithTTL(cacheKey)
    if (cached) {
      return cached
    }
    
    // 从 API 获取
    let cities = []
    if (MAP_PROVIDER === 'amap') {
      cities = await getCitiesAmap(provinceCode)
    } else {
      // 如果没有配置服务商或使用腾讯，返回一个默认的城市列表（用于开发测试）
      // 这里可以根据 provinceCode 返回对应的城市
      if (provinceCode === '510000') {
        // 四川省
        cities = [
          { name: '成都', code: '510100', level: 'city' },
          { name: '自贡', code: '510300', level: 'city' },
          { name: '攀枝花', code: '510400', level: 'city' },
          { name: '泸州', code: '510500', level: 'city' },
          { name: '德阳', code: '510600', level: 'city' },
          { name: '绵阳', code: '510700', level: 'city' },
          { name: '广元', code: '510800', level: 'city' },
          { name: '遂宁', code: '510900', level: 'city' },
          { name: '内江', code: '511000', level: 'city' },
          { name: '乐山', code: '511100', level: 'city' },
          { name: '南充', code: '511300', level: 'city' },
          { name: '眉山', code: '511400', level: 'city' },
          { name: '宜宾', code: '511500', level: 'city' },
          { name: '广安', code: '511600', level: 'city' },
          { name: '达州', code: '511700', level: 'city' },
          { name: '雅安', code: '511800', level: 'city' },
          { name: '巴中', code: '511900', level: 'city' },
          { name: '资阳', code: '512000', level: 'city' }
        ]
      } else {
        cities = [
          { name: '示例城市1', code: `${provinceCode.slice(0, 2)}0100`, level: 'city' },
          { name: '示例城市2', code: `${provinceCode.slice(0, 2)}0200`, level: 'city' }
        ]
      }
    }
    
    // 写入缓存
    await setWithTTL(cacheKey, cities, CACHE_TTL)
    
    return cities
  } catch (error) {
    console.error('获取城市列表失败', error)
    return []
  }
}

/**
 * 获取区县列表（带缓存）
 * @param {string} cityCode 城市代码
 * @returns {Promise<Array>} 区县列表
 */
export async function getDistricts(cityCode) {
  if (!cityCode) {
    return []
  }
  
  const cacheKey = `${CACHE_KEY_PREFIX}districts_${cityCode}`
  
  try {
    // 先尝试从缓存读取
    const cached = await getWithTTL(cacheKey)
    if (cached) {
      return cached
    }
    
    // 从 API 获取
    let districts = []
    if (MAP_PROVIDER === 'amap') {
      districts = await getDistrictsAmap(cityCode)
    } else {
      // 如果没有配置服务商或使用腾讯，返回一个默认的区县列表（用于开发测试）
      // 这里可以根据 cityCode 返回对应的区县
      if (cityCode === '511500') {
        // 宜宾市
        districts = [
          { name: '翠屏区', code: '511502', level: 'district' },
          { name: '南溪区', code: '511503', level: 'district' },
          { name: '叙州区', code: '511504', level: 'district' },
          { name: '江安县', code: '511523', level: 'district' },
          { name: '长宁县', code: '511524', level: 'district' },
          { name: '高县', code: '511525', level: 'district' },
          { name: '珙县', code: '511526', level: 'district' },
          { name: '筠连县', code: '511527', level: 'district' },
          { name: '兴文县', code: '511528', level: 'district' },
          { name: '屏山县', code: '511529', level: 'district' }
        ]
      } else if (cityCode === '510100') {
        // 成都市
        districts = [
          { name: '锦江区', code: '510104', level: 'district' },
          { name: '青羊区', code: '510105', level: 'district' },
          { name: '金牛区', code: '510106', level: 'district' },
          { name: '武侯区', code: '510107', level: 'district' },
          { name: '成华区', code: '510108', level: 'district' },
          { name: '龙泉驿区', code: '510112', level: 'district' },
          { name: '青白江区', code: '510113', level: 'district' },
          { name: '新都区', code: '510114', level: 'district' },
          { name: '温江区', code: '510115', level: 'district' },
          { name: '双流区', code: '510116', level: 'district' },
          { name: '郫都区', code: '510117', level: 'district' },
          { name: '都江堰市', code: '510181', level: 'district' },
          { name: '彭州市', code: '510182', level: 'district' },
          { name: '邛崃市', code: '510183', level: 'district' },
          { name: '崇州市', code: '510184', level: 'district' },
          { name: '简阳市', code: '510185', level: 'district' },
          { name: '金堂县', code: '510121', level: 'district' },
          { name: '大邑县', code: '510129', level: 'district' },
          { name: '蒲江县', code: '510131', level: 'district' },
          { name: '新津县', code: '510132', level: 'district' }
        ]
      } else {
        districts = [
          { name: '示例区县1', code: `${cityCode.slice(0, 4)}01`, level: 'district' },
          { name: '示例区县2', code: `${cityCode.slice(0, 4)}02`, level: 'district' }
        ]
      }
    }
    
    // 写入缓存
    await setWithTTL(cacheKey, districts, CACHE_TTL)
    
    return districts
  } catch (error) {
    console.error('获取区县列表失败', error)
    return []
  }
}
