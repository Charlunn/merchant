<template>
  <view class="profile-page">
    <view class="profile-card">
      <view class="profile-item" @click="editTextField('nickName', '昵称', userInfo.nickName || '')">
        <text class="profile-label">昵称</text>
        <view class="profile-value-wrap">
          <text class="profile-value">{{ userInfo.nickName || '未设置' }}</text>
          <text class="profile-arrow">›</text>
        </view>
      </view>

      <view class="profile-item" @click="editTextField('phonenumber', '手机号', userInfo.phonenumber || '', 'number')">
        <text class="profile-label">手机号</text>
        <view class="profile-value-wrap">
          <text class="profile-value">{{ userInfo.phonenumber || '未设置' }}</text>
          <text class="profile-arrow">›</text>
        </view>
      </view>

      <view class="profile-item" @click="editTextField('email', '邮箱', userInfo.email || '', 'text')">
        <text class="profile-label">邮箱</text>
        <view class="profile-value-wrap">
          <text class="profile-value">{{ userInfo.email || '未设置' }}</text>
          <text class="profile-arrow">›</text>
        </view>
      </view>

      <view class="profile-item" @click="selectSex">
        <text class="profile-label">性别</text>
        <view class="profile-value-wrap">
          <text class="profile-value">{{ sexText }}</text>
          <text class="profile-arrow">›</text>
        </view>
      </view>

      <view class="profile-item profile-item-readonly">
        <text class="profile-label">用户名</text>
        <view class="profile-value-wrap">
          <text class="profile-value">{{ userInfo.userName || userInfo.username || '-' }}</text>
        </view>
      </view>

      <view class="profile-item profile-item-readonly">
        <text class="profile-label">用户ID</text>
        <view class="profile-value-wrap">
          <text class="profile-value">{{ userInfo.userId || userInfo.id || '-' }}</text>
        </view>
      </view>
    </view>

    <button class="refresh-btn" :loading="loading" @click="loadProfile(true)">刷新当前用户信息</button>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useAuthStore } from '@/store/auth'
import { updateUserProfile } from '@/services/user'

const authStore = useAuthStore()
const loading = ref(false)

const userInfo = computed(() => authStore.userInfo || {})

const sexText = computed(() => {
  const sex = String(userInfo.value.sex ?? '0')
  if (sex === '1') return '男'
  if (sex === '2') return '女'
  return '未知'
})

const checkLogin = () => {
  if (authStore.isLoggedIn) return true

  uni.showToast({
    title: '请先登录',
    icon: 'none'
  })
  return false
}

const loadProfile = async (force = false) => {
  if (!checkLogin() || loading.value) return

  loading.value = true
  try {
    await authStore.ensureUserInfo({ force, silent: false })
  } catch (error) {
    uni.showToast({
      title: error?.message || '获取用户信息失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const saveProfilePatch = async (patch) => {
  const resp = await updateUserProfile(patch)
  if (resp?.code && resp.code !== 200) {
    throw new Error(resp.msg || '更新失败')
  }

  authStore.patchUserInfo(patch)
  uni.showToast({
    title: '保存成功',
    icon: 'success'
  })
}

const editTextField = (field, label, value, inputType = 'text') => {
  if (!checkLogin()) return

  uni.navigateTo({
    url: `/pages-sub/user/profile/edit-field?field=${encodeURIComponent(field)}&label=${encodeURIComponent(label)}&value=${encodeURIComponent(value || '')}&inputType=${encodeURIComponent(inputType)}`,
    success: (res) => {
      const eventChannel = res.eventChannel
      eventChannel.on('submit', async ({ field: submitField, value: submitValue }) => {
        if (!submitField) return

        const trimValue = typeof submitValue === 'string' ? submitValue.trim() : submitValue
        const patch = { [submitField]: trimValue }

        try {
          await saveProfilePatch(patch)
        } catch (error) {
          uni.showToast({
            title: error?.message || '保存失败',
            icon: 'none'
          })
        }
      })
    }
  })
}

const selectSex = () => {
  if (!checkLogin()) return

  uni.showActionSheet({
    itemList: ['未知', '男', '女'],
    success: async (res) => {
      const valueMap = ['0', '1', '2']
      const selected = valueMap[res.tapIndex] || '0'

      try {
        await saveProfilePatch({ sex: selected })
      } catch (error) {
        uni.showToast({
          title: error?.message || '保存失败',
          icon: 'none'
        })
      }
    }
  })
}

onShow(() => {
  loadProfile(false)
})
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: 100vh;
  background: #f6f7fb;
  padding: 24rpx;
  box-sizing: border-box;
}

.profile-card {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.profile-item {
  min-height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24rpx;
  border-bottom: 1rpx solid #f0f2f5;
}

.profile-item:last-child {
  border-bottom: none;
}

.profile-label {
  color: #1f2329;
  font-size: 30rpx;
}

.profile-value-wrap {
  display: flex;
  align-items: center;
  gap: 8rpx;
  max-width: 60%;
}

.profile-value {
  color: #6b7280;
  font-size: 28rpx;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-arrow {
  color: #b8bec9;
  font-size: 34rpx;
  line-height: 1;
}

.profile-item-readonly .profile-arrow {
  display: none;
}

.refresh-btn {
  margin-top: 24rpx;
  height: 84rpx;
  border-radius: 42rpx;
  background: #1f82ec;
  color: #fff;
  font-size: 30rpx;
  border: none;
}

.refresh-btn::after {
  border: none;
}
</style>
