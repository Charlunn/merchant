/**
 * TabBar 角标管理工具
 * 职责：统一管理 TabBar 角标显示
 * 使用者：消息列表、订单列表等需要角标的模块
 */

/**
 * 设置 TabBar 角标
 * @param {number} index TabBar 索引（0-3）
 * @param {string|number} text 角标文本（数字或字符串，空字符串表示清除）
 */
export function setTabBarBadge(index, text) {
  if (typeof text === 'number') {
    text = text > 99 ? '99+' : text.toString()
  }
  
  if (text === '' || text === 0 || text === '0') {
    uni.removeTabBarBadge({ index })
  } else {
    uni.setTabBarBadge({
      index,
      text: String(text)
    })
  }
}

/**
 * 清除 TabBar 角标
 * @param {number} index TabBar 索引
 */
export function removeTabBarBadge(index) {
  uni.removeTabBarBadge({ index })
}
