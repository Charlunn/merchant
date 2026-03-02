<template>
  <view class="coupon-page">
    <!-- 透明叠加导航栏 -->
    <OverlayNavBar title="优惠券" :withSpacer="true" />
    
    <!-- 标签导航 -->
    <view class="coupon-tabs-container">
        <view class="coupon-tabs">
          <view
            v-for="(tab, index) in tabs"
            :key="tab.key || index"
            class="coupon-tab"
            :class="{ 'coupon-tab-active': activeTab === tab.key }"
            @click="handleTabClick(tab)"
          >
            <text class="coupon-tab-text">{{ tab.label }}</text>
            <view class="coupon-tab-line" v-if="activeTab === tab.key"></view>
          </view>
        </view>
    </view>
    
    <!-- 占位，防止内容被fixed元素遮挡（tabs高度44px） -->
    <view class="coupon-tabs-spacer"></view>

    <!-- 优惠券列表 -->
    <view class="coupon-list">
      <view class="coupon-item" v-for="(item, index) in filteredCoupons" :key="item.id">
        <view class="coupon-content-wrapper">
            <!-- 上半部分：主要信息 -->
            <view class="coupon-main">
              <image class="coupon-bg" src="/static/mine/coupon/couponbackground.png" mode="scaleToFill"></image>
              <!-- 左侧：金额/折扣 -->
              <view class="coupon-left">
                <view class="coupon-value-wrapper">
                    <text class="coupon-currency" v-if="item.type === 'amount'">¥</text>
                    <text class="coupon-value">{{ item.value }}</text>
                    <text class="coupon-unit" v-if="item.type === 'discount'">折</text>
                </view>
                <text class="coupon-condition">{{ item.condition }}</text>
              </view>

              <!-- 右侧：详情 -->
              <view class="coupon-right">
                <view class="coupon-info">
                    <text class="coupon-title">{{ item.title }}</text>
                    <text class="coupon-validity">{{ item.validity }}</text>
                </view>
                <button class="use-btn" @click="handleUseCoupon(item)">去使用</button>
              </view>

              <!-- 右上角角标 -->
              <view class="coupon-ribbon-wrapper">
                  <view class="coupon-ribbon" :class="getTagClass(item.category)">
                      <text class="coupon-ribbon-text">{{ item.categoryText }}</text>
                  </view>
              </view>
            </view>
            
            <!-- 下半部分：说明 -->
            <view class="coupon-footer">
                <view class="coupon-footer-header" @click="toggleExpand(index)">
                    <text class="coupon-limit-text">● 指定商品可用</text>
                    <view class="coupon-expand-btn">
                        <text>其他说明</text>
                        <view class="expand-icon" :class="{ 'expanded': item.expanded }"></view>
                    </view>
                </view>
                
                <view class="coupon-rules" v-if="item.expanded">
                    <view class="rule-item" v-for="(rule, rIndex) in item.rules" :key="rIndex">
                        <text>● {{ rule }}</text>
                    </view>
                </view>
            </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'
import { getUserAvailableCoupons } from '@/services/coupon'

const activeTab = ref('all')

const tabs = ref([
  { key: 'all', label: '全部' },
  { key: 'rental', label: '租赁券' },
  { key: 'purchase', label: '购买券' },
  { key: 'renewal', label: '续租券' }
])

const allCoupons = ref([])
const loading = ref(false)

const filteredCoupons = computed(() => {
    return allCoupons.value
})

const fetchCoupons = async () => {
    if (loading.value) return
    loading.value = true
    try {
        const params = {
            pageNum: 1,
            pageSize: 100
        }
        
        // 映射 couponType: 1租赁卷，2购买卷，3续租卷
        if (activeTab.value !== 'all') {
            const typeMap = {
                'rental': 1,
                'purchase': 2,
                'renewal': 3
            }
            params.couponType = typeMap[activeTab.value]
        }
        
        const res = await getUserAvailableCoupons(params)
        
        if (res && res.rows) {
            allCoupons.value = res.rows.map(item => {
                // 构造规则说明
                const rules = []
                if (item.minPrice > 0) {
                    rules.push(`满${item.minPrice}元可用`)
                } else {
                    rules.push('无门槛使用')
                }
                
                if (item.useType === 1) {
                    rules.push('全场通用')
                } else if (item.useType === 2) {
                    rules.push('指定商品可用')
                }
                
                if (item.days > 0) {
                    rules.push(`领取后${item.days}天内有效`)
                } else if (item.useStartTime && item.useEndTime) {
                    rules.push(`有效期：${formatDate(item.useStartTime)} - ${formatDate(item.useEndTime)}`)
                }
                
                return {
                    id: item.id,
                    type: item.discount ? 'discount' : 'amount',
                    value: item.discount || item.money,
                    condition: item.minPrice > 0 ? `满${item.minPrice}元可用` : '无门槛',
                    title: item.name,
                    validity: getValidityText(item),
                    category: getCategoryKey(item.couponType),
                    categoryText: item.couponTypeText,
                    expanded: false,
                    rules: rules,
                    // 保留原始数据以备后用
                    _raw: item
                }
            })
        } else {
            allCoupons.value = []
        }
    } catch (error) {
        console.error('获取优惠券失败', error)
        uni.showToast({
            title: '获取优惠券失败',
            icon: 'none'
        })
    } finally {
        loading.value = false
    }
}

const formatDate = (dateStr) => {
    if (!dateStr) return ''
    return dateStr.replace('T', ' ').substring(0, 16)
}

const getValidityText = (item) => {
    if (item.days > 0) {
        return `领取后${item.days}天内有效`
    }
    if (item.useEndTime) {
        return `有效期至 ${formatDate(item.useEndTime)}`
    }
    return '长期有效'
}

const getCategoryKey = (type) => {
    const map = {
        1: 'rental',
        2: 'purchase',
        3: 'renewal'
    }
    return map[type] || 'other'
}

onMounted(() => {
  // 导航栏已由 OverlayNavBar 组件处理
  fetchCoupons()
})

const handleTabClick = (tab) => {
  if (activeTab.value === tab.key) return
  activeTab.value = tab.key
  // 切换 tab 时重新请求数据
  fetchCoupons()
}

const toggleExpand = (index) => {
    const item = filteredCoupons.value[index]
    if (item) {
        item.expanded = !item.expanded
    }
}

const handleUseCoupon = (item) => {
    console.log('使用优惠券：', item)
    uni.switchTab({
        url: '/pages/home/index'
    })
}

const getTagClass = (category) => {
    // 可以根据不同类型返回不同样式，目前看起来都差不多是红色
    return 'tag-red'
}
</script>

<style lang="scss" scoped>
.coupon-page {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding-bottom: 40rpx;
}

// 导航栏已由 OverlayNavBar 组件提供，此处样式已移除

.coupon-tabs-container {
    position: sticky;
    top: 0;
    left: 0;
    width: 100%;
    z-index: 99;
    background-color: #ffffff;
    transform: translateZ(0); /* 防止页面滚动或内容变化时抖动 */
}

.coupon-tabs-spacer {
    height: 44px; /* tabs高度 */
    margin-bottom: -36rpx; /* 减少与内容的间距 */
}

.coupon-tabs {
  display: flex;
  justify-content: space-around;
  height: 44px;
  align-items: center;
}

.coupon-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: relative;
  padding: 0 10rpx;
}

.coupon-tab-text {
  font-size: 14px;
  color: #666666;
}

.coupon-tab-active .coupon-tab-text {
  color: #ff5500; /* 橙色高亮 */
  font-weight: 500;
}

.coupon-tab-line {
    position: absolute;
    bottom: 6px;
    width: 20px;
    height: 3px;
    background-color: #ff5500;
    border-radius: 2px;
}

.coupon-list {
  padding: 12rpx 24rpx 24rpx; /* 减少顶部间距 */
}

.coupon-item {
  position: relative;
  margin-bottom: 40rpx; /* 增加优惠券之间的间距 */
  border-radius: 16rpx;
  overflow: hidden; /* 保证圆角 */
  background-color: transparent; /* 背景色由子元素决定 */
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.05);
  /* 移除容器级硬件加速，防止高度变化时导致页面抖动 */
  /* transform: translateZ(0); */
}

.coupon-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
}

.coupon-content-wrapper {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
}

.coupon-main {
    display: flex;
    justify-content: space-between;
    padding: 30rpx 24rpx;
    position: relative;
    /* 背景图已覆盖，此处透明 */
    background-color: transparent;
    /* 防止内容被裁切 */
    padding-bottom: 10rpx; 
    /* 将硬件加速应用在内容固定的上半部分，保持清晰度 */
    transform: translateZ(0);
}
.coupon-left {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 168rpx;
    flex-shrink: 0;
    border-right: 1px dashed #eee;
    margin-right: 20rpx;
    position: relative;
    z-index: 1;
}

.coupon-value-wrapper {
    display: flex;
    align-items: baseline;
    color: #e60012;
}

.coupon-currency {
    font-size: 32rpx;
    font-weight: bold;
}

.coupon-value {
    font-size: 56rpx;
    font-weight: bold;
    line-height: 1;
}

.coupon-unit {
    font-size: 32rpx;
    font-weight: bold;
}

.coupon-condition {
    font-size: 24rpx;
    color: #e60012;
    margin-top: 10rpx;
    text-align: center;
    width: 150rpx; /* 或 100% */
    max-width: 200rpx; /* 限制最大宽度 */
}

.coupon-right {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-right: 40rpx; /* 稍微减少一点，因为角标是绝对定位的 */
    position: relative;
    z-index: 1;
    margin-left: 20rpx;
    margin-bottom: 15rpx;
}

.coupon-title {
    font-size: 30rpx;
    color: #333;
    font-weight: 500;
    margin-bottom: 1rpx;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    line-height: 1.3;
    overflow: hidden;
}

.coupon-validity {
    font-size: 22rpx;
    color: #999;
    margin-bottom: 20rpx;
}

.use-btn {
    background-color: #e60012;
    color: #fff;
    font-size: 26rpx;
    border-radius: 30rpx;
    padding: 0 40rpx;
    height: 56rpx;
    line-height: 56rpx;
    margin: 10rpx;
    align-self: center; 
    width: 220rpx;
    position: relative;
    top: 10rpx; 
}

/* 右上角角标 - Ribbon 样式 */
.coupon-ribbon-wrapper {
    position: absolute;
    top: 0;
    right: 0;
    width: 120rpx;
    height: 120rpx;
    overflow: hidden;
    pointer-events: none;
    z-index: 2;
}

.coupon-ribbon {
    position: absolute;
    top: 18rpx;
    right: -50rpx;
    width: 180rpx;
    height: 40rpx;
    background-color: #e60012;
    transform: rotate(45deg);
    display: flex;
    align-items: center;
    justify-content: center;
    transform-origin: center;
}

.coupon-ribbon-text {
    color: #fff;
    font-size: 22rpx;
    font-weight: 500;
}

.coupon-footer {
    position: relative;
    background-color: rgba(251, 110, 25, 0.05);
    background-size: 51% 100%;
    background-repeat: no-repeat;
    padding: 10rpx 10rpx 10rpx 10rpx;
    font-size: 22rpx;
    color: #999;
}

.coupon-footer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 10rpx;
}

.coupon-limit-text {
    color: #7B3206; /* 棕色 */
    font-weight: 500;
}

.coupon-expand-btn {
    display: flex;
    align-items: center;
    color: #7B3206;
}

.expand-icon {
    width: 14rpx;
    height: 14rpx;
    border-right: 2rpx solid #7B3206;
    border-bottom: 2rpx solid #7B3206;
    transform: rotate(45deg);
    margin-left: 10rpx;
    margin-bottom: 6rpx;
    transition: transform 0.3s;
    backface-visibility: hidden; /* 防止旋转时模糊 */
    transform-style: preserve-3d;
}

.expand-icon.expanded {
    transform: rotate(225deg);
    margin-bottom: -6rpx;
}

.coupon-rules {
    padding-top: 10rpx;
    border-top: 1px rgba(123, 50, 6, 0.1); /* 浅棕色分割线 */
}

.rule-item {
    margin-bottom: 8rpx;
    line-height: 1.4;
    color: #7B3206;
    opacity: 0.8;
}
</style>
