<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'

defineOptions({
  name: 'SalaryList'
})

const iframeUrl = ref('')
const loading = ref(true)
const error = ref('')
const expiresAt = ref<number | null>(null)
const refreshTimer = ref<number | null>(null)

// node服接口（弃用）
const METABASE_SITE_NODE_URL = 'https://kiti-web-node.4dim.ai'
// Java服接口
const METABASE_SITE_JAVA_URL =
  'https://operation-manage.test.4dim.ai/kiti-newadmin/api/metabase'

const route = useRoute()
const dashboardId = computed(() => {
  const metaAny = route.meta as any

  return metaAny?.dashboardId as string
})

// 生成嵌入URL - 使用后端API获取JWT token
const generateEmbedUrl = async () => {
  try {
    const response = await fetch(
      `${METABASE_SITE_JAVA_URL}/iframe?dashboard=${dashboardId.value}`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      }
    )
    const result = await response.json()

    if (result.success && result.data?.iframeUrl) {
      iframeUrl.value = result.data.iframeUrl
      expiresAt.value =
        result.data?.expiresAt ??
        (result.data?.expiresIn
          ? Date.now() + Number(result.data.expiresIn)
          : null)
      if (refreshTimer.value) {
        clearTimeout(refreshTimer.value)
        refreshTimer.value = null
      }
      if (expiresAt.value) {
        const delay = Math.max(expiresAt.value - Date.now() - 5000, 0)

        refreshTimer.value = window.setTimeout(() => {
          generateEmbedUrl()
        }, delay)
      }
      loading.value = false
    } else {
      error.value = '加载失败，请稍后重试'
      loading.value = false
    }
  } catch (err) {
    console.error('生成Metabase嵌入URL失败:', err)
    error.value = '加载失败，请稍后重试'
    loading.value = false
  }
}

function handleVisibilityChange() {
  if (document.visibilityState !== 'visible') {
    return
  }
  if (!expiresAt.value) {
    return
  }
  if (Date.now() > expiresAt.value - 2000) {
    generateEmbedUrl()
  }
}

onMounted(() => {
  generateEmbedUrl()
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  if (refreshTimer.value) {
    clearTimeout(refreshTimer.value)
    refreshTimer.value = null
  }
})
</script>

<template>
  <div class="list-container">
    <div
      v-if="loading"
      class="loading"
    >
      正在加载看板...
    </div>

    <div
      v-else-if="error"
      class="error"
    >
      {{ error }}
    </div>

    <iframe
      v-else
      :src="iframeUrl"
      width="100%"
      height="100%"
      frameborder="0"
      allowfullscreen
      allowtransparency
    />
  </div>
</template>

<style lang="scss" scoped>
.list-container {
  position: relative;
  height: calc(100vh - 120px);
  min-height: 600px;
  overflow: hidden;
  border: 1px solid #e4e7ed;
  border-radius: 4px;

  iframe {
    display: block;
    border: none;
  }

  .loading,
  .error {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    font-size: 16px;
    color: #666;
    background-color: #f5f5f5;
  }

  .error {
    color: #f56c6c;
  }
}
</style>
