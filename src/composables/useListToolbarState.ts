/**
 * 列表工具栏状态管理 composable
 * 职责：统一管理工具栏筛选、排序状态，提供重置、确认等处理方法
 * 使用者：商品列表页、品牌详情页等使用 ProductListToolbar 的页面
 */
import { ref, Ref } from 'vue'

export interface ToolbarState {
    selectedToolbarValues: Ref<{
        price: string
        condition: string
        rental: string
    }>
    filterPriceValues: Ref<{
        dailyRentMin: string
        dailyRentMax: string
        depositMin: string
        depositMax: string
    }>
    filterSelectedValues: Ref<{
        model: string[]
        condition: string[]
        rental: string[]
    }>
    handleToolbarReset: (data: { key: string; resetAll?: boolean }) => void
    handleToolbarConfirm: (data: { key: string; value?: any; values?: any }) => void
    handleFilterOptionChange: (data: { type: string; value: string }) => void
    handleFilterPriceChange: (data: { field: string; value: string }) => void
}

/**
 * 列表工具栏状态管理
 * @returns 工具栏状态和处理函数
 */
export function useListToolbarState(): ToolbarState {
    // 默认选中值
    const selectedToolbarValues = ref({
        price: 'default',
        condition: '',
        rental: ''
    })

    // 筛选面板的价格输入值
    const filterPriceValues = ref({
        dailyRentMin: '',
        dailyRentMax: '',
        depositMin: '',
        depositMax: ''
    })

    // 筛选面板的选中值（支持多选，使用数组）
    const filterSelectedValues = ref({
        model: [],
        condition: [],
        rental: []
    })

    // 工具栏重置回调
    const handleToolbarReset = (data: { key: string; resetAll?: boolean }) => {
        const { key, resetAll } = data

        if (key === 'filter' && resetAll) {
            // 重置所有筛选值（清空数组）
            filterSelectedValues.value = {
                model: [],
                condition: [],
                rental: []
            }
            filterPriceValues.value = {
                dailyRentMin: '',
                dailyRentMax: '',
                depositMin: '',
                depositMax: ''
            }
        } else {
            selectedToolbarValues.value[key] = ''
        }
    }

    // 工具栏确定回调
    const handleToolbarConfirm = (data: { key: string; value?: any; values?: any }) => {
        const { key, value, values } = data

        if (key === 'filter') {
            // 筛选面板确定
            // TODO: 根据筛选条件更新商品列表（由页面层实现）
        } else {
            // 其他面板确定
            // TODO: 处理其他面板确定逻辑（由页面层实现）
        }
    }

    // 筛选选项变化（支持多选，切换选中状态）
    const handleFilterOptionChange = (data: { type: string; value: string }) => {
        const { type, value } = data
        const currentValues = filterSelectedValues.value[type] || []

        // 如果已选中，则移除；如果未选中，则添加
        const index = currentValues.indexOf(value)
        if (index > -1) {
            // 已选中，移除
            filterSelectedValues.value[type] = currentValues.filter(v => v !== value)
        } else {
            // 未选中，添加
            filterSelectedValues.value[type] = [...currentValues, value]
        }
    }

    // 筛选价格变化
    const handleFilterPriceChange = (data: { field: string; value: string }) => {
        const { field, value } = data
        filterPriceValues.value[field] = value
    }

    return {
        selectedToolbarValues,
        filterPriceValues,
        filterSelectedValues,
        handleToolbarReset,
        handleToolbarConfirm,
        handleFilterOptionChange,
        handleFilterPriceChange
    }
}
