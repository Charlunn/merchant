/**
 * 会话列表区块组件
 * 职责：展示会话列表
 * 使用者：消息页面
 */
<template>
  <view class="conversation-list-block">
    <ConversationItem
      v-for="conversation in conversations"
      :key="conversation.id"
      :conversation="conversation"
    />
    <Empty v-if="!loading && conversations.length === 0" text="暂无消息" />
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import ConversationItem from '@/components/business/ConversationItem.vue'
import Empty from '@/components/ui/Empty.vue'
import { getConversationList } from '@/services/chat'

const conversations = ref([])
const loading = ref(false)

const loadConversations = async () => {
  loading.value = true
  try {
    // TODO: 替换为真实 API 调用
    // const data = await getConversationList()
    conversations.value = []
  } catch (error) {
    console.error('加载会话列表失败', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadConversations()
})
</script>

<style lang="scss" scoped>
.conversation-list-block {
  background-color: var(--c-bg-secondary, #f7f8fa);
  min-height: 100vh;
}
</style>
