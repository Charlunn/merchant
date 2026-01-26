<template>
  <view class="address-page">
    <view class="address-list">
      <view
        v-for="item in addressList"
        :key="item.id"
        class="address-item"
        @click="handleSelectAddress(item)"
      >
        <view class="address-header">
          <view class="address-info">
            <text class="address-name">{{ item.name }}</text>
            <text class="address-phone">{{ item.phone }}</text>
          </view>
          <view v-if="item.isDefault" class="address-default-tag">默认</view>
        </view>
        <view class="address-content">
          <text class="address-text">{{ getAddressText(item) }}</text>
        </view>
        <view class="address-footer" @click.stop>
          <view
            class="address-default-option"
            @click="handleSetDefault(item.id)"
          >
            <view
              class="address-checkbox"
              :class="{ 'address-checkbox-checked': item.isDefault }"
            >
              <text v-if="item.isDefault" class="address-checkmark">✓</text>
            </view>
            <text class="address-default-text">默认地址</text>
          </view>
          <view class="address-actions">
            <view class="address-action-btn" @click="handleEdit(item)">
              <image src="/static/icons/edit.png" class="address-action-icon" mode="aspectFit" />
              <text class="address-action-text">编辑</text>
            </view>
            <view class="address-action-btn" @click="handleDelete(item.id)">
              <image src="/static/icons/delete.png" class="address-action-icon" mode="aspectFit" />
              <text class="address-action-text">删除</text>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="address-add-btn-wrapper">
      <view class="address-add-btn" @click="handleAdd">
        <text class="address-add-text">添加新地址</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import { navigateBack, navigateTo } from "@/utils/router";
import { useAddressStore } from "@/store/address";

const addressStore = useAddressStore();
const fromPage = ref(""); // 来源页面，如果是商品详情页则支持选择返回

// 使用 store 的排序列表
const addressList = computed(() => {
  return addressStore.sortedAddresses;
});

// 获取地址文本（兼容新旧数据结构）
const getAddressText = (item) => {
  // 新格式：有 province/city/district/detail
  if (item.province || item.city || item.district || item.detail) {
    const region = [item.province, item.city, item.district].filter(Boolean).join("");
    return region ? `${region}${item.detail || ""}` : (item.detail || "");
  }
  // 旧格式：只有 address 字段
  return item.address || "";
};

// 从地址中提取区域信息（兼容新旧格式）
function extractRegionInfo(item) {
  // 新格式：有 province/city/district
  if (item.province || item.city || item.district) {
    const fullRegion = [item.province, item.city, item.district].filter(Boolean).join("");
    return {
      city: item.city || "",
      district: item.district || "",
      fullRegion: fullRegion,
    };
  }
  
  // 旧格式：从 address 字符串中提取
  const address = item.address || "";
  const match = address.match(/(.+?市)(.+?区|.+?县)/);
  if (match) {
    return {
      city: match[1],
      district: match[2],
      fullRegion: match[1] + match[2],
    };
  }
  
  return null;
}

onLoad((options) => {
  if (options.from === "product-detail") {
    fromPage.value = "product-detail";
  } else if (options.from === "order-pending-pay") {
    fromPage.value = "order-pending-pay";
  }
});

onShow(async () => {
  // 每次显示页面时重新加载地址列表
  await addressStore.loadAddresses();
});

const handleSetDefault = async (id) => {
  try {
    await addressStore.setDefault(id);
    uni.showToast({
      title: "设置成功",
      icon: "success",
    });
  } catch (error) {
    console.error("设置默认地址失败", error);
    uni.showToast({
      title: "设置失败",
      icon: "none",
    });
  }
};

const handleSelectAddress = (item) => {
  // 如果是从商品详情页或待付款页跳转来的，选择地址后返回并传递地址信息
  if (fromPage.value === "product-detail" || fromPage.value === "order-pending-pay") {
    const regionInfo = extractRegionInfo(item);
    const addressText = getAddressText(item);
    
    // 构建地址选择事件的数据
    const addressPayload = {
      id: item.id,
      name: item.name,
      phone: item.phone,
      addressText: addressText,
      address: addressText, // 兼容旧格式
      region: item.region || "",
      detail: item.detail || "",
    };
    
    // 如果提取到区域信息，添加到 payload
    if (regionInfo) {
      addressPayload.city = regionInfo.city;
      addressPayload.district = regionInfo.district;
      addressPayload.fullRegion = regionInfo.fullRegion;
    }
    
    // 如果有新格式的地址字段，也添加进去
    if (item.province) addressPayload.province = item.province;
    if (item.city) addressPayload.city = item.city;
    if (item.district) addressPayload.district = item.district;
    if (item.detail) addressPayload.detail = item.detail;
    
    // 使用 uni.$emit 发送事件给来源页面
    uni.$emit("addressSelected", addressPayload);
    navigateBack();
  }
};

const handleEdit = (item) => {
  // 跳转到编辑页面，传递地址ID
  navigateTo("/pages-sub/address/edit", { id: item.id });
};

const handleDelete = (id) => {
  uni.showModal({
    title: "提示",
    content: "确定要删除这个地址吗？",
    success: async (res) => {
      if (res.confirm) {
        try {
          await addressStore.removeAddress(id);
          uni.showToast({
            title: "删除成功",
            icon: "success",
          });
        } catch (error) {
          console.error("删除地址失败", error);
          uni.showToast({
            title: "删除失败",
            icon: "none",
          });
        }
      }
    },
  });
};

const handleAdd = () => {
  // 跳转到编辑页面，不传递ID表示新增
  navigateTo("/pages-sub/address/edit");
};

onMounted(() => {
  uni.setNavigationBarTitle({ title: "收货地址" });
});
</script>

<style lang="scss" scoped>
.address-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 20px;
}

.address-list {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.address-item {
  background-color: #ffffff;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  overflow: hidden;
}

.address-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.address-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.address-name {
  font-size: 16px;
  color: #323233;
  font-weight: 500;
}

.address-phone {
  font-size: 16px;
  color: #323233;
}

.address-default-tag {
  position: absolute;
  top: 0;
  right: 0;
  background-color: #ff6b35;
  color: #ffffff;
  font-size: 14px;
  padding: 8px 18px;
  border-radius: 0 8px 0 8px;
  z-index: 1;
}

.address-content {
  margin-top: 4px;
}

.address-text {
  font-size: 14px;
  color: #323233;
  line-height: 1.5;
}

.address-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.address-default-option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.address-checkbox {
  width: 20px;
  height: 20px;
  border: 2px solid #c8c9cc;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.address-checkbox-checked {
  background-color: #ff6b35;
  border-color: #ff6b35;
}

.address-checkmark {
  color: #ffffff;
  font-size: 12px;
  font-weight: bold;
}

.address-default-text {
  font-size: 14px;
  color: #323233;
}

.address-actions {
  display: flex;
  gap: 16px;
}

.address-action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
}

.address-action-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.address-action-text {
  font-size: 14px;
  color: #969799;
}

.address-add-btn-wrapper {
  padding: 0 16px;
  margin-top: 16px;
}

.address-add-btn {
  background-color: #ff6b35;
  color: #ffffff;
  padding: 14px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.address-add-text {
  font-size: 16px;
  color: #ffffff;
  font-weight: 500;
}
</style>
