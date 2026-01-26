<template>
  <view class="notification-detail">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-bar-inner">
        <view class="nav-bar-back" @click="handleBack">
          <text class="nav-bar-back-icon">‹</text>
        </view>
        <text class="nav-bar-title">通知详情</text>
        <view class="nav-bar-placeholder"></view>
      </view>
    </view>

    <!-- 内容区域 -->
    <scroll-view scroll-y class="content-area">
      <view class="article">
        <view class="article-header">
          <text class="article-title">用户服务协议及隐私政策</text>
          <text class="article-time">2026-01-15 10:40</text>
        </view>
        
        <view class="article-content">
          <view class="section">
            <text class="section-title">一、隐私政策</text>
            <view class="subsection">
              <text class="subsection-title">（一）引言</text>
              <text class="paragraph">
                本隐私政策旨在向您说明我们如何收集、使用、存储、保护您的个人信息，以及您享有的与个人信息相关的权利。您使用我们的服务，即表示您同意我们按照本隐私政策处理您的个人信息。我们将严格遵守《中华人民共和国个人信息保护法》《中华人民共和国网络安全法》等相关法律法规，切实保障您的信息安全与合法权益。
              </text>
            </view>
            
            <view class="subsection">
              <text class="subsection-title">（二）信息收集范围及方式</text>
              <view class="list-item">
                <text class="list-title">1. 必要收集的信息</text>
                <text class="paragraph">
                  为保障服务正常提供，我们将收集您的基础必要信息，包括但不限于：注册及登录时提供的手机号码、电子邮箱、用户名及密码；使用服务过程中产生的设备信息（如设备型号、操作系统版本、唯一设备标识符）、网络信息（如IP地址、网络运营商）、服务使用记录（如操作日志、访问时间）。
                </text>
              </view>
              <view class="list-item">
                <text class="list-title">2. 自愿提供的信息</text>
                <text class="paragraph">
                  您在使用个性化服务、参与活动或反馈问题时，可自愿提供额外信息，如个人头像、昵称、兴趣偏好、联系方式等。此类信息您有权选择不提供，不会影响基础服务的使用。
                </text>
              </view>
              <view class="list-item">
                <text class="list-title">3. 收集方式</text>
                <text class="paragraph">
                  信息收集方式包括：您主动填写或提交的信息；服务运行过程中自动采集的信息；从合法合规的第三方合作伙伴处获取的信息（我们将确保第三方已获得您的授权，并对信息来源进行核验）。
                </text>
              </view>
            </view>
            
            <view class="subsection">
              <text class="subsection-title">（三）信息使用目的</text>
              <view class="list-item">
                <text class="list-title">1. 为您提供、维护和优化服务，确保服务稳定运行，解决服务故障；</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const statusBarHeight = ref(0)

const handleBack = () => {
  uni.navigateBack()
}

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})
</script>

<style lang="scss" scoped>
.notification-detail {
  min-height: 100vh;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
}

/* 导航栏 */
.nav-bar {
  background-color: #fff;
  border-bottom: 1px solid #f2f3f5;
  flex-shrink: 0;
}
.nav-bar-inner {
  height: 44px; /* 标准导航栏高度 */
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  position: relative;
}
.nav-bar-back { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }
.nav-bar-back-icon { font-size: 32px; font-weight: 300; line-height: 1; }
.back-arrow {
  width: 12px;
  height: 12px;
  border-left: 2px solid #333333;
  border-bottom: 2px solid #333333;
  transform: rotate(45deg);
}
.nav-bar-title { font-size: 17px; font-weight: 700; }
.nav-bar-placeholder { width: 44px; }

.content-area {
  background-color: #ffffff;
  flex: 1;
}

.article {
  padding: 20px 16px 40px;
  
  &-header {
    margin-bottom: 24px;
  }
  
  &-title {
    display: block;
    font-size: 20px;
    font-weight: 600;
    color: #323233;
    margin-bottom: 12px;
    line-height: 1.4;
  }
  
  &-time {
    font-size: 14px;
    color: #969799;
  }
  
  &-content {
    font-size: 15px;
    color: #323233;
    line-height: 1.6;
    text-align: justify;
  }
}

.section {
  margin-bottom: 20px;
  
  &-title {
    display: block;
    font-weight: 600;
    margin-bottom: 12px;
    font-size: 16px;
  }
}

.subsection {
  margin-bottom: 16px;
  
  &-title {
    display: block;
    font-weight: 600;
    margin-bottom: 8px;
    color: #323233;
  }
}

.list-item {
  margin-bottom: 12px;
}

.list-title {
  display: block;
  font-weight: 600;
  margin-bottom: 4px;
}

.paragraph {
  display: block;
  color: #646566;
  margin-bottom: 8px;
}
</style>
