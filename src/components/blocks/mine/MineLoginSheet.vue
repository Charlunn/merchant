/**
 * 我的页面登录弹窗组件
 * 职责：提供底部半屏登录弹窗，支持微信一键登录
 * 使用者：我的页面相关组件
 */
<template>
  <view v-show="show" class="mine-login-sheet" @click="handleMaskClick">
    <view class="mine-login-sheet-mask" @click="handleMaskClick"></view>
    <view class="mine-login-sheet-content" @click.stop>
      <view class="mine-login-sheet-header">
        <text class="mine-login-sheet-title">{{ step === 'phone' ? '登录后体验完整功能' : '获取你的昵称、头像和权限' }}</text>
        <text class="mine-login-sheet-close" @click="handleClose">×</text>
      </view>
      
      <!-- 第一阶段：手机号登录 -->
      <view v-if="step === 'phone'" class="mine-login-sheet-body">
        <button 
          class="mine-login-sheet-btn mine-login-sheet-btn-primary" 
          open-type="getPhoneNumber"
          @getphonenumber="handlePhoneLoginTap"
          :loading="loading"
        >
          一键登录
        </button>
        <button 
          class="mine-login-sheet-btn mine-login-sheet-btn-secondary" 
          @click="handleCancel"
        >
          先逛逛
        </button>
      </view>
      
      <!-- 第二阶段：资料完善 -->
      <view v-if="step === 'profile'" class="mine-login-sheet-body">
        <view class="profile-form">
          <!-- 头像选择 -->
          <view class="profile-avatar-section">
            <text class="profile-label">头像</text>
            <view class="profile-avatar-wrapper">
              <image 
                v-if="profileAvatarUrl || profileAvatarLocal" 
                :src="profileAvatarUrl || profileAvatarLocal" 
                class="profile-avatar"
                mode="aspectFill"
              />
              <view v-else class="profile-avatar-placeholder">点击选择</view>
              <button 
                class="profile-avatar-btn" 
                open-type="chooseAvatar"
                @chooseavatar="handleChooseAvatar"
              ></button>
            </view>
          </view>
          
          <!-- 昵称输入 -->
          <view class="profile-nickname-section">
            <text class="profile-label">昵称<text class="required">*</text></text>
            <input 
              v-model="profileNickname" 
              class="profile-nickname-input" 
              placeholder="请输入昵称"
              maxlength="20"
            />
          </view>
          
          <!-- 操作按钮 -->
          <view class="profile-actions">
            <button 
              class="mine-login-sheet-btn mine-login-sheet-btn-secondary" 
              @click="handleCancelProfile"
            >
              拒绝
            </button>
            <button 
              class="mine-login-sheet-btn mine-login-sheet-btn-primary" 
              @click="handleConfirmProfile"
              :loading="profileLoading"
            >
              允许
            </button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useAuthStore } from '@/store/auth'
import { wxMiniLogin, wxMiniLoginBody, parseWxLoginResp } from '@/services/auth'
import { updateUserProfile } from '@/services/user'
import { getEnvConfig } from '@/config/env'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'update:show', 'success', 'cancel'])

const authStore = useAuthStore()
const loading = ref(false)
const profileLoading = ref(false)

// 状态机：'phone' | 'profile'
const step = ref('phone')

// 资料完善字段
const profileNickname = ref('')
const profileAvatarLocal = ref('') // chooseAvatar 本地临时路径
const profileAvatarUrl = ref('')   // 上传后 URL

// 兼容 v-model:show 和 v-model:modelValue
const show = computed(() => props.show || props.modelValue)

const handleMaskClick = () => {
  handleClose()
}

const handleClose = () => {
  emit('update:show', false)
  emit('update:modelValue', false)
}

const handleCancel = () => {
  emit('cancel')
  handleClose()
}

/**
 * 拒绝资料完善：如果昵称未填，提示必填；否则关闭弹窗
 */
const handleCancelProfile = () => {
  const nickname = profileNickname.value.trim()
  if (!nickname) {
    uni.showToast({
      title: '昵称必填',
      icon: 'none',
      duration: 2000
    })
    return
  }
  // 如果昵称已填，允许跳过（按产品要求）
  handleClose()
}

/**
 * 选择头像：使用微信 chooseAvatar
 */
const handleChooseAvatar = async (e) => {
  // #ifdef MP-WEIXIN
  const avatarUrl = e?.detail?.avatarUrl || ''
  if (!avatarUrl) {
    if (import.meta.env.DEV) {
      console.warn(`[login] chooseAvatar: avatarUrl is empty`)
    }
    return
  }
  
  profileAvatarLocal.value = avatarUrl
  
  if (import.meta.env.DEV) {
    console.log(`[login] chooseAvatar: local path=${avatarUrl.substring(0, 50)}...`)
  }
  
  // 上传头像到后端
  try {
    profileLoading.value = true
    const envConfig = getEnvConfig()
    const uploadUrl = `${envConfig.baseURL}/api/user/upload-avatar`
    
    const uploadRes = await new Promise((resolve, reject) => {
      uni.uploadFile({
        url: uploadUrl,
        filePath: avatarUrl,
        name: 'file',
        header: {
          'Authorization': `Bearer ${authStore.token}`
        },
        success: resolve,
        fail: reject
      })
    })
    
    // 解析后端返回的 URL（按你们接口结构适配）
    let data = {}
    try {
      data = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data
    } catch (e) {
      data = uploadRes.data || {}
    }
    
    profileAvatarUrl.value = data.url || data.data?.url || data.avatarUrl || ''
    
    if (import.meta.env.DEV) {
      console.log(`[login] uploadAvatar success: url=${profileAvatarUrl.value}`)
    }
    
    if (!profileAvatarUrl.value) {
      uni.showToast({
        title: '头像上传失败',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error(`[login] uploadAvatar error:`, error)
    }
    uni.showToast({
      title: '头像上传失败，请重试',
      icon: 'none',
      duration: 2000
    })
  } finally {
    profileLoading.value = false
  }
  // #endif
}

/**
 * 确认提交资料：昵称必填，头像可选
 */
const handleConfirmProfile = async () => {
  const nickname = profileNickname.value.trim()
  if (!nickname) {
    uni.showToast({
      title: '昵称必填',
      icon: 'none',
      duration: 2000
    })
    return
  }
  
  try {
    profileLoading.value = true
    
    // 调用后端更新资料接口
    const updateData = {
      nickname: nickname
    }
    
    // 如果有上传的头像 URL，添加到更新数据
    if (profileAvatarUrl.value) {
      updateData.avatarUrl = profileAvatarUrl.value
    }
    
    if (import.meta.env.DEV) {
      console.log(`[login] updateProfile:`, updateData)
    }
    
    const response = await updateUserProfile(updateData)
    
    if (import.meta.env.DEV) {
      console.log(`[login] updateProfile response:`, response)
    }
    
    // 更新 store 中的用户信息
    authStore.setUserInfo({
      ...authStore.userInfo,
      nickname: nickname,
      avatarUrl: profileAvatarUrl.value || authStore.userInfo?.avatarUrl || ''
    })
    
    // 触发成功事件并关闭弹窗
    emit('success')
    handleClose()
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error(`[login] updateProfile error:`, error)
    }
    uni.showToast({
      title: error.message || '资料更新失败，请重试',
      icon: 'none',
      duration: 2000
    })
  } finally {
    profileLoading.value = false
  }
}

// Token 提取函数（遍历常见路径）
const extractToken = (response) => {
  const paths = [
    { path: 'data.token', value: response.data?.token },
    { path: 'data.saToken', value: response.data?.saToken },
    { path: 'data.accessToken', value: response.data?.accessToken },
    { path: 'data.access_token', value: response.data?.access_token },
    { path: 'token', value: response.token },
    { path: 'data.data.token', value: response.data?.data?.token }
  ]
  
  for (const { path, value } of paths) {
    if (value && typeof value === 'string' && value.length > 0) {
      return { token: value, hitPath: path }
    }
  }
  
  return { token: null, hitPath: 'none' }
}

// Token 预览函数（只显示前 10-16 位）
const previewToken = (token) => {
  if (!token) return 'null'
  return token.length > 16 ? token.substring(0, 16) + '...' : token
}




/**
 * 手机号登录：一键登录 + 获取手机号
 * 使用 getPhoneNumber 按钮授权，天然符合用户手势要求
 */
const handlePhoneLoginTap = async (e) => {
  // H5 环境不支持
  // #ifndef MP-WEIXIN
  uni.showToast({
    title: '请在微信小程序中使用微信登录',
    icon: 'none',
    duration: 2000
  })



  return
  // #endif

  // #ifdef MP-WEIXIN
  if (loading.value) return
  
  // 全局锁检查
  if (authStore.loginInFlight) return
  authStore.setLoginInFlight(true)
  loading.value = true

  try {
    // 1. 从 e.detail 读取手机号凭证
    const detail = e.detail || {}
    // getPhoneNumber 返回：encryptedData 和 iv（用于解密手机号）
    const phoneEncryptedData = detail.encryptedData || ''
    const phoneIv = detail.iv || ''

    // 2. 校验：如果用户拒绝授权（encryptedData/iv 为空）
    if (!phoneEncryptedData || !phoneIv) {
      loading.value = false
      authStore.setLoginInFlight(false)
      uni.showToast({
        title: '未授权手机号',
        icon: 'none',
        duration: 2000
      })
      return
    }

    if (import.meta.env.DEV) {
      console.log(`[login] getPhoneNumber: phoneEncryptedData.length=${phoneEncryptedData.length} phoneIv.length=${phoneIv.length}`)
    }

    // 3. 调用 uni.login 获取 loginCode（必须）
    let loginCode = ''
    try {
      const loginRes = await new Promise((resolve, reject) => {
        uni.login({
          provider: 'weixin',
          success: resolve,
          fail: reject
        })
      })
      
      if (loginRes.code) {
        loginCode = loginRes.code
        if (import.meta.env.DEV) {
          console.log(`[login] uni.login code=${loginCode.substring(0, 10)}...`)
        }
      } else {
        throw new Error('获取登录凭证失败')
      }
    } catch (loginError) {
      loading.value = false
      authStore.setLoginInFlight(false)
      uni.showToast({
        title: '获取登录凭证失败，请重试',
        icon: 'none',
        duration: 2000
      })
      return
    }

    // 4. 构建请求体（只传手机号相关字段，不传 userInfo）
    // 后端需要：code, phoneEncryptedData, phoneIv
    if (import.meta.env.DEV) {
      console.log(`[login] calling wxMiniLoginBody with loginCode=${loginCode.substring(0, 10)}...`)
      console.log(`[login] phoneEncryptedData.length=${phoneEncryptedData.length} phoneIv.length=${phoneIv.length}`)
    }

    // 构建请求体（只传手机号相关字段）
    const body = {
      code: loginCode,
      phoneEncryptedData: phoneEncryptedData,
      phoneIv: phoneIv
    }

    const response = await wxMiniLoginBody(body)

    if (import.meta.env.DEV) {
      console.log(`[login] response=`, response)
    }
    
    // ✅ 全量打印 resp.data 确认字段结构
    console.log('[login] resp.data 全量 =>', JSON.stringify(response.data, null, 2))

    // 5. 处理响应：提取 token 并存储，切换到资料完善步骤
    if (response.code === 200) {
      // 使用统一解析函数
      const { token, userInfo } = parseWxLoginResp(response)
      
      // 1) 先写 token
      if (token) {
        authStore.setToken(token)
        
        // 验证 store 和 storage 是否都写入成功
        if (import.meta.env.DEV) {
          const storeToken = authStore.token
          const storageToken = uni.getStorageSync('token')
          console.log(`[login] authStore.token(afterSet)=${previewToken(storeToken)}`)
          console.log(`[login] storage token(afterSet)=${previewToken(storageToken)}`)
        }
      }
      
      // 2) 再写 userInfo（保留原 userInfo 其它字段）
      authStore.setUserInfo({
        ...(authStore.userInfo || {}),
        ...userInfo
      })
      
      // 3) 等待 DOM 更新
      await nextTick()
      
      // 4) 登录成功，切换到资料完善步骤（不关闭弹窗）
      step.value = 'profile'
      
      // 输出定性测试矩阵结论（仅 DEV）
      if (import.meta.env.DEV) {
        const responseCode = response.code
        const responseMsg = response.msg || 'N/A'
        const storeTokenOk = !!authStore.token
        const storageTokenOk = !!uni.getStorageSync('token')
        const hasPhoneEncryptedData = !!phoneEncryptedData
        const hasPhoneIv = !!phoneIv
        
        console.log(`\n========== [登录定性测试矩阵] ==========`)
        console.log(`模式: phone-login`)
        console.log(`手机号授权: phoneEncryptedData=${hasPhoneEncryptedData ? 'YES' : 'NO'} phoneIv=${hasPhoneIv ? 'YES' : 'NO'}`)
        console.log(`请求状态: statusCode=200 (从response.code=${responseCode}推断，实际statusCode见request日志)`)
        console.log(`响应: response.code=${responseCode} msg=${responseMsg}`)
        console.log(`Token提取: hitPath=${hitPath} tokenPreview=${previewToken(token)}`)
        console.log(`存储验证: store=${storeTokenOk ? 'OK' : 'FAIL'} storage=${storageTokenOk ? 'OK' : 'FAIL'}`)
        console.log(`========================================\n`)
      }
      
      // 不关闭弹窗，等待用户完善资料（已在前面切换到 profile 步骤）
    } else {
      // 登录失败，显示后端返回的错误信息
      uni.showToast({
        title: response.msg || '登录失败，请重试',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error(`[login] phone login error:`, error)
    }
    uni.showToast({
      title: error.message || '登录失败，请重试',
      icon: 'none',
      duration: 2000
    })
  } finally {
    loading.value = false
    authStore.setLoginInFlight(false)
  }
  // #endif
}

/**
 * 微信登录：tap 手势触发，第一行同步调用 wx.getUserProfile
 * 关键：getUserProfile 必须在 tap handler 的第一段同步动作中调用
 * @deprecated 已改为使用 getPhoneNumber 方式，保留此方法作为备用
 */
const onTapWeixinAuthorize = () => {
  // H5 环境不支持
  // #ifndef MP-WEIXIN
  uni.showToast({
    title: '请在微信小程序中使用微信登录',
    icon: 'none',
    duration: 2000
  })
  return
  // #endif

  // #ifdef MP-WEIXIN
  if (loading.value) return
  loading.value = true

  // 排错期间开关：code-only 模式（仅传 code，跳过 getUserProfile）
  // 方案1：通过 env 配置（推荐）
  const codeOnly = import.meta.env.DEV && import.meta.env.VITE_LOGIN_CODE_ONLY === 'true'
  // 方案2：通过 storage 配置（备选，如果 env 不生效）
  // const codeOnly = import.meta.env.DEV && uni.getStorageSync('debug_login_code_only') === '1'

  // 排错期间：code-only 模式跳过 getUserProfile，直接走登录流程
  if (codeOnly) {
    if (import.meta.env.DEV) {
      console.log(`[login] mode=code-only (跳过 getUserProfile)`)
    }
    // 直接执行登录流程（不调用 getUserProfile）
    handleLoginFlow({ codeOnly, encryptedData: '', iv: '', userInfo: null })
    return
  }

  // 关键修复：getUserProfile 必须在 tap handler 的第一段同步动作中调用
  // 不能先 await uni.login，不能先执行其他异步操作
  try {
    wx.getUserProfile({
      desc: '用于完善资料',
      success: (profileRes) => {
        // getUserProfile 成功，在 success 回调中继续执行登录流程
        if (profileRes.encryptedData && profileRes.iv) {
          const encryptedData = profileRes.encryptedData
          const iv = profileRes.iv
          const userInfo = profileRes.userInfo
          
          if (import.meta.env.DEV) {
            console.log(`[login] getUserProfile success: encryptedData.length=${encryptedData.length} iv.length=${iv.length}`)
          }
          
          // 在 success 回调中执行后续登录流程
          handleLoginFlow({ codeOnly: false, encryptedData, iv, userInfo })
        } else {
          // encryptedData/iv 缺失，fallback 到 code-only
          if (import.meta.env.DEV) {
            console.log(`[login] fallback to code-only mode (encryptedData/iv missing)`)
          }
          handleLoginFlow({ codeOnly: false, encryptedData: '', iv: '', userInfo: null })
        }
      },
      fail: (profileError) => {
        // 排错期间日志
        if (import.meta.env.DEV) {
          console.warn(`[login] getUserProfile failed:`, profileError)
        }
        
        // Step 4: 针对特定 errMsg 做兜底
        const errMsg = profileError.errMsg || profileError.message || ''
        if (errMsg.includes('can only be invoked by user TAP gesture')) {
          if (import.meta.env.DEV) {
            console.log(`[login] getUserProfile blocked: not a TAP gesture`)
          }
          // 直接走 code-only fallback，避免用户卡死
          handleLoginFlow({ codeOnly: false, encryptedData: '', iv: '', userInfo: null })
          return
        }
        
        // 用户拒绝授权或其他错误，fallback 到 code-only 登录
        if (import.meta.env.DEV) {
          console.log(`[login] getUserProfile rejected, fallback to code-only mode`)
        }
        // 不弹 modal，只 toast 提示（更干净）
        uni.showToast({
          title: '已使用 code-only 模式登录',
          icon: 'none',
          duration: 2000
        })
        handleLoginFlow({ codeOnly: false, encryptedData: '', iv: '', userInfo: null })
      }
    })
  } catch (error) {
    // 同步调用 getUserProfile 时的异常
    if (import.meta.env.DEV) {
      console.error(`[login] getUserProfile sync error:`, error)
    }
    loading.value = false
    uni.showToast({
      title: '登录失败，请重试',
      icon: 'none',
      duration: 2000
    })
  }
  // #endif
}

/**
 * 执行登录流程：获取 code，调用后端接口，处理响应
 * 在 getUserProfile.success 回调中调用，确保 userProfile 由 TAP 触发
 */
const handleLoginFlow = async ({ codeOnly, encryptedData, iv, userInfo }) => {
  // #ifdef MP-WEIXIN
  try {
    // 1. 获取 code（uni.login）
    let code = ''
    try {
      const loginRes = await new Promise((resolve, reject) => {
        uni.login({
          provider: 'weixin',
          success: resolve,
          fail: reject
        })
      })
      
      if (loginRes.code) {
        code = loginRes.code
        if (import.meta.env.DEV) {
          console.log(`[login] uni.login code=${code.substring(0, 10)}...`)
        }
      } else {
        throw new Error('获取登录凭证失败')
      }
    } catch (loginError) {
      uni.showToast({
        title: '获取登录凭证失败，请重试',
        icon: 'none',
        duration: 2000
      })
      loading.value = false
      return
    }

    // 2. 调用后端登录接口
    if (import.meta.env.DEV) {
      console.log(`[login] calling wxMiniLogin with code=${code.substring(0, 10)}...`)
    }
    
    // 排错期间：code-only 模式只传 code（或 fallback 到 code-only）
    const useCodeOnly = codeOnly || (!encryptedData || !iv)
    const response = await wxMiniLogin(
      useCodeOnly 
        ? { code }
        : { code, encryptedData, iv }
    )

    if (import.meta.env.DEV) {
      console.log(`[login] response=`, response)
    }

    // 3. 处理响应
    if (response.code === 200) {
      // 登录成功
      const { openid, unionid } = response.data || {}
      
      // 存储 openid、unionid 和用户信息到 userInfo
      const finalUserInfo = {
        ...userInfo,
        openid: openid || '',
        unionid: unionid || ''
      }
      authStore.setUserInfo(finalUserInfo)

      // C4.1: 使用 extractToken 提取 token 并记录证据
      const { token, hitPath } = extractToken(response)
      
      if (import.meta.env.DEV) {
        console.log(`[login] tokenHitPath=${hitPath} tokenPreview=${previewToken(token)}`)
      }
      
      if (token) {
        authStore.setToken(token)
        
        // C4.2: 验证 store 和 storage 是否都写入成功
        if (import.meta.env.DEV) {
          const storeToken = authStore.token
          const storageToken = uni.getStorageSync('token')
          console.log(`[login] authStore.token(afterSet)=${previewToken(storeToken)}`)
          console.log(`[login] storage token(afterSet)=${previewToken(storageToken)}`)
        }
      } else {
        if (import.meta.env.DEV) {
          console.warn(`[login] ⚠️ response.code===200 but tokenHitPath=none, backend did not return token`)
        }
      }

      // D1: 输出定性测试矩阵结论（仅 DEV）
      if (import.meta.env.DEV) {
        const mode = useCodeOnly ? 'code-only' : 'with-profile'
        const responseCode = response.code
        const responseMsg = response.msg || 'N/A'
        const storeTokenOk = !!authStore.token
        const storageTokenOk = !!uni.getStorageSync('token')
        const encryptedDataLen = encryptedData ? encryptedData.length : 0
        const ivLen = iv ? iv.length : 0
        
        console.log(`\n========== [登录定性测试矩阵] ==========`)
        console.log(`模式: ${mode}`)
        if (mode === 'code-only') {
          console.log(`请求状态: statusCode=200 (从response.code=${responseCode}推断，实际statusCode见request日志)`)
          console.log(`响应: response.code=${responseCode} msg=${responseMsg}`)
          console.log(`Token提取: hitPath=${hitPath} tokenPreview=${previewToken(token)}`)
          console.log(`存储验证: store=${storeTokenOk ? 'OK' : 'FAIL'} storage=${storageTokenOk ? 'OK' : 'FAIL'}`)
        } else {
          console.log(`getUserProfile: encryptedData.length=${encryptedDataLen} iv.length=${ivLen}`)
          console.log(`请求状态: statusCode=200 (从response.code=${responseCode}推断，实际statusCode见request日志)`)
          console.log(`Token提取: hitPath=${hitPath} tokenPreview=${previewToken(token)}`)
        }
        console.log(`========================================\n`)
      }
      
      // 触发成功事件并关闭弹窗
      emit('success')
      handleClose()
    } else {
      // 登录失败，显示后端返回的错误信息
      uni.showToast({
        title: response.msg || '登录失败，请重试',
        icon: 'none',
        duration: 2000
      })
    }
  } catch (error) {
    uni.showToast({
      title: error.message || '登录失败，请重试',
      icon: 'none',
      duration: 2000
    })
  } finally {
    loading.value = false
  }
  // #endif
}
</script>

<style lang="scss" scoped>
.mine-login-sheet {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  animation: fadeIn 0.3s ease;
}

.mine-login-sheet-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  animation: fadeIn 0.3s ease;
}

.mine-login-sheet-content {
  position: relative;
  width: 100%;
  background-color: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  padding: 48rpx 32rpx;
  padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
  animation: slideUp 0.3s ease;
  z-index: 1;
}

.mine-login-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 48rpx;
}

.mine-login-sheet-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.mine-login-sheet-close {
  font-size: 48rpx;
  color: #999999;
  line-height: 1;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  
  &:active {
    opacity: 0.6;
  }
}

.mine-login-sheet-body {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.mine-login-sheet-btn {
  width: 100%;
  height: 96rpx;
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &::after {
    border: none;
  }
}

.mine-login-sheet-btn-primary {
  background: linear-gradient(135deg, #ff8c42 0%, #ff6b35 100%);
  color: #ffffff;
  
  &:active {
    opacity: 0.8;
  }
}

.mine-login-sheet-btn-secondary {
  background-color: #f5f5f5;
  color: #666666;
  
  &:active {
    background-color: #eeeeee;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

/* 资料完善表单样式 */
.profile-form {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.profile-avatar-section,
.profile-nickname-section {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.profile-label {
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
}

.profile-label .required {
  color: #ff6b35;
  margin-left: 4rpx;
}

.profile-avatar-wrapper {
  position: relative;
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  overflow: hidden;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.profile-avatar-placeholder {
  font-size: 24rpx;
  color: #999999;
}

.profile-avatar-btn {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  border: none;
  padding: 0;
  margin: 0;
  
  &::after {
    border: none;
  }
}

.profile-nickname-input {
  width: 100%;
  height: 88rpx;
  padding: 0 24rpx;
  border: 2rpx solid #e5e5e5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #333333;
  background-color: #ffffff;
  
  &:focus {
    border-color: #ff6b35;
  }
}

.profile-actions {
  display: flex;
  gap: 24rpx;
  margin-top: 16rpx;
}

.profile-actions .mine-login-sheet-btn {
  flex: 1;
}
</style>
