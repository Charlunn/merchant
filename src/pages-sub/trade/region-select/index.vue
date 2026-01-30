<template>
  <view class="region-select-page">
    <OverlayNavBar :title="pageTitle" :withSpacer="true" />
    
    <view class="region-select-content">
      <view class="region-grid">
        <view
          v-for="item in regionList"
          :key="item.code"
          class="region-item"
          @click="handleSelectRegion(item)"
        >
          <text class="region-item-text">{{ item.name }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { useAddressStore } from '@/store/address'
import { navigateTo, navigateBack } from '@/utils/router'
import { getProvinces, getCities, getDistricts } from '@/services/region'

const addressStore = useAddressStore()

// 页面标题
const pageTitle = ref('选择地区')

// 当前级别：province | city | district
const currentLevel = ref('province')

// 上级代码
const parentCode = ref('')

// 已选择的路径（用于构建最终结果）
const selectedPath = ref({
  provinceName: '',
  provinceCode: '',
  cityName: '',
  cityCode: '',
  districtName: '',
  districtCode: ''
})

// 区域列表
const regionList = ref([])

// 加载区域列表
async function loadRegionList() {
  try {
    if (currentLevel.value === 'province') {
      const provinces = await getProvinces()
      regionList.value = provinces
    } else if (currentLevel.value === 'city') {
      const cities = await getCities(parentCode.value)
      regionList.value = cities
    } else if (currentLevel.value === 'district') {
      const districts = await getDistricts(parentCode.value)
      regionList.value = districts
    }
  } catch (error) {
    console.error('加载区域列表失败', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

// 处理选择区域
function handleSelectRegion(item) {
  if (currentLevel.value === 'province') {
    // 选择省份 -> 进入城市选择
    selectedPath.value.provinceName = item.name
    selectedPath.value.provinceCode = item.code
    navigateTo('/pages-sub/trade/region-select/index', {
      level: 'city',
      parentCode: item.code,
      title: item.name,
      provinceName: item.name,
      provinceCode: item.code
    })
  } else if (currentLevel.value === 'city') {
    // 选择城市 -> 进入区县选择
    selectedPath.value.cityName = item.name
    selectedPath.value.cityCode = item.code
    navigateTo('/pages-sub/trade/region-select/index', {
      level: 'district',
      parentCode: item.code,
      title: item.name,
      provinceName: selectedPath.value.provinceName,
      provinceCode: selectedPath.value.provinceCode,
      cityName: item.name,
      cityCode: item.code
    })
  } else if (currentLevel.value === 'district') {
    // 选择区县 -> 完成选择，返回地址选择页
    selectedPath.value.districtName = item.name
    selectedPath.value.districtCode = item.code
    
    // 保存到 store
    addressStore.setSelectedRegion({
      provinceName: selectedPath.value.provinceName,
      provinceCode: selectedPath.value.provinceCode,
      cityName: selectedPath.value.cityName,
      cityCode: selectedPath.value.cityCode,
      districtName: selectedPath.value.districtName,
      districtCode: selectedPath.value.districtCode,
      source: 'manual-region'
    })
    
    // 返回到地址选择页（需要返回到上一级的上一级）
    // 因为当前路径是：地址选择页 -> 省份页 -> 城市页 -> 区县页
    // 所以需要返回 2 次才能回到地址选择页
    navigateBack(2)
  }
}

onLoad((options) => {
  // 获取路由参数
  currentLevel.value = options.level || 'province'
  parentCode.value = options.parentCode || ''
  pageTitle.value = options.title || '选择地区'
  
  // 如果有上级选择信息，恢复路径
  if (options.provinceName) {
    selectedPath.value.provinceName = options.provinceName
    selectedPath.value.provinceCode = options.provinceCode || ''
  }
  if (options.cityName) {
    selectedPath.value.cityName = options.cityName
    selectedPath.value.cityCode = options.cityCode || ''
  }
  
  // 加载区域列表
  loadRegionList()
})
</script>

<style lang="scss" scoped>
.region-select-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.region-select-content {
  padding: 16px;
}

.region-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.region-item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  min-height: 48px;
}

.region-item-text {
  font-size: 14px;
  color: #323233;
  text-align: center;
}
</style>
