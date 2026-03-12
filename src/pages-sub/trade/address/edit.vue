<template>
  <view class="address-edit-page">
    <view class="address-form">
      <view class="form-row">
        <view class="form-label">收货人</view>
        <input
          v-model="formData.receiverName"
          class="form-input"
          placeholder="请输入收货人"
          placeholder-style="color: #c8c9cc;"
        />
      </view>
      <view class="form-row">
        <view class="form-label">手机号码</view>
        <input
          v-model="formData.receiverMobile"
          class="form-input"
          type="number"
          placeholder="请填写手机号码"
          placeholder-style="color: #c8c9cc;"
        />
      </view>
      <view class="form-row">
        <view class="form-label">所在地区</view>
        <picker
          ref="regionPicker"
          mode="region"
          :value="regionArray"
          @change="handleRegionChange"
          class="form-picker-wrapper"
        >
          <view class="form-value">
            <text v-if="regionText" class="form-value-text">{{ regionText }}</text>
            <text v-else class="form-value-placeholder">请选择</text>
            <text class="form-arrow">›</text>
          </view>
        </picker>
      </view>
      <view class="form-row form-row-detail">
        <view class="form-label">详细地址</view>
        <view class="detail-input-wrapper">
          <textarea
            v-model="formData.detail"
            class="form-textarea"
            placeholder="道路、门牌号、小区、楼栋号、单元室等"
            placeholder-style="color: #c8c9cc;"
            @input="handleDetailInput"
          />
          <!-- 地址联想下拉框 -->
          <view v-if="showSuggestions && suggestions.length > 0" class="suggestions-dropdown">
            <view 
              v-for="(item, index) in suggestions" 
              :key="index" 
              class="suggestion-item"
              @click="handleSelectSuggestion(item)"
            >
              <view class="suggestion-title">{{ item.title }}</view>
              <view class="suggestion-address">{{ item.address }}</view>
            </view>
          </view>
        </view>
        <view class="location-icon-wrapper" @click="handleChooseLocation">
          <image src="/static/icons/location.png" class="location-icon" mode="aspectFit" />
          <text class="location-text">定位</text>
        </view>
      </view>
      <view class="form-row form-row-switch">
        <view class="form-label">设置为默认地址</view>
        <view class="switch-long-wrapper">
          <switch
            class="switch-long"
            :checked="formData.isDefault"
            @change="handleSwitchChange"
            color="#1F82EC"
          />
        </view>
      </view>
      <view class="address-submit-btn" @click="handleSubmit">
        <text class="address-submit-text">确定</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { navigateBack } from "@/utils/router";
import { useAddressStore } from "@/store/address";
import { searchAddress } from "@/services/map";

const addressStore = useAddressStore();

const formData = ref({
  receiverName: "",
  receiverMobile: "",
  province: "",
  city: "",
  district: "",
  detail: "",
  isDefault: false,
  lng: null,
  lat: null
});

const regionArray = ref([]);
const addressId = ref(null);
const isEdit = ref(false);

// 地址联想相关
const suggestions = ref([]);
const showSuggestions = ref(false);
let searchTimeout = null;

const handleDetailInput = (e) => {
  const keyword = e.detail.value;
  formData.value.detail = keyword;
  
  // 清除之前的定时器
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  
  if (!keyword || keyword.length < 2) {
    suggestions.value = [];
    showSuggestions.value = false;
    return;
  }
  
  // 防抖处理，延迟 500ms 请求
  searchTimeout = setTimeout(async () => {
    try {
      // 组合关键词：省市区 + 详细地址，提高准确度
      const fullKeyword = `${formData.value.province}${formData.value.city}${formData.value.district}${keyword}`;
      console.log('开始搜索地址:', fullKeyword);
      const res = await searchAddress({ keyword: fullKeyword });
      console.log('搜索结果:', res);
      
      if (res && res.data && Array.isArray(res.data)) {
        suggestions.value = res.data.map(item => ({
          title: item.title,
          address: item.address,
          location: item.location
        }));
        showSuggestions.value = suggestions.value.length > 0;
      } else {
        suggestions.value = [];
        showSuggestions.value = false;
      }
    } catch (e) {
      console.warn('搜索地址失败', e);
    }
  }, 300);
};

const handleSelectSuggestion = (item) => {
  // 填充地址
  formData.value.detail = item.title; // 或者使用 item.address，视需求而定
  
  // 解析经纬度
  if (item.location) {
    const [lng, lat] = item.location.split(',');
    if (lng && lat) {
      formData.value.lng = Number(lng);
      formData.value.lat = Number(lat);
    }
  }
  
  // 关闭下拉框
  showSuggestions.value = false;
  suggestions.value = [];
};

const regionText = computed(() => {
  if (formData.value.province || formData.value.city || formData.value.district) {
    return [formData.value.province, formData.value.city, formData.value.district]
      .filter(Boolean)
      .join("");
  }
  return "";
});

onLoad((options) => {
  if (options.id) {
    addressId.value = Number(options.id);
    isEdit.value = true;
    uni.setNavigationBarTitle({ title: "编辑地址" });
  } else {
    uni.setNavigationBarTitle({ title: "新建收货地址" });
  }
});

onMounted(async () => {
  // 加载地址列表
  await addressStore.loadAddresses();
  
  // 如果是编辑模式，加载地址数据
  if (isEdit.value && addressId.value) {
    const address = addressStore.getById(addressId.value);
    if (address) {
      formData.value = {
        receiverName: address.receiverName || address.name || "",
        receiverMobile: address.receiverMobile || address.phone || "",
        province: address.province || "",
        city: address.city || "",
        district: address.district || "",
        detail: address.detail || "",
        isDefault: !!address.isDefault,
        lng: address.lng || null,
        lat: address.lat || null
      };
      
      // 设置地区选择器的值
      if (address.province || address.city || address.district) {
        regionArray.value = [
          address.province || "",
          address.city || "",
          address.district || "",
        ];
      }
    }
  }
});


const handleRegionChange = (e) => {
  const [province, city, district] = e.detail.value;
  formData.value.province = province || "";
  formData.value.city = city || "";
  formData.value.district = district || "";
  regionArray.value = [province, city, district];
  
  // 切换区域时清除之前的建议
  suggestions.value = [];
  showSuggestions.value = false;
};

const handleSwitchChange = (e) => {
  formData.value.isDefault = e.detail.value;
};

// 选择位置
const handleChooseLocation = () => {
  uni.chooseLocation({
    success: (res) => {
      console.log('chooseLocation success', res);
      // res: name, address, latitude, longitude
      
      // 更新经纬度
      formData.value.lat = res.latitude;
      formData.value.lng = res.longitude;
      
      // 填充详细地址（优先使用名称，如“腾讯大厦”，如果没有则使用地址）
      if (res.name) {
        formData.value.detail = res.name;
      } else if (res.address) {
        formData.value.detail = res.address;
      }
      
      // 尝试从地址字符串中解析省市区（简单解析，仅供参考）
      // 微信返回的 address 格式通常为：广东省深圳市南山区...
      const address = res.address || '';
      // 简单的正则匹配省市区
      // 注意：这只是一个简单的尝试，无法覆盖所有情况，最好还是让用户确认或使用专门的逆地址解析接口
      const regex = /^(.*?(?:省|自治区|市))(.*?(?:市|区|县|自治州|盟))(.*?(?:区|县|旗|市|镇|乡|街道))?/;
      const match = address.match(regex);
      
      if (match) {
        // 如果匹配成功，尝试自动填充
        const province = match[1];
        const city = match[2];
        const district = match[3] || '';
        
        formData.value.province = province;
        formData.value.city = city;
        formData.value.district = district;
        
        // 更新显示
        regionArray.value = [province, city, district];
      }
    },
    fail: (err) => {
      console.error('chooseLocation fail', err);
      // 如果是权限问题，可以提示用户打开权限
      if (err.errMsg && (err.errMsg.includes('auth') || err.errMsg.includes('deny'))) {
        uni.showModal({
          title: '提示',
          content: '需要获取您的位置信息，请在设置中打开',
          success: (res) => {
            if (res.confirm) {
              uni.openSetting();
            }
          }
        });
      }
    }
  });
};

// 手机号校验
const validatePhone = (phone) => {
  const phoneReg = /^1[3-9]\d{9}$/;
  return phoneReg.test(phone);
};

// 表单校验
const validateForm = () => {
  if (!formData.value.receiverName || formData.value.receiverName.trim() === "") {
    uni.showToast({
      title: "请输入收货人",
      icon: "none",
    });
    return false;
  }
  
  if (!formData.value.receiverMobile || formData.value.receiverMobile.trim() === "") {
    uni.showToast({
      title: "请填写手机号码",
      icon: "none",
    });
    return false;
  }
  
  if (!validatePhone(formData.value.receiverMobile)) {
    uni.showToast({
      title: "手机号码格式不正确",
      icon: "none",
    });
    return false;
  }
  
  if (!formData.value.province || !formData.value.city || !formData.value.district) {
    uni.showToast({
      title: "请选择所在地区",
      icon: "none",
    });
    return false;
  }
  
  if (!formData.value.detail || formData.value.detail.trim() === "") {
    uni.showToast({
      title: "请输入详细地址",
      icon: "none",
    });
    return false;
  }
  
  return true;
};

const handleSubmit = async () => {
  if (!validateForm()) {
    return;
  }
  
  try {
    const payload = {
      ...formData.value,
      receiverName: formData.value.receiverName.trim(),
      receiverMobile: formData.value.receiverMobile.trim(),
      detail: formData.value.detail.trim()
    }

    // 如果没有经纬度（用户手动输入且未从下拉选择的情况），尝试通过后端接口获取
    if (!payload.lng || !payload.lat) {
      try {
        const keyword = `${payload.province}${payload.city}${payload.district}${payload.detail}`;
        // ... (此处不需要修改，保持原有逻辑作为兜底)
        uni.showLoading({ title: '解析地址中...' });
        const res = await searchAddress({ keyword });
        uni.hideLoading();
        
        if (res && res.data && res.data.length > 0) {
          // 取第一个匹配结果
          const location = res.data[0].location; // "106.472604,29.563815"
          if (location) {
            const [lng, lat] = location.split(',');
            if (lng && lat) {
              payload.lng = Number(lng);
              payload.lat = Number(lat);
              console.log('自动获取经纬度成功', payload.lng, payload.lat);
            }
          }
        }
      } catch (e) {
        console.warn('获取经纬度失败，将继续提交', e);
        uni.hideLoading();
      }
    }

    if (isEdit.value && addressId.value) {
      // 编辑模式
      await addressStore.updateAddress(addressId.value, payload);
      uni.showToast({
        title: "保存成功",
        icon: "success",
      });
    } else {
      // 新增模式
      await addressStore.addAddress(payload);
      uni.showToast({
        title: "添加成功",
        icon: "success",
      });
    }
    
    // 延迟返回，让用户看到成功提示
    setTimeout(() => {
      navigateBack();
    }, 500);
  } catch (error) {
    console.error("保存地址失败", error);
    uni.showToast({
      title: "保存失败",
      icon: "none",
    });
  }
};
</script>

<style lang="scss" scoped>
.address-edit-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 20px;
}

.address-form {
  background-color: #ffffff;
  margin-top: var(--sp-sm, 8px);
}

.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--sp-md, 16px);
  border-bottom: 1px solid #f0f0f0;
  position: relative;
}

.form-row:last-child {
  border-bottom: none;
}

.form-row-detail {
  align-items: flex-start;
}

.form-row-switch {
  padding-top: var(--sp-md, 16px);
  padding-bottom: var(--sp-md, 16px);
}

/* 明确基础尺寸：用于计算与一致性（只影响这页这一处） */
.form-row-switch switch {
  width: 52px;
  height: 32px;
}

/* 预留宽度：避免 transform 后挤压布局 */
.switch-long-wrapper {
  width: 65px; /* 52 * 1.25 = 65 */
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-shrink: 0;
}

/* 只横向拉长：轨道 + ON 覆盖一起变长 */
.switch-long {
  transform: scale(1.25,1.15);
  transform-origin: right center; /* 右对齐不跑偏 */
}

.form-label {
  font-size: var(--fs-md, 16px);
  color: var(--c-text-primary, #323233);
  flex-shrink: 0;
  width: 80px;
}

.form-input {
  flex: 1;
  font-size: var(--fs-md, 16px);
  color: var(--c-text-primary, #323233);
  text-align: right;
}

.form-value {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--sp-xs, 4px);
}

.form-value-text {
  font-size: var(--fs-md, 16px);
  color: var(--c-text-primary, #323233);
}

.form-value-placeholder {
  font-size: var(--fs-md, 16px);
  color: var(--c-text-tertiary, #c8c9cc);
}

.form-arrow {
  font-size: 20px;
  color: var(--c-text-tertiary, #c8c9cc);
  flex-shrink: 0;
}

.form-picker-wrapper {
  flex: 1;
}

.detail-input-wrapper {
  flex: 1;
  margin-right: 8px;
  position: relative;
}

.suggestions-dropdown {
  position: absolute;
  top: 70rpx;
  left: 0;
  right: 0;
  background-color: #fff;
  border: 1px solid #ebedf0;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
}

.suggestion-item {
  padding: 10px;
  border-bottom: 1px solid #f5f5f5;
  font-size: 14px;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    background-color: #f9f9f9;
  }
}

.suggestion-title {
  color: #323233;
  font-weight: 500;
  margin-bottom: 4px;
}

.suggestion-address {
  color: #969799;
  font-size: 12px;
}

.form-textarea {
  width: 100%;
  min-height: 80px;
  font-size: var(--fs-md, 16px);
  color: var(--c-text-primary, #323233);
  text-align: right;
  line-height: 1.5;
}

.location-icon-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-left: 12px;
  border-left: 1px solid #ebedf0;
}

.location-icon {
  width: 24px;
  height: 24px;
  margin-bottom: 4px;
}

.location-text {
  font-size: 12px;
  color: #1F82EC;
}

.address-submit-btn {
  margin: 16px;
  background-color: #1F82EC;
  color: #ffffff;
  padding: 14px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.address-submit-text {
  font-size: var(--fs-md, 16px);
  color: #ffffff;
  font-weight: var(--fw-medium, 500);
}
</style>
