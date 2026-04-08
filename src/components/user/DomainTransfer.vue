<script setup lang="ts">
import { addDomainToUser, userEntries } from '@/api/userList'
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { t } from '@/plugins/i18n'
import { useDomainStore } from '@/store/modules/domain'

const props = defineProps<{
  userId: string
}>()

interface TransferItem {
  key: string
  label: string
  disabled?: boolean
}

const transferData = ref<TransferItem[]>([])
const selectedKeys = ref<string[]>([])
const loading = ref(false)
const saving = ref(false)

const domainStore = useDomainStore()

const fetchData = async () => {
  if (!props.userId) {
    return
  }

  loading.value = true
  try {
    const [catalog, userRes] = await Promise.all([
      domainStore.fetchCatalog(),
      userEntries(props.userId)
    ])

    const userDomains: string[] = userRes?.result || []

    // 构造 el-transfer 需要的 data，并过滤重复项
    const uniqueKeys = new Set<string>()

    transferData.value = []
    catalog.forEach(item => {
      const key = item

      if (!uniqueKeys.has(key)) {
        uniqueKeys.add(key)
        transferData.value.push({
          key,
          label: key,
          disabled: userDomains.includes(key) // 已配置的域名不可操作
        })
      }
    })

    // 构造当前选中的 value
    selectedKeys.value = transferData.value
      .filter(item => userDomains.includes(item.key))
      .map(item => item.key)
  } catch (error) {
    console.error('获取域名配置失败:', error)
    ElMessage.error(t('userList.detail.domain.fetchFailed'))
  } finally {
    loading.value = false
  }
}

const handleSave = async () => {
  if (!props.userId) {
    return
  }

  saving.value = true
  try {
    const domains = selectedKeys.value

    await addDomainToUser({
      userId: props.userId,
      domains
    })

    ElMessage.success(t('userList.detail.domain.saveSuccess'))
    await fetchData()
  } catch (error) {
    console.error('保存域名配置失败:', error)
  } finally {
    saving.value = false
  }
}

watch(
  () => props.userId,
  newVal => {
    if (newVal) {
      fetchData()
    }
  },
  { immediate: true }
)
</script>

<template>
  <div
    v-loading="loading"
    class="domain-transfer-container"
  >
    <el-transfer
      v-model="selectedKeys"
      :data="transferData"
      :titles="[
        t('userList.detail.domain.available'),
        t('userList.detail.domain.configured')
      ]"
      filterable
      :filter-placeholder="t('userList.detail.domain.searchPlaceholder')"
    >
      <template #default="{ option }">
        <span
          class="transfer-item-label"
          :title="option.label"
          >{{ option.label }}</span
        >
      </template>
    </el-transfer>

    <div class="footer-actions">
      <el-button
        type="primary"
        :loading="saving"
        @click="handleSave"
        >{{ t('userList.detail.domain.saveConfig') }}</el-button
      >
    </div>
  </div>
</template>

<style scoped>
.domain-transfer-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  max-width: 680px;
}

:deep(.el-transfer-panel) {
  width: 450px;
}

.transfer-item-label {
  display: inline-block;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 隐藏向左的箭头按钮，实现单向穿梭框 */
:deep(.el-transfer__buttons .el-button:first-child) {
  display: none !important;
}

/* 隐藏右侧已配域名列表的复选框及全选框（既然不能移回，无需选中） */
:deep(.el-transfer-panel:last-child .el-checkbox__input) {
  display: none;
}

:deep(.el-transfer-panel:last-child .el-transfer-panel__header .el-checkbox) {
  display: none;
}

:deep(.el-transfer-panel:last-child .el-transfer-panel__item) {
  padding-left: 15px; /* 调整复选框隐藏后的间距 */
}
</style>
