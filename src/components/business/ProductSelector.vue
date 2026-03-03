<template>
  <view
    v-if="show"
    class="product-selector-mask"
    :class="{ 'product-selector-mask-active': isAnimating }"
    @click="handleMaskClick"
    @touchmove.stop.prevent
  >
    <view class="product-selector" :class="{ 'product-selector-active': isAnimating }" @click.stop @touchmove.stop>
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
          <view class="product-selector-finance-item product-selector-finance-item-disabled">
            <view class="product-selector-finance-content">
              <text class="product-selector-finance-amount"
                >¥{{ firstPayment }}</text
              >
              <view class="product-selector-finance-label-row">
                <text class="product-selector-finance-label">首期租金</text>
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
                'product-selector-btn-disabled': outOfStockModel.has(option.value),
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
                'product-selector-btn-disabled': outOfStockColor.has(option.value),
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
                'product-selector-btn-disabled': outOfStockStorage.has(option.value),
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
                'product-selector-btn-active': isPeriodSelected(option),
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
        <view class="product-selector-footer-btn"
          :class="{ 'product-selector-footer-btn-disabled': isConfirmDisabled }"
          @click="handleConfirm"
          >确定</view
        >
      </view>
    </view>

    <!-- 租金付款计划弹窗 -->
    <view v-if="showRentPlanModal" class="rent-plan-modal-mask" @click="handleCloseRentPlanModal">
      <view class="rent-plan-modal" @click.stop>
        <!-- 标题栏 -->
        <view class="rent-plan-modal-header">
          <text class="rent-plan-modal-title">租金付款计划</text>
          <view class="rent-plan-modal-close" @click="handleCloseRentPlanModal">
            <text class="rent-plan-modal-close-icon">×</text>
          </view>
        </view>

        <!-- 总金额 -->
        <view class="rent-plan-modal-total">
          <text class="rent-plan-modal-total-amount">¥{{ totalRentAmount }}</text>
          <text class="rent-plan-modal-total-label">总租金(元)</text>
        </view>

        <!-- 分期列表 -->
        <view class="rent-plan-modal-list">
          <view
            v-for="(item, index) in rentPlanList"
            :key="index"
            class="rent-plan-modal-item"
          >
            <view class="rent-plan-modal-item-left-container">
              <view class="rent-plan-modal-item-left">
                <text class="rent-plan-modal-item-label">{{ item.label }}</text>
              </view>
            </view>
            <view class="rent-plan-modal-item-dot-container">
              <view class="rent-plan-modal-item-dot-wrapper">
                <!-- 上段竖线：第一项隐藏但占位（保持对齐） -->
                <view
                  class="timeline-line timeline-line--top"
                  :class="{ hidden: index === 0 }"
                ></view>

                <!-- 橙色节点点：纯CSS画圆（不要切图） -->
                <view class="timeline-dot"></view>

                <!-- 下段竖线：最后一项隐藏但占位（保持对齐） -->
                <view
                  class="timeline-line timeline-line--bottom"
                  :class="{ hidden: index === rentPlanList.length - 1 }"
                ></view>
              </view>
            </view>
            <view class="rent-plan-modal-item-right-container">
              <view class="rent-plan-modal-item-right">
                <text class="rent-plan-modal-item-amount">{{ item.amount }}</text>
                <text class="rent-plan-modal-item-date">{{ item.date }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 确定按钮 -->
        <view class="rent-plan-modal-footer">
          <view class="rent-plan-modal-btn" @click="handleCloseRentPlanModal">
            <text class="rent-plan-modal-btn-text">确定</text>
          </view>
        </view>
      </view>
    </view>

  </view>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from "vue";
import { getEnvConfig } from "@/config/env";
import { navigateTo } from "@/utils/router";
import { getSkuStock, countRent } from "@/services/product";
import { createOrder } from "@/services/order";
import { getLocationSafe } from "@/utils/native/location";
import { getAuthenticationInfo } from "@/services/authentication";

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  baseDailyRent: {
    type: [Number, String],
    default: 0
  },
  spuId: {
    type: [String, Number],
    default: ''
  },
  goodsName: {
    type: String,
    default: ''
  },
  merchantId: {
    type: [String, Number],
    default: 0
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

// 动画状态
const isAnimating = ref(false);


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
  { label: "500天", value: "500" },
  { label: "1000天", value: "1000" },
];

const envConfig = getEnvConfig();

const modelOptions = computed(() => {
  if (props.modelOptions.length > 0) {
    return props.modelOptions;
  }
  // 开发环境或 mock 模式下显示默认选项
  return (envConfig.mock || envConfig.isDev) ? defaultModelOptions : [];
});

const rentalOptions = computed(() => {
  if (props.rentalOptions.length > 0) {
    return props.rentalOptions;
  }
  // 开发环境或 mock 模式下显示默认选项
  return (envConfig.mock || envConfig.isDev) ? defaultRentalOptions : [];
});

const colorOptions = computed(() => {
  if (props.colorOptions.length > 0) {
    return props.colorOptions;
  }
  // 开发环境或 mock 模式下显示默认选项
  return (envConfig.mock || envConfig.isDev) ? defaultColorOptions : [];
});

const storageOptions = computed(() => {
  if (props.storageOptions.length > 0) {
    return props.storageOptions;
  }
  // 开发环境或 mock 模式下显示默认选项
  return (envConfig.mock || envConfig.isDev) ? defaultStorageOptions : [];
});

const periodOptions = computed(() => {
  // 自选租期选项（始终放在第一个）
  const customOption = { label: "自选租期", value: "custom" };
  
  let options = [];
  if (props.periodOptions.length > 0) {
    options = props.periodOptions;
  } else if (envConfig.mock || envConfig.isDev) {
    options = defaultPeriodOptions;
  }
  
  // 将自选租期放在第一个位置
  return [customOption, ...options];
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
  const val = Number(props.baseDailyRent)
  return isNaN(val) ? '0.00' : val.toFixed(2)
});

const firstPaymentOverride = ref(null);
const totalRentOverride = ref(null);
const expirePurchaseOverride = ref(null);

const firstPayment = computed(() => {
  if (firstPaymentOverride.value !== null) return firstPaymentOverride.value;
  const basePrice = Number(props.baseDailyRent) || 0;
  const period = parseInt(selectedPeriod.value || rentConfig.value?.rentDays || '0') || 0;
  return (basePrice * period).toFixed(2);
});

const totalRent = computed(() => {
  if (totalRentOverride.value !== null) return totalRentOverride.value;
  const basePrice = Number(props.baseDailyRent) || 0;
  const period = parseInt(selectedPeriod.value || rentConfig.value?.rentDays || '0') || 0;
  return (basePrice * period).toFixed(2);
});

const expirePurchase = computed(() => {
  if (expirePurchaseOverride.value !== null) return expirePurchaseOverride.value;
  const basePrice = Number(props.baseDailyRent) || 0;
  const period = parseInt(selectedPeriod.value || rentConfig.value?.rentDays || '0') || 0;
  const purchasePrice = basePrice * period * 1.5;
  return purchasePrice.toFixed(2);
});

const isPeriodSelected = (option) => {
  // 1. 直接匹配
  if (String(selectedPeriod.value) === String(option.value)) {
    return true;
  }
  
  // 2. 特殊处理"自选租期"按钮
  // 如果当前按钮是"自选租期" (value='custom')
  // 且当前选中的值 (selectedPeriod) 不是任何一个标准选项
  // 且 selectedPeriod 有值
  if (option.value === 'custom') {
    const isStandard = periodOptions.value.some(opt => 
      opt.value !== 'custom' && String(opt.value) === String(selectedPeriod.value)
    );
    return !isStandard && !!selectedPeriod.value;
  }
  
  return false;
}

const handleModelChange = (value) => {
  selectedModel.value = value;
  fetchSkusByAttrId(value);
  updateAvailabilityByPath();
  fetchRentCalculation();
};

const handleRentalSelect = (value) => {
  selectedRental.value = value;
  fetchRentCalculation();
};

const handleColorChange = (value) => {
  selectedColor.value = value;
  fetchSkusByAttrId(value);
  updateAvailabilityByPath();
};

const handleStorageChange = (value) => {
  selectedStorage.value = value;
  fetchSkusByAttrId(value);
  updateAvailabilityByPath();
};

const handlePeriodChange = (value) => {
  // 如果选择的是"自选租期"，跳转到租期选择页面（选择租期天数）
  if (value === "custom") {
    selectedPeriod.value = "custom";
    const plan = (props.rentalOptions || []).find(opt => String(opt.value) === String(selectedRental.value))
    const params = {
      mode: 'period', // 标识是选择租期天数
      rentDays: selectedPeriod.value || rentConfig.value?.rentDays || '365',
      spuId: props.spuId,
      leasePlanId: selectedRental.value,
      buyNum: quantity.value,
      deposit: props.depositAmount || 0,
      baseDailyRent: props.baseDailyRent,
      minDays: plan?.minDays,
      maxDays: plan?.maxDays
    }
    navigateTo('/pages-sub/trade/rental-period-select/index', params)
    return;
  }
  selectedPeriod.value = value;
  updateEndDate();
  fetchRentCalculation();
};

const inventory = ref(null);
const isCheckingStock = ref(false);
const isOutOfStock = computed(() => {
  return inventory.value !== null && Number(inventory.value) <= 0;
});

const buildAttrIds = () => {
  const ids = [];
  if (selectedModel.value) ids.push(String(selectedModel.value));
  if (selectedColor.value) ids.push(String(selectedColor.value));
  if (selectedStorage.value) ids.push(String(selectedStorage.value));
  return ids;
};

const fetchSkuStock = async () => {
  if (!props.spuId) return;
  const attrIds = buildAttrIds();
  if (attrIds.length === 0) {
    inventory.value = null;
    return;
  }
  isCheckingStock.value = true;
  try {
    const params = { goodsSpuId: props.spuId };
    if (attrIds.length > 0) params.attrId = attrIds;
    const resp = await getSkuStock(params);
    const data = resp?.data || null;
    const inv = data === false ? 0 : data?.inventory ?? null;
    inventory.value = inv;
  } catch (_) {
    inventory.value = null;
  } finally {
    isCheckingStock.value = false;
  }
};

const fetchRentCalculation = async () => {
  const leasePlanId = selectedRental.value || (rentalOptions.value[0]?.value);
  const rentDate = parseInt(selectedPeriod.value || rentConfig.value?.rentDays || '0') || 0;
  const buyNum = quantity.value || 1;
  const deposit = Number(props.depositAmount || 0);
  if (!props.spuId || !leasePlanId || rentDate <= 0 || buyNum <= 0) {
    firstPaymentOverride.value = null;
    totalRentOverride.value = null;
    expirePurchaseOverride.value = null;
    return;
  }
  try {
    const resp = await countRent({
      id: Number(props.spuId),
      leasePlanId: Number(leasePlanId),
      rentDate,
      buyNum,
      deposit
    });
    const d = resp?.data || null;
    if (d) {
      totalRentOverride.value = d.totalRentAmount || null;
      firstPaymentOverride.value = d.firstPeriodRent || null;
      expirePurchaseOverride.value = d.expiryPurchase || null;
    } else {
      firstPaymentOverride.value = null;
      totalRentOverride.value = null;
      expirePurchaseOverride.value = null;
    }
  } catch (_) {
    firstPaymentOverride.value = null;
    totalRentOverride.value = null;
    expirePurchaseOverride.value = null;
  }
};

const allSkus = ref([]);
const outOfStockColor = ref(new Set());
const outOfStockStorage = ref(new Set());
const outOfStockModel = ref(new Set());
const availableColorIds = ref(new Set());
const availableStorageIds = ref(new Set());
const availableModelIds = ref(new Set());
const combinationEmpty = ref(false);
const isConfirmDisabled = computed(() => {
  return isOutOfStock.value || combinationEmpty.value;
});

const fetchAllSkus = async () => {
  try {
    const resp = await getSkuStock({ goodsSpuId: props.spuId });
    const arr = Array.isArray(resp?.data) ? resp.data : [];
    allSkus.value = arr;
  } catch (_) {
    allSkus.value = [];
  }
};

const fetchSkusByAttrId = async (attrId) => {
  if (!props.spuId) return;
  const ids = new Set();
  if (attrId) ids.add(String(attrId));
  if (selectedModel.value) ids.add(String(selectedModel.value));
  if (selectedColor.value) ids.add(String(selectedColor.value));
  if (selectedStorage.value) ids.add(String(selectedStorage.value));
  const csv = Array.from(ids).filter(Boolean).join(',');
  try {
    const resp = await getSkuStock({
      goodsSpuId: props.spuId,
      attrId: csv.length > 0 ? csv : undefined
    });
    const arr = Array.isArray(resp?.data) ? resp.data : (resp?.data ? [resp.data] : []);
    allSkus.value = arr;
    combinationEmpty.value = arr.length === 0;
    updateAvailabilityFromResponse(arr);
  } catch (_) {
    // 失败则不更新
  }
};

const updateAvailabilityFromResponse = (arr) => {
  const colorSet = new Set();
  const storageSet = new Set();
  const modelSet = new Set();
  (arr || []).forEach(item => {
    const aid = Number(item?.attrId);
    const vid = String(item?.id);
    if (!vid) return;
    if (aid === 1) colorSet.add(vid);
    else if (aid === 2) storageSet.add(vid);
    else if (aid === 3) modelSet.add(vid);
  });
  availableColorIds.value = colorSet;
  availableStorageIds.value = storageSet;
  availableModelIds.value = modelSet;
  outOfStockColor.value = new Set();
  (colorOptions.value || []).forEach(opt => {
    if (colorSet.size > 0 && !colorSet.has(String(opt.value))) {
      outOfStockColor.value.add(String(opt.value));
    }
  });
  outOfStockStorage.value = new Set();
  (storageOptions.value || []).forEach(opt => {
    if (storageSet.size > 0 && !storageSet.has(String(opt.value))) {
      outOfStockStorage.value.add(String(opt.value));
    }
  });
  outOfStockModel.value = new Set();
  (modelOptions.value || []).forEach(opt => {
    if (modelSet.size > 0 && !modelSet.has(String(opt.value))) {
      outOfStockModel.value.add(String(opt.value));
    }
  });
};

const parseSegments = (seg) => {
  const s = String(seg || '');
  const idx = s.indexOf('_');
  if (idx === -1) return { key: s.toUpperCase(), val: '' };
  return { key: s.slice(0, idx).toUpperCase(), val: s.slice(idx + 1) };
};

const updateAvailabilityByPath = () => {
  if (!allSkus.value || allSkus.value.length === 0) return;
  let filtered = allSkus.value.slice();
  if (selectedModel.value) {
    filtered = filtered.filter(sku => {
      const segs = String(sku.categoryAttrId || '').split('|').map(parseSegments);
      return segs.some(x => x.key.includes('MODEL') && x.val === selectedModel.value);
    });
  }
  const availColors = new Set();
  const availStorage = new Set();
  filtered.forEach(sku => {
    const segs = String(sku.categoryAttrId || '').split('|').map(parseSegments);
    const colorSeg = segs.find(x => x.key.includes('COLOR'));
    const storageSeg = segs.find(x => x.key.includes('SIZE') || x.key.includes('STORAGE'));
    if (Number(sku.inventory) > 0) {
      if (colorSeg && colorSeg.val) availColors.add(colorSeg.val);
      if (storageSeg && storageSeg.val) availStorage.add(storageSeg.val);
    }
  });
  outOfStockColor.value = new Set();
  (colorOptions.value || []).forEach(opt => {
    if (!availColors.has(opt.value)) outOfStockColor.value.add(opt.value);
  });
  let filtered2 = filtered;
  if (selectedColor.value) {
    filtered2 = filtered2.filter(sku => {
      const segs = String(sku.categoryAttrId || '').split('|').map(parseSegments);
      return segs.some(x => x.key.includes('COLOR') && x.val === selectedColor.value);
    });
  }
  const availStorage2 = new Set();
  filtered2.forEach(sku => {
    const segs = String(sku.categoryAttrId || '').split('|').map(parseSegments);
    const storageSeg = segs.find(x => x.key.includes('SIZE') || x.key.includes('STORAGE'));
    if (Number(sku.inventory) > 0 && storageSeg && storageSeg.val) {
      availStorage2.add(storageSeg.val);
    }
  });
  outOfStockStorage.value = new Set();
  (storageOptions.value || []).forEach(opt => {
    if (!availStorage2.has(opt.value)) outOfStockStorage.value.add(opt.value);
  });
};

const handleModelCandidate = async (value) => {
  const ok = await fetchCandidateStock('model', value);
  if (!ok) {
    outOfStockModel.value.add(value);
    uni.showToast({ title: '缺货', icon: 'none' });
    return;
  }
  if (outOfStockModel.value.has(value)) outOfStockModel.value.delete(value);
  handleModelChange(value);
  updateAvailabilityByPath();
};

const handleColorCandidate = async (value) => {
  const ok = await fetchCandidateStock('color', value);
  if (!ok) {
    outOfStockColor.value.add(value);
    uni.showToast({ title: '缺货', icon: 'none' });
    return;
  }
  if (outOfStockColor.value.has(value)) outOfStockColor.value.delete(value);
  handleColorChange(value);
  updateAvailabilityByPath();
};

const handleStorageCandidate = async (value) => {
  const ok = await fetchCandidateStock('storage', value);
  if (!ok) {
    outOfStockStorage.value.add(value);
    uni.showToast({ title: '缺货', icon: 'none' });
    return;
  }
  if (outOfStockStorage.value.has(value)) outOfStockStorage.value.delete(value);
  handleStorageChange(value);
  updateAvailabilityByPath();
};

const updateEndDate = () => {
  const period = parseInt(selectedPeriod.value || rentConfig.value?.rentDays || '0');
  const startStr = startDate.value;
  if (!startStr) {
    endDate.value = '';
    return;
  }
  const start = new Date(startStr.replace(/\./g, "-"));
  if (isNaN(period) || period <= 0 || isNaN(start.getTime())) {
    endDate.value = startStr;
    return;
  }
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
  // 跳转到租期选择页面
  const params = {
    mode: 'period',
    rentDays: selectedPeriod.value || rentConfig.value?.rentDays || '365',
    startDate: rentConfig.value?.startDate || startDate.value.replace(/\./g, '-') || '',
    spuId: props.spuId,
    leasePlanId: selectedRental.value,
    buyNum: quantity.value,
    deposit: props.depositAmount || 0,
    baseDailyRent: props.baseDailyRent
  }
  navigateTo('/pages-sub/trade/rental-period-select/index', params)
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
  // 先触发关闭动画
  isAnimating.value = false;
  // 等待动画完成后再关闭
  setTimeout(() => {
    emit("update:show", false);
    emit("close");
  }, 300);
};

// 监听租期选择结果
const handleRentalPeriodSelected = (result) => {
  if (result) {
    // 如果只返回了租期天数（选择租期模式）
    if (result.rentDays && !result.startDate) {
      // 更新租期天数
      selectedPeriod.value = String(result.rentDays)
      updateEndDate()
      fetchRentCalculation()
      return
    }
    
    // 更新租期配置（选择起租日期模式）
    rentConfig.value = {
      startDate: result.startDate,
      rentDays: result.rentDays,
      endDate: result.endDate
    }
    
    // 更新内部日期显示
    if (result.startDate) {
      startDate.value = result.startDate.replace(/-/g, '.')
    }
    if (result.endDate) {
      endDate.value = result.endDate.replace(/-/g, '.')
    }
    
    // 更新租期天数
    if (result.rentDays) {
      selectedPeriod.value = String(result.rentDays)
    }
    fetchRentCalculation()
  }
}

// 监听 show 变化，触发动画
watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
      // 弹窗打开时，在下一帧触发动画（确保 DOM 已渲染）
      nextTick(() => {
        isAnimating.value = true;
      });
    } else {
      // 弹窗关闭时，重置动画状态
      isAnimating.value = false;
    }
  },
  { immediate: true }
);

onMounted(() => {
  // 监听租期选择事件
  uni.$on('rentalPeriodSelected', handleRentalPeriodSelected)
})

onUnmounted(() => {
  // 移除事件监听
  uni.$off('rentalPeriodSelected', handleRentalPeriodSelected)
})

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

// 租金付款计划弹窗
const showRentPlanModal = ref(false)

// 租金付款计划数据
const rentPlanList = ref([
  { label: '首期', amount: '¥ 325.17', date: '付款日 发货前需支付' },
  { label: '2期', amount: '¥ 325.17', date: '付款日 2026-01-21' },
  { label: '3期', amount: '¥ 325.17', date: '付款日 2026-02-21' },
  { label: '4期', amount: '¥ 325.17', date: '付款日 2026-03-21' },
  { label: '5期', amount: '¥ 325.17', date: '付款日 2026-04-21' },
  { label: '6期', amount: '¥ 325.17', date: '付款日 2026-05-21' },
])

const totalRentAmount = computed(() => {
  // 使用实际的总租金值
  return totalRent.value || '0.00'
})

const handleTotalRentClick = () => {
  showRentPlanModal.value = true
}

// 关闭租金付款计划弹窗
const handleCloseRentPlanModal = () => {
  showRentPlanModal.value = false
}

const handleExpirePurchaseClick = () => {
  navigateTo('/pages-sub/trade/order/purchase-price')
}

const handleConfirm = async () => {
  if (isConfirmDisabled.value) {
    uni.showToast({
      title: "商品补货中",
      icon: "none",
    });
    return;
  }
  if (combinationEmpty.value) {
    uni.showToast({
      title: "商品补货中",
      icon: "none",
    });
    return;
  }
  if (isOutOfStock.value) {
    uni.showToast({
      title: "商品补货中",
      icon: "none",
    });
    return;
  }
  if (!agreementChecked.value) {
    uni.showToast({
      title: "请先同意租赁服务协议",
      icon: "none",
    });
    return;
  }

  uni.showLoading({ title: '处理中...', mask: true });

  // 检查实名认证状态
  try {
    const authInfo = await getAuthenticationInfo();
    // 兼容不同的响应结构
    const info = authInfo.data || authInfo;
    
    // 假设 verified === 1 表示已认证 (使用 loose equality 兼容 string/number)
    if (!info || info.verified != 1) {
      uni.hideLoading();
      uni.showModal({
        title: '实名认证',
        content: '为了保障您的权益，下单前请先完成实名认证',
        confirmText: '去认证',
        success: (res) => {
          if (res.confirm) {
            navigateTo('/pages-sub/user/verify/index');
            handleClose(); // 关闭选择器
          }
        }
      });
      return;
    }
  } catch (error) {
    console.error('Check auth failed', error);
    uni.hideLoading();
    // 接口异常时，为了不阻塞用户下单，可以选择提示重试或暂时放行
    // 这里选择提示用户，因为实名认证是必须的
    uni.showToast({
      title: '认证状态检查失败，请稍后重试',
      icon: 'none'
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
  
  // 直接在详情页发起下单，再带 orderId 跳订单详情页
  (async () => {
    let lng = 0, lat = 0
    try {
      const loc = await getLocationSafe()
      lng = loc.longitude
      lat = loc.latitude
    } catch (_) {}
    const payload = {
      goodsSpuId: Number(props.spuId),
      goodsSkuId: Number(0),
      merchantId: String(props.merchantId || ''),
      leasePlanId: Number(selectedRental.value),
      rentTime: Number(result.period || result.rentConfig?.rentDays || 0),
      totalRentAmount: Number(result.totalRent || 0),
      originalPrice: Number(0),
      rentPerPeriod: '',
      totalPeriod: '',
      buyNum: Number(result.quantity || 1),
      userAddressId: Number(result.addressId || 0),
      lng,
      lat,
      goodsName: String(props.goodsName || '')
    }
    // 计算总期数与每期租金：向上取整(rentTime / 计费周期)
    try {
      const cycle = Number((props.rentalOptions || []).find(opt => String(opt.value) === String(selectedRental.value))?.billingCycle) || 0
      const rentDays = Number(payload.rentTime || 0)
      const totalPeriod = cycle > 0 ? Math.ceil(rentDays / cycle) : 1
      payload.totalPeriod = String(totalPeriod)
      const per = totalPeriod > 0 ? Number(payload.totalRentAmount || 0) / totalPeriod : 0
      payload.rentPerPeriod = String(per.toFixed(2))
    } catch (_) {}
    try {
      const cateIds = [selectedModel.value, selectedColor.value, selectedStorage.value]
        .filter(Boolean)
        .map(v => String(v))
        .join(',')
      if (cateIds) {
        payload.goodsCateId = cateIds
      }
    } catch (_) {}
    try {
      const resp = await createOrder(payload)
      const oid = resp?.data?.orderId || resp?.data?.id || null
      uni.hideLoading();
      if (oid) {
        navigateTo('/pages-sub/trade/order/confirm', { orderId: oid })
      } else {
        uni.showToast({ title: resp?.msg || '下单失败', icon: 'none' })
      }
    } catch (e) {
      uni.hideLoading();
      uni.showToast({ title: '下单失败', icon: 'none' })
    }
  })()
  
  // 关闭弹窗
  handleClose()
  
  // 不再触发 confirm 事件，因为已经跳转页面
  // emit("confirm", result);
  // emit("update:selected", result);
  // emit("update:show", false);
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
  // 初始化不选中颜色、内存、租期
  selectedColor.value = null;
  selectedStorage.value = null;
  selectedPeriod.value = null;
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
    
    // 初始化不选中颜色
    if (validated.color !== undefined) selectedColor.value = validated.color;
    else selectedColor.value = null;
    
    // 初始化不选中内存
    if (validated.storage !== undefined) selectedStorage.value = validated.storage;
    else selectedStorage.value = null;
    
    // 初始化不选中租期
    if (validated.period !== undefined) {
      selectedPeriod.value = validated.period;
      updateEndDate();
    } else {
      selectedPeriod.value = null;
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
      // 若已有选中项，按单一 attrId 查询对应SKU
      const initAttr =
        selectedModel.value ||
        selectedColor.value ||
        selectedStorage.value;
      if (initAttr) {
        fetchSkusByAttrId(initAttr);
      } else {
        fetchAllSkus().then(() => {
          updateAvailabilityByPath();
        });
      }
      fetchRentCalculation();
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
  background-color: rgba(0, 0, 0, 0);
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  transition: background-color 0.3s ease;
  
  &.product-selector-mask-active {
    background-color: rgba(0, 0, 0, 0.5);
  }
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
  transform: translateY(100%);
  transition: transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  
  &.product-selector-active {
    transform: translateY(0);
  }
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

.product-selector-finance-item-disabled {
  cursor: default;
  pointer-events: none;
  opacity: 0.6;
}

.product-selector-finance-item-disabled {
  cursor: default;
  pointer-events: none;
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
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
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
 
.product-selector-btn-disabled {
  opacity: 0.5;
  pointer-events: none;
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
.product-selector-footer-btn-disabled {
  background-color: #d7d8da;
  color: #ffffff;
  cursor: not-allowed;
}

/* 租金付款计划弹窗 */
.rent-plan-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: flex-end;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.rent-plan-modal {
  width: 100%;
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;
  position: relative;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.rent-plan-modal-header {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx 32rpx 32rpx;
  position: relative;
  border-bottom: 1rpx solid #F0F0F0;
}

.rent-plan-modal-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.rent-plan-modal-close {
  position: absolute;
  right: 32rpx;
  top: 48rpx;
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #F5F5F5;
  transition: background-color 0.2s;
  cursor: pointer;
}

.rent-plan-modal-close:active {
  background: #E8E8E8;
}

.rent-plan-modal-close-icon {
  font-size: 36rpx;
  color: #333333;
  line-height: 1;
  font-weight: 300;
}

.rent-plan-modal-total {
  text-align: center;
  padding: 40rpx 16rpx 20rpx;
  border-bottom: 1rpx solid #F0F0F0;
}

.rent-plan-modal-total-amount {
  display: block;
  font-size: 56rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 12rpx;
  letter-spacing: 1rpx;
}

.rent-plan-modal-total-label {
  display: block;
  font-size: 26rpx;
  color: #999999;
}

.rent-plan-modal-list {
  padding: 0 32rpx;
  padding-top: 0;
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.rent-plan-modal-list::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}

.rent-plan-modal-item {
  position: relative;
  padding: 32rpx 0;
  min-height: 100rpx;
}

.rent-plan-modal-item-left-container {
  position: absolute;
  left: 0;
  width: 33.33%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 180rpx;
  padding-right: 0;
}

.rent-plan-modal-item-left {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rent-plan-modal-item-label {
  font-size: 30rpx;
  color: #333333;
  font-weight: 400;
  text-align: center;
}

.rent-plan-modal-item-dot-container {
  position: absolute;
  left: 33.33%;
  width: 33.33%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 0;
  padding-right: 120rpx;
}

.rent-plan-modal-item-dot-wrapper {
  width: 44rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.timeline-line {
  width: 2rpx;
  flex: 1;
  background: #EDEDED;
}

.timeline-line.hidden {
  visibility: hidden;
}

.timeline-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #FB6E19;
  margin: 6rpx 0;
  flex-shrink: 0;
  position: relative;
}

.timeline-dot::before {
  content: "";
  position: absolute;
  width: 6rpx;
  height: 6rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.rent-plan-modal-item-right-container {
  position: absolute;
  left: 66.66%;
  width: 33.33%;
  height: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-left: 0;
  padding-right: 200rpx;
  top: 50%;
  transform: translateY(5%);
}

.rent-plan-modal-item-right {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  flex-shrink: 0;
}

.rent-plan-modal-item-amount {
  font-size: 30rpx;
  color: #333333;
  font-weight: 400;
  margin-bottom: 10rpx;
  letter-spacing: 0.5rpx;
  text-align: left;
}

.rent-plan-modal-item-date {
  font-size: 24rpx;
  color: #999999;
  line-height: 1.4;
  text-align: left;
}

.rent-plan-modal-footer {
  padding: 32rpx;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom, 0px));
  border-top: 1rpx solid #F0F0F0;
  background: #ffffff;
}

.rent-plan-modal-btn {
  width: 100%;
  height: 88rpx;
  background: #FF6B35;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: opacity 0.2s;
}

.rent-plan-modal-btn:active {
  opacity: 0.8;
}

.rent-plan-modal-btn-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
}

</style>
