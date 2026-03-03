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
            <text class="address-name">{{ item.receiverName }}</text>
            <text class="address-phone">{{ item.receiverMobile }}</text>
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
            <image
              v-if="item.id === addressStore.defaultAddressId"
              src="/static/icons/check.png"
              class="address-checkbox"
              mode="aspectFit"
            />
            <view
              v-else
              class="address-checkbox"
            ></view>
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
  } else if (options.from === "order-confirm") {
    fromPage.value = "order-confirm";
  }
});

onShow(async () => {
  // 每次显示页面时重新加载地址列表
  console.log('[AddressList] onShow')
  await addressStore.loadAddresses();
  
  // Phase 3 修复：确保 selectedAddress 与默认地址同步（如果 selectedAddress 不存在或与默认不一致）
  const defaultAddr = addressStore.defaultAddress
  if (defaultAddr && (!addressStore.selectedAddress || addressStore.selectedAddress.id !== defaultAddr.id)) {
    // 如果默认地址存在，但 selectedAddress 不存在或不匹配，则同步
    await addressStore.setSelectedAddress(defaultAddr)
  }
  
  // [address-default] Phase 1 日志：页面显示时状态
  const list = addressStore.sortedAddresses
  const defaultAddressId = addressStore.defaultAddressId
  const defaultFromList = list.find(x => x.isDefault)
  const defaultCount = list.filter(x => x.isDefault).length
  console.log('[address-default] onShow', {
    defaultAddressId,
    selectedAddressId: addressStore.selectedAddress?.id || null,
    len: list.length,
    defaultFromList: defaultFromList?.id || null,
    defaultCount,
    allIds: list.map(x => ({ id: x.id, isDefault: x.isDefault }))
  })
});

// Phase 3 修复：防连点
const isSavingDefault = ref(false)

const handleSetDefault = async (id) => {
  // Phase 3 修复：防连点
  if (isSavingDefault.value) {
    console.log('[address-default] handleSetDefault 保存中，忽略重复点击')
    return
  }
  
  // [address-default] Phase 1 日志：点击前状态
  const listBefore = addressStore.sortedAddresses
  const defaultIdBefore = addressStore.defaultAddressId
  const clickItem = listBefore.find(x => x.id === id)
  const defaultCountBefore = listBefore.filter(x => x.isDefault).length
  console.log('[address-default] handleSetDefault 点击前', {
    clickId: id,
    clickItemIsDefault: clickItem?.isDefault || false,
    defaultIdBefore,
    defaultCountBefore,
    allDefaults: listBefore.filter(x => x.isDefault).map(x => x.id)
  })
  
  isSavingDefault.value = true
  
  try {
    // Phase 3 修复：必须 await，确保保存完成
    await addressStore.setDefault(id);
    
    // [address-default] Phase 1 日志：设置完成后状态
    const listAfter = addressStore.sortedAddresses
    const defaultIdAfter = addressStore.defaultAddressId
    const defaultCountAfter = listAfter.filter(x => x.isDefault).length
    const defaultFromListAfter = listAfter.find(x => x.isDefault)
    console.log('[address-default] handleSetDefault 设置后', {
      defaultIdAfter,
      defaultCountAfter,
      defaultFromListAfter: defaultFromListAfter?.id || null,
      allDefaults: listAfter.filter(x => x.isDefault).map(x => x.id),
      allIds: listAfter.map(x => ({ id: x.id, isDefault: x.isDefault }))
    })
    
    uni.showToast({
      title: "设置成功",
      icon: "success",
    });
  } catch (error) {
    console.error('[address-default] handleSetDefault 失败', error);
    uni.showToast({
      title: "设置失败",
      icon: "none",
    });
  } finally {
    isSavingDefault.value = false
  }
};

const handleSelectAddress = (item) => {
  // 如果是从商品详情页、待付款页或确定订单页跳转来的，选择地址后返回并传递地址信息
  if (fromPage.value === "product-detail" || fromPage.value === "order-pending-pay" || fromPage.value === "order-confirm") {
    const regionInfo = extractRegionInfo(item);
    const addressText = getAddressText(item);
    
    // 构建地址选择事件的数据
    const addressPayload = {
      id: item.id,
      receiverName: item.receiverName,
      receiverMobile: item.receiverMobile,
      name: item.receiverName, // 兼容旧格式
      phone: item.receiverMobile, // 兼容旧格式
      addressText: addressText,
      address: addressText, // 兼容旧格式
      region: item.region || "",
      detail: item.detail || "",
      lng: item.lng,
      lat: item.lat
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
  navigateTo("/pages-sub/trade/address/edit", { id: item.id });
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
  navigateTo("/pages-sub/trade/address/edit");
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
  flex-shrink: 0;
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
