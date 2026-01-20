/**
 * 权限管理封装
 * 职责：封装权限申请、权限设置等能力（主要用于小程序环境）
 * 使用者：需要权限的业务代码（定位、相机等）
 */

/**
 * 确保权限已授权
 * @param {string} scope 权限 scope（如 'scope.userLocation'）
 * @returns {Promise<boolean>} 是否授权成功
 */
export function ensurePermission(scope) {
  return new Promise((resolve, reject) => {
    // #ifdef H5
    // H5 环境直接返回 true（浏览器权限由浏览器弹窗处理）
    resolve(true)
    // #endif
    
    // #ifdef MP-WEIXIN
    uni.getSetting({
      success: (res) => {
        if (res.authSetting[scope] === true) {
          // 已授权
          resolve(true)
        } else if (res.authSetting[scope] === false) {
          // 已拒绝，引导用户去设置
          uni.showModal({
            title: '需要授权',
            content: '需要您的授权才能使用此功能',
            confirmText: '去设置',
            success: (modalRes) => {
              if (modalRes.confirm) {
                openSetting().then(resolve).catch(reject)
              } else {
                reject(new Error('用户拒绝授权'))
              }
            }
          })
        } else {
          // 未询问过，主动授权
          uni.authorize({
            scope: scope,
            success: () => {
              resolve(true)
            },
            fail: () => {
              reject(new Error('授权失败'))
            }
          })
        }
      },
      fail: reject
    })
    // #endif
    
    // #ifndef H5 || MP-WEIXIN
    // 其他环境默认返回 true
    resolve(true)
    // #endif
  })
}

/**
 * 打开设置页面
 * @returns {Promise<boolean>}
 */
export function openSetting() {
  return new Promise((resolve, reject) => {
    // #ifdef H5
    resolve(true)
    // #endif
    
    // #ifdef MP-WEIXIN
    uni.openSetting({
      success: (res) => {
        resolve(res.authSetting)
      },
      fail: reject
    })
    // #endif
    
    // #ifndef H5 || MP-WEIXIN
    resolve(true)
    // #endif
  })
}
