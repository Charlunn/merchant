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
        <textarea
          v-model="formData.detail"
          class="form-textarea"
          placeholder="道路、门牌号、小区、楼栋号、单元室等"
          placeholder-style="color: #c8c9cc;"
        />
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
            color="#ff6b35"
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
      if (res.name || res.address) {
        formData.value.detail = res.name || res.address;
      }
      formData.value.lat = res.latitude;
      formData.value.lng = res.longitude;
      
      // 尝试简单的地址解析（仅供参考，不一定准确）
      // 注意：微信小程序 chooseLocation 返回的 address 可能是 "广东省深圳市南山区..."
      // 如果需要精确的省市区，最好接入腾讯地图 SDK 的逆地址解析
      // 这里暂时只填充 detail 和经纬度，省市区由用户确认
    },
    fail: (err) => {
      console.error('chooseLocation fail', err);
      // 如果是权限问题，可以提示用户打开权限
      if (err.errMsg && err.errMsg.includes('auth')) {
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

.form-textarea {
  flex: 1;
  min-height: 80px;
  font-size: var(--fs-md, 16px);
  color: var(--c-text-primary, #323233);
  text-align: right;
  line-height: 1.5;
  margin-right: 8px;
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
  color: #ff6b35;
}

.address-submit-btn {
  margin: 16px;
  background-color: #ff6b35;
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
