/**
 * 适配层统一入口
 * 职责：初始化设备适配（设备信息、安全区域、响应式、平台标记），设置 CSS 变量和 store
 * 使用者：App.vue
 */
import { readDeviceInfo } from './device'
import { computeSafeAreaVars } from './safeArea'
import { computeResponsiveVars } from './responsive'
import { computePlatformFlags } from './platform'
import { useDeviceStore } from '@/store/device'

/**
 * 初始化适配层
 * @param {Object} options
 * @param {Function} options.setCssVars 设置 CSS 变量的函数
 * @param {Function} options.setRootClass 设置根元素 class 的函数
 * @param {Function} options.setStoreDevice 设置 store 的函数（可选）
 */
export async function initAdapt({ setCssVars, setRootClass, setStoreDevice }) {
  try {
    // 1. 读取设备信息
    const deviceInfo = await readDeviceInfo()
    
    // 2. 计算安全区域变量
    const safeAreaVars = computeSafeAreaVars(deviceInfo)
    
    // 3. 计算响应式变量
    const { vars: responsiveVars, breakpoint, gridCols } = computeResponsiveVars(deviceInfo)
    
    // 4. 计算平台标记
    const { rootClass, platform } = await computePlatformFlags()
    
    // 5. 合并所有 CSS 变量
    const allVars = {
      ...safeAreaVars,
      ...responsiveVars
    }
    
    // 6. 设置 CSS 变量
    if (setCssVars) {
      setCssVars(allVars)
    }
    
    // 7. 设置根元素 class
    if (setRootClass) {
      setRootClass(rootClass)
    }
    
    // 8. 设置 store
    const deviceStore = useDeviceStore()
    deviceStore.setDeviceInfo(deviceInfo)
    deviceStore.setBreakpoint(breakpoint)
    deviceStore.setGridCols(gridCols)
    deviceStore.setSafeAreaInsets({
      top: parseInt(safeAreaVars['--safe-top']) || 0,
      right: parseInt(safeAreaVars['--safe-right']) || 0,
      bottom: parseInt(safeAreaVars['--safe-bottom']) || 0,
      left: parseInt(safeAreaVars['--safe-left']) || 0
    })
    deviceStore.setPlatform(platform)
    
  } catch (error) {
    console.error('适配层初始化失败', error)
  }
}
