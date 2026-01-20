<template>
  <view
    v-if="show"
    class="product-selector-mask"
    @click="handleMaskClick"
    @touchmove.stop.prevent
  >
    <view class="product-selector" @click.stop @touchmove.stop>
      <!-- 顶部价格信息区域 -->
      <view class="product-selector-top">
        <view class="product-selector-top-content">
          <image
            src="/static/icons/hot.png"
            class="product-selector-product-image"
            mode="aspectFit"
          />
          <view class="product-selector-top-right">
            <view class="product-selector-top-header">
              <text class="product-selector-daily-price"
                >¥{{ dailyPrice }}/天</text
              >
              <view class="product-selector-close" @click="handleClose">×</view>
            </view>
            <view class="product-selector-accessories">
              <text class="product-selector-accessories-text"
                >所含配件: 充电器, 手机壳</text
              >
              <text class="product-selector-accessories-arrow">›</text>
            </view>
          </view>
        </view>
        <view class="product-selector-finance">
          <view
            class="product-selector-finance-item"
            @click="handleFirstPaymentClick"
          >
            <view class="product-selector-finance-content">
              <text class="product-selector-finance-amount"
                >¥{{ firstPayment }}</text
              >
              <view class="product-selector-finance-label-row">
                <text class="product-selector-finance-label">首期租金</text>
                <text class="product-selector-finance-arrow">›</text>
              </view>
            </view>
          </view>
          <view
            class="product-selector-finance-item"
            @click="handleTotalRentClick"
          >
            <view class="product-selector-finance-content">
              <text class="product-selector-finance-amount"
                >¥{{ totalRent }}</text
              >
              <view class="product-selector-finance-label-row">
                <text class="product-selector-finance-label">总租金</text>
                <text class="product-selector-finance-arrow">›</text>
              </view>
            </view>
          </view>
          <view
            class="product-selector-finance-item"
            @click="handleExpirePurchaseClick"
          >
            <view class="product-selector-finance-content">
              <text class="product-selector-finance-amount"
                >¥{{ expirePurchase }}</text
              >
              <view class="product-selector-finance-label-row">
                <text class="product-selector-finance-label">到期购买</text>
                <text class="product-selector-finance-arrow">›</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <scroll-view
        scroll-y
        class="product-selector-content"
        :show-scrollbar="false"
      >
        <!-- 商品型号 -->
        <view class="product-selector-section">
          <text class="product-selector-section-title">商品型号</text>
          <view class="product-selector-buttons">
            <view
              v-for="(option, index) in modelOptions"
              :key="index"
              class="product-selector-btn"
              :class="{
                'product-selector-btn-active': selectedModel === option.value,
              }"
              @click="handleModelChange(option.value)"
            >
              <text class="product-selector-btn-text">{{ option.label }}</text>
            </view>
          </view>
        </view>

        <!-- 租赁方案 -->
        <view class="product-selector-section">
          <text class="product-selector-section-title">租赁方案</text>
          <view class="product-selector-rental-buttons">
            <view
              v-for="(option, index) in rentalOptions"
              :key="index"
              class="product-selector-rental-btn"
              :class="{
                'product-selector-rental-btn-active':
                  selectedRental === option.value,
              }"
              @click="handleRentalSelect(option.value)"
            >
              <text class="product-selector-rental-btn-text">{{
                option.label
              }}</text>
            </view>
          </view>
          <view class="product-selector-rental-note">
            <text class="product-selector-rental-note-label">须知：</text>
            <text class="product-selector-rental-note-text"
              >到期归还; 或到期续租, 到期购买商品获得所有权, 请理性决策</text
            >
          </view>
        </view>

        <!-- 颜色 -->
        <view class="product-selector-section">
          <text class="product-selector-section-title">颜色</text>
          <view class="product-selector-buttons">
            <view
              v-for="(option, index) in colorOptions"
              :key="index"
              class="product-selector-btn"
              :class="{
                'product-selector-btn-active': selectedColor === option.value,
              }"
              @click="handleColorChange(option.value)"
            >
              <text class="product-selector-btn-text">{{ option.label }}</text>
            </view>
          </view>
        </view>

        <!-- 内存 -->
        <view class="product-selector-section">
          <text class="product-selector-section-title">内存</text>
          <view class="product-selector-buttons">
            <view
              v-for="(option, index) in storageOptions"
              :key="index"
              class="product-selector-btn"
              :class="{
                'product-selector-btn-active': selectedStorage === option.value,
              }"
              @click="handleStorageChange(option.value)"
            >
              <text class="product-selector-btn-text">{{ option.label }}</text>
            </view>
          </view>
        </view>

        <!-- 租期 -->
        <view class="product-selector-section">
          <text class="product-selector-section-title">租期</text>
          <view class="product-selector-buttons">
            <view
              v-for="(option, index) in periodOptions"
              :key="index"
              class="product-selector-btn"
              :class="{
                'product-selector-btn-active': selectedPeriod === option.value,
              }"
              @click="handlePeriodChange(option.value)"
            >
              <text class="product-selector-btn-text">{{ option.label }}</text>
            </view>
          </view>
        </view>

        <!-- 预估租期 -->
        <view class="product-selector-section">
          <view class="product-selector-date" @click="handleDateSelect">
            <text class="product-selector-date-label">预估租期</text>
            <text class="product-selector-date-text">{{ rentConfigText }}</text>
            <text class="product-selector-date-select">配置时间</text>
            <text class="product-selector-date-arrow">›</text>
          </view>
        </view>

        <!-- 数量 -->
        <view class="product-selector-section">
          <view class="product-selector-quantity-wrapper">
            <view class="product-selector-quantity-title">
              <text class="product-selector-quantity-label">数量</text>
              <text class="product-selector-quantity-stock"
                >(库存{{ stock }})</text
              >
            </view>
            <view class="product-selector-quantity">
              <view
                class="product-selector-quantity-btn"
                :class="{
                  'product-selector-quantity-btn-disabled': quantity <= 1,
                }"
                @click="handleQuantityDecrease"
              >
                −
              </view>
              <text class="product-selector-quantity-value">{{
                quantity
              }}</text>
              <view
                class="product-selector-quantity-btn"
                :class="{
                  'product-selector-quantity-btn-disabled': quantity >= stock,
                }"
                @click="handleQuantityIncrease"
              >
                +
              </view>
            </view>
          </view>
        </view>
      </scroll-view>

      <view class="product-selector-footer">
        <view class="product-selector-address" @click="handleAddressClick">
          <image
            src="/static/icons/address.png"
            class="product-selector-address-icon"
            mode="aspectFit"
          />
          <text class="product-selector-address-text">{{ addressDisplayText }}</text>
          <text class="product-selector-address-arrow">›</text>
        </view>
        <view class="product-selector-agreement" @click="handleAgreementToggle">
          <view v-if="!agreementChecked" class="product-selector-checkbox">
          </view>
          <image
            v-else
            src="/static/icons/check.png"
            class="product-selector-checkbox product-selector-checkbox-icon"
            mode="aspectFit"
          />
          <text class="product-selector-agreement-text"
            >我已阅读并同意《租赁服务协议及相关协议》</text
          >
        </view>
        <view class="product-selector-footer-btn" @click="handleConfirm"
          >确定</view
        >
      </view>
    </view>

    <!-- 时间配置弹窗 -->
    <view
      v-if="showTimeConfig"
      class="time-config-mask"
      @click="handleTimeConfigMaskClick"
      @touchmove.stop.prevent
    >
      <view class="time-config-modal" @click.stop @touchmove.stop>
        <view class="time-config-header">
          <text class="time-config-title">配置租期时间</text>
          <view class="time-config-close" @click="handleTimeConfigClose">×</view>
        </view>
        <view class="time-config-content">
          <view class="time-config-item">
            <text class="time-config-label">起租日期</text>
            <picker
              mode="date"
              :value="tempStartDate"
              @change="handleStartDateChange"
              class="time-config-picker"
            >
              <view class="time-config-picker-trigger">
                <text class="time-config-value">{{ tempStartDate || "请选择" }}</text>
                <text class="time-config-arrow">›</text>
              </view>
            </picker>
          </view>
          <view class="time-config-item">
            <text class="time-config-label">租期（天）</text>
            <input
              v-model="tempRentDays"
              type="number"
              class="time-config-input"
              placeholder="请输入租期天数"
              placeholder-style="color: #c8c9cc;"
            />
          </view>
          <view class="time-config-item">
            <text class="time-config-label">结束日期</text>
            <text class="time-config-value-readonly">{{ tempEndDate || "根据起租日期和租期自动计算" }}</text>
          </view>
        </view>
        <view class="time-config-footer">
          <view class="time-config-btn time-config-btn-cancel" @click="handleTimeConfigClose">取消</view>
          <view class="time-config-btn time-config-btn-save" @click="handleTimeConfigSave">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { getEnvConfig } from "@/config/env";

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  stock: {
    type: Number,
    default: 999,
  },
  modelOptions: {
    type: Array,
    default: () => [],
  },
  rentalOptions: {
    type: Array,
    default: () => [],
  },
  colorOptions: {
    type: Array,
    default: () => [],
  },
  storageOptions: {
    type: Array,
    default: () => [],
  },
  periodOptions: {
    type: Array,
    default: () => [],
  },
  selected: {
    type: Object,
    default: () => null,
  },
  orderAddressText: {
    type: String,
    default: "",
  },
  defaultAddressText: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:show", "confirm", "close", "update:selected", "addressClick"]);

const selectedModel = ref("");
const selectedRental = ref("");
const selectedColor = ref("");
const selectedStorage = ref("");
const selectedPeriod = ref("");
const quantity = ref(1);
const startDate = ref("2026.1.13");
const endDate = ref("2026.6.13");
const agreementChecked = ref(false);

// 时间配置弹窗状态
const showTimeConfig = ref(false);
const tempStartDate = ref("");
const tempRentDays = ref("");
const tempEndDate = computed(() => {
  if (tempStartDate.value && tempRentDays.value) {
    const start = new Date(tempStartDate.value);
    const days = parseInt(tempRentDays.value) || 0;
    if (isNaN(start.getTime())) return "";
    const end = new Date(start);
    end.setDate(end.getDate() + days);
    // 格式化为 YYYY-MM-DD
    const year = end.getFullYear();
    const month = String(end.getMonth() + 1).padStart(2, "0");
    const day = String(end.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  return "";
});

// 租期配置文本显示
const rentConfigText = computed(() => {
  if (rentConfig.value) {
    const { startDate: sd, rentDays } = rentConfig.value;
    if (sd && rentDays) {
      return `${sd} 起租，租期 ${rentDays} 天`;
    }
  }
  return dateRangeText.value;
});

// 租期配置（从 selected 中读取或内部状态）
const rentConfig = ref(null);

const defaultModelOptions = [
  { label: "iPhone17", value: "iphone17" },
  { label: "iPhone17 por", value: "iphone17-pro" },
  { label: "iPhone17 por max", value: "iphone17-pro-max" },
];

const defaultRentalOptions = [
  {
    label: "随租随还/随时购买",
    value: "flexible",
    note: "",
  },
  {
    label: "到期可归还/续租/购买",
    value: "expire-return",
    note: "到期可归还、续租或购买",
  },
  {
    label: "随租随还(1个月起)/随时购买",
    value: "flexible-1month",
    note: "",
  },
  {
    label: "随租随还(6个月起)/随时购买",
    value: "flexible-6month",
    note: "",
  },
];

const defaultColorOptions = [
  { label: "银色", value: "silver" },
  { label: "星宇橙色", value: "orange" },
  { label: "深蓝色", value: "blue" },
  { label: "随机颜色", value: "random" },
];

const defaultStorageOptions = [
  { label: "256G", value: "256G" },
  { label: "512G", value: "512G" },
  { label: "1TB", value: "1TB" },
];

const defaultPeriodOptions = [
  { label: "90天", value: "90" },
  { label: "180天", value: "180" },
  { label: "365天", value: "365" },
  { label: "400天", value: "400" },
];

const envConfig = getEnvConfig();

const modelOptions = computed(() => {
  if (props.modelOptions.length > 0) {
    return props.modelOptions;
  }
  return envConfig.mock ? defaultModelOptions : [];
});

const rentalOptions = computed(() => {
  if (props.rentalOptions.length > 0) {
    return props.rentalOptions;
  }
  return envConfig.mock ? defaultRentalOptions : [];
});

const colorOptions = computed(() => {
  if (props.colorOptions.length > 0) {
    return props.colorOptions;
  }
  return envConfig.mock ? defaultColorOptions : [];
});

const storageOptions = computed(() => {
  if (props.storageOptions.length > 0) {
    return props.storageOptions;
  }
  return envConfig.mock ? defaultStorageOptions : [];
});

const periodOptions = computed(() => {
  if (props.periodOptions.length > 0) {
    return props.periodOptions;
  }
  return envConfig.mock ? defaultPeriodOptions : [];
});

const dateRangeText = computed(() => {
  return `${startDate.value} ~ ${endDate.value}`;
});

// 地址显示文本（优先级：本单地址 > 默认地址 > 提示）
const addressDisplayText = computed(() => {
  // 优先级1：本单地址（从外部传入的 orderAddressText）
  if (props.orderAddressText) {
    return props.orderAddressText;
  }
  
  // 优先级2：默认地址兜底（从外部传入的 defaultAddressText）
  if (props.defaultAddressText) {
    return props.defaultAddressText;
  }
  
  // 优先级3：无地址提示
  return "请填写您的收货地址";
});

const dailyPrice = computed(() => {
  return "5.21";
});

const firstPayment = computed(() => {
  const basePrice = 5.21;
  const period = parseInt(selectedPeriod.value);
  return (basePrice * period).toFixed(2);
});

const totalRent = computed(() => {
  const basePrice = 5.21;
  const period = parseInt(selectedPeriod.value);
  return (basePrice * period).toFixed(2);
});

const expirePurchase = computed(() => {
  const basePrice = 5.21;
  const period = parseInt(selectedPeriod.value);
  const purchasePrice = basePrice * period * 1.5;
  return purchasePrice.toFixed(2);
});

const handleModelChange = (value) => {
  selectedModel.value = value;
};

const handleRentalSelect = (value) => {
  selectedRental.value = value;
};

const handleColorChange = (value) => {
  selectedColor.value = value;
};

const handleStorageChange = (value) => {
  selectedStorage.value = value;
};

const handlePeriodChange = (value) => {
  selectedPeriod.value = value;
  updateEndDate();
};

const updateEndDate = () => {
  const period = parseInt(selectedPeriod.value);
  const start = new Date(startDate.value.replace(/\./g, "-"));
  const end = new Date(start);
  end.setDate(end.getDate() + period);
  endDate.value = formatDate(end);
};

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
};

const handleDateSelect = () => {
  // 打开时间配置弹窗，初始化临时值
  if (rentConfig.value) {
    tempStartDate.value = rentConfig.value.startDate || startDate.value.replace(/\./g, "-");
    tempRentDays.value = rentConfig.value.rentDays || selectedPeriod.value;
  } else {
    tempStartDate.value = startDate.value.replace(/\./g, "-");
    tempRentDays.value = selectedPeriod.value;
  }
  showTimeConfig.value = true;
};

const handleStartDateChange = (e) => {
  tempStartDate.value = e.detail.value;
};

const handleTimeConfigMaskClick = () => {
  handleTimeConfigClose();
};

const handleTimeConfigClose = () => {
  showTimeConfig.value = false;
};

const handleTimeConfigSave = () => {
  if (!tempStartDate.value) {
  uni.showToast({
      title: "请选择起租日期",
    icon: "none",
    });
    return;
  }
  if (!tempRentDays.value || parseInt(tempRentDays.value) <= 0) {
    uni.showToast({
      title: "请输入有效的租期天数",
      icon: "none",
    });
    return;
  }
  
  // 保存租期配置
  rentConfig.value = {
    startDate: tempStartDate.value,
    rentDays: parseInt(tempRentDays.value),
    endDate: tempEndDate.value,
  };
  
  // 更新内部日期显示
  startDate.value = tempStartDate.value.replace(/-/g, ".");
  endDate.value = tempEndDate.value.replace(/-/g, ".");
  
  showTimeConfig.value = false;
  uni.showToast({
    title: "配置已保存",
    icon: "success",
  });
};

const handleQuantityDecrease = () => {
  if (quantity.value > 1) {
    quantity.value--;
  }
};

const handleQuantityIncrease = () => {
  if (quantity.value < props.stock) {
    quantity.value++;
  }
};

const handleClose = () => {
  emit("update:show", false);
  emit("close");
};

const handleMaskClick = () => {
  handleClose();
};

const handleAddressClick = () => {
  // 触发 addressClick 事件，由父组件处理跳转
  emit("addressClick");
};

const handleAgreementToggle = () => {
  agreementChecked.value = !agreementChecked.value;
};

const handleFirstPaymentClick = () => {
  uni.showToast({
    title: "首期租金详情",
    icon: "none",
  });
};

const handleTotalRentClick = () => {
  uni.showToast({
    title: "总租金详情",
    icon: "none",
  });
};

const handleExpirePurchaseClick = () => {
  uni.showToast({
    title: "到期购买详情",
    icon: "none",
  });
};

const handleConfirm = () => {
  if (!agreementChecked.value) {
    uni.showToast({
      title: "请先同意租赁服务协议",
      icon: "none",
    });
    return;
  }
  const result = {
    model: selectedModel.value,
    rental: selectedRental.value,
    color: selectedColor.value,
    storage: selectedStorage.value,
    period: selectedPeriod.value,
    quantity: quantity.value,
    startDate: startDate.value,
    endDate: endDate.value,
    firstPayment: firstPayment.value,
    totalRent: totalRent.value,
    expirePurchase: expirePurchase.value,
  };
  
  // 包含租期配置
  if (rentConfig.value) {
    result.rentConfig = rentConfig.value;
  }
  
  // 包含地址信息（从 props.selected 中读取）
  if (props.selected?.addressId) {
    result.addressId = props.selected.addressId;
  }
  if (props.selected?.addressText) {
    result.addressText = props.selected.addressText;
  }
  
  emit("confirm", result);
  emit("update:selected", result); // 同时更新 selected
  emit("update:show", false);
};

// 验证并应用外部传入的选中值（兼容接口数据变化）
const validateSelectedOptions = (selected, optionsSchema) => {
  const validated = {};
  if (!selected) return null;
  
  // 验证每个字段是否在当前选项列表中存在
  if (selected.model) {
    const modelExists = optionsSchema.modelOptions?.some(opt => opt.value === selected.model);
    if (modelExists) validated.model = selected.model;
  }
  if (selected.rental) {
    const rentalExists = optionsSchema.rentalOptions?.some(opt => opt.value === selected.rental);
    if (rentalExists) validated.rental = selected.rental;
  }
  if (selected.color) {
    const colorExists = optionsSchema.colorOptions?.some(opt => opt.value === selected.color);
    if (colorExists) validated.color = selected.color;
  }
  if (selected.storage) {
    const storageExists = optionsSchema.storageOptions?.some(opt => opt.value === selected.storage);
    if (storageExists) validated.storage = selected.storage;
  }
  if (selected.period) {
    const periodExists = optionsSchema.periodOptions?.some(opt => opt.value === selected.period);
    if (periodExists) validated.period = selected.period;
  }
  if (selected.quantity && selected.quantity >= 1) {
    validated.quantity = selected.quantity;
  }
  if (selected.startDate) {
    validated.startDate = selected.startDate;
  }
  if (selected.endDate) {
    validated.endDate = selected.endDate;
  }
  
  return Object.keys(validated).length > 0 ? validated : null;
};

const resetToFirstOptions = () => {
  if (modelOptions.value.length > 0) {
    selectedModel.value = modelOptions.value[0].value;
  }
  if (rentalOptions.value.length > 0) {
    selectedRental.value = rentalOptions.value[0].value;
  }
  if (colorOptions.value.length > 0) {
    selectedColor.value = colorOptions.value[0].value;
  }
  if (storageOptions.value.length > 0) {
    selectedStorage.value = storageOptions.value[0].value;
  }
  if (periodOptions.value.length > 0) {
    selectedPeriod.value = periodOptions.value[0].value;
  }
  quantity.value = 1;
  updateEndDate();
};

// 应用外部传入的选中值（回显）
const applySelectedOptions = (selected) => {
  if (!selected) {
    resetToFirstOptions();
    return;
  }
  
  // 构建当前选项 schema
  const optionsSchema = {
    modelOptions: modelOptions.value,
    rentalOptions: rentalOptions.value,
    colorOptions: colorOptions.value,
    storageOptions: storageOptions.value,
    periodOptions: periodOptions.value,
  };
  
  // 验证并过滤有效选项
  const validated = validateSelectedOptions(selected, optionsSchema);
  
  if (validated) {
    // 应用已验证的字段
    if (validated.model !== undefined) selectedModel.value = validated.model;
    else if (modelOptions.value.length > 0) selectedModel.value = modelOptions.value[0].value;
    
    if (validated.rental !== undefined) selectedRental.value = validated.rental;
    else if (rentalOptions.value.length > 0) selectedRental.value = rentalOptions.value[0].value;
    
    if (validated.color !== undefined) selectedColor.value = validated.color;
    else if (colorOptions.value.length > 0) selectedColor.value = colorOptions.value[0].value;
    
    if (validated.storage !== undefined) selectedStorage.value = validated.storage;
    else if (storageOptions.value.length > 0) selectedStorage.value = storageOptions.value[0].value;
    
    if (validated.period !== undefined) {
      selectedPeriod.value = validated.period;
      updateEndDate();
    } else if (periodOptions.value.length > 0) {
      selectedPeriod.value = periodOptions.value[0].value;
      updateEndDate();
    }
    
    if (validated.quantity !== undefined) quantity.value = validated.quantity;
    else quantity.value = 1;
    
    if (validated.startDate) startDate.value = validated.startDate;
    if (validated.endDate) endDate.value = validated.endDate;
    
    // 应用租期配置（rentConfig）
    if (selected.rentConfig) {
      rentConfig.value = selected.rentConfig;
      if (rentConfig.value.startDate) {
        startDate.value = rentConfig.value.startDate.replace(/-/g, ".");
      }
      if (rentConfig.value.endDate) {
        endDate.value = rentConfig.value.endDate.replace(/-/g, ".");
      }
    }
  } else {
    // 没有有效选项，使用默认值
    resetToFirstOptions();
  }
};

watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
      // 打开弹窗时：优先使用外部传入的 selected，否则使用默认值
      applySelectedOptions(props.selected);
    }
  }
);

watch(
  [
    () => props.modelOptions,
    () => props.rentalOptions,
    () => props.colorOptions,
    () => props.storageOptions,
    () => props.periodOptions,
  ],
  () => {
    if (props.show) {
      // 选项变化时：重新应用选中值（会自动验证有效性）
      applySelectedOptions(props.selected);
    }
  },
  { deep: true }
);

// 监听外部传入的 selected 变化（在弹窗打开时）
watch(
  () => props.selected,
  (newVal) => {
    if (props.show && newVal) {
      applySelectedOptions(newVal);
    }
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.product-selector-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.product-selector {
  width: 100%;
  max-height: 85vh;
  height: 85vh;
  background-color: #ffffff;
  border-radius: 16px 16px 0 0;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 10000;
  overflow: hidden;
}

.product-selector-top {
  padding: 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #f0f0f0;
}

.product-selector-top-content {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.product-selector-product-image {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
  border-radius: 8px;
  background-color: #f7f8fa;
}

.product-selector-top-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-selector-top-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-selector-daily-price {
  font-size: 24px;
  font-weight: 600;
  color: #ff6b35;
}

.product-selector-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #969799;
  cursor: pointer;
}

.product-selector-accessories {
  display: flex;
  align-items: center;
  gap: 4px;
}

.product-selector-accessories-text {
  font-size: 14px;
  color: #323233;
  line-height: 20px;
  height: 20px;
  display: flex;
  align-items: center;
}

.product-selector-accessories-arrow {
  font-size: 24px;
  color: #c8c9cc;
  flex-shrink: 0;
  line-height: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.product-selector-finance {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.product-selector-finance-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.product-selector-finance-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
}

.product-selector-finance-label-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  height: 20px;
}

.product-selector-finance-arrow {
  font-size: 24px;
  color: #c8c9cc;
  flex-shrink: 0;
  line-height: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.product-selector-finance-amount {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
}

.product-selector-finance-label {
  font-size: 14px;
  color: #323233;
  line-height: 20px;
  height: 20px;
  display: flex;
  align-items: center;
}

.product-selector-content {
  flex: 1;
  padding: 16px;
  box-sizing: border-box;
  height: 0;
  min-height: 0;
}

.product-selector-section {
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
}

.product-selector-section-title {
  font-size: 14px;
  color: #969799;
  margin-bottom: 12px;
  display: block;
}

.product-selector-rental-buttons {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
}

.product-selector-rental-btn {
  padding: 8px 16px;
  border: 1px solid #ebedf0;
  border-radius: 20px;
  background-color: #ffffff;
  cursor: pointer;
}

.product-selector-rental-btn-active {
  background-color: #ff6b35;
  border-color: #ff6b35;
}

.product-selector-rental-btn-text {
  font-size: 14px;
  color: #323233;
}

.product-selector-rental-btn-active .product-selector-rental-btn-text {
  color: #ffffff;
}

.product-selector-rental-note {
  padding: 12px;
  background-color: #fff7e6;
  border-radius: 8px;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 4px;
}

.product-selector-rental-note-label {
  font-size: 12px;
  font-weight: 600;
  color: #ff6b35;
  flex-shrink: 0;
}

.product-selector-rental-note-text {
  font-size: 12px;
  color: #666666;
  line-height: 1.5;
  flex: 1;
}

.product-selector-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.product-selector-btn {
  padding: 8px 16px;
  border: 1px solid #ebedf0;
  border-radius: 20px;
  background-color: #ffffff;
  cursor: pointer;
}

.product-selector-btn-active {
  background-color: #ff6b35;
  border-color: #ff6b35;
}

.product-selector-btn-text {
  font-size: 14px;
  color: #323233;
}

.product-selector-btn-active .product-selector-btn-text {
  color: #ffffff;
}

.product-selector-date {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background-color: #f7f8fa;
  border-radius: 8px;
  cursor: pointer;
}

.product-selector-date-label {
  font-size: 14px;
  color: #999999;
  padding: 4px 8px;
  border: 1px dashed #d7d8da;
  border-radius: 4px;
  flex-shrink: 0;
}

.product-selector-date-text {
  font-size: 14px;
  color: #323233;
  flex: 1;
}

.product-selector-date-select {
  font-size: 14px;
  color: #969799;
  flex-shrink: 0;
}

.product-selector-date-arrow {
  font-size: 20px;
  color: #c8c9cc;
  flex-shrink: 0;
}

.product-selector-quantity-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-selector-quantity-title {
  display: flex;
  align-items: center;
  gap: 4px;
}

.product-selector-quantity-label {
  font-size: 14px;
  color: #323233;
}

.product-selector-quantity-stock {
  font-size: 14px;
  color: #969799;
}

.product-selector-quantity {
  display: flex;
  align-items: center;
  gap: 16px;
}

.product-selector-quantity-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ebedf0;
  border-radius: 4px;
  font-size: 20px;
  color: #323233;
  cursor: pointer;

  &-disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.product-selector-quantity-value {
  font-size: 16px;
  color: #323233;
  min-width: 40px;
  text-align: center;
}

.product-selector-footer {
  padding: 16px;
  border-top: 1px solid #f0f0f0;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-selector-address {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background-color: #f7f8fa;
  border-radius: 8px;
  cursor: pointer;
}

.product-selector-address-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.product-selector-address-text {
  flex: 1;
  font-size: 14px;
  color: #323233;
}

.product-selector-address-arrow {
  font-size: 24px;
  color: #333333;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.product-selector-agreement {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.product-selector-checkbox {
  width: 20px;
  height: 20px;
  border: 2px solid #ebedf0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background-color: #ffffff;
}

.product-selector-checkbox-checked {
  background-color: #ff6b35;
  border-color: #ff6b35;
}

.product-selector-checkbox-icon {
  width: 20px;
  height: 20px;
  position: relative;
}

.product-selector-agreement-text {
  font-size: 12px;
  color: #323233;
  flex: 1;
}

.product-selector-footer-btn {
  padding: 14px;
  background-color: #ff6b35;
  color: #ffffff;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  text-align: center;
  cursor: pointer;
}

/* 时间配置弹窗样式 */
.time-config-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.time-config-modal {
  width: 90%;
  max-width: 500px;
  background-color: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.time-config-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.time-config-title {
  font-size: 18px;
  font-weight: 500;
  color: #323233;
}

.time-config-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #969799;
  cursor: pointer;
}

.time-config-content {
  padding: 16px 16px 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.time-config-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 0 22px 0;
  border-bottom: 1px solid #f0f0f0;
  min-height: 60px;
}

.time-config-item:last-child {
  border-bottom: none;
}

.time-config-label {
  font-size: 16px;
  color: #323233;
  flex-shrink: 0;
  width: 100px;
  line-height: 1.5;
}

.time-config-picker {
  flex: 1;
  display: flex;
  justify-content: flex-end;
}

.time-config-picker-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
}

.time-config-value {
  font-size: 16px;
  color: #323233;
}

.time-config-value-readonly {
  font-size: 16px;
  color: #969799;
  text-align: right;
  flex: 1;
}

.time-config-input {
  flex: 1;
  text-align: right;
  font-size: 16px;
  color: #323233;
  padding: 0;
  line-height: 22px;
  height: 22px;
  box-sizing: content-box;
  margin: 0;
}

.time-config-arrow {
  font-size: 20px;
  color: #c8c9cc;
}

.time-config-footer {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

.time-config-btn {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-size: 16px;
  font-weight: 500;
}

.time-config-btn-cancel {
  background-color: #f7f8fa;
  color: #323233;
}

.time-config-btn-save {
  background-color: #ff6b35;
  color: #ffffff;
}
</style>
