<script setup lang="ts">
import { getPageConfig } from '../pageConfig'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const { searchColumns, operationLogTableColumns } = getPageConfig()

const searchForm = ref({
  operator: '',
  operationTime: [] as string[]
})
const tableData = ref<Record<string, unknown>[]>([])

const onSearch = () => {
  tableData.value = []
}

const onReset = () => {
  searchForm.value = { operator: '', operationTime: [] }
  onSearch()
}

defineExpose({ onSearch })
</script>

<template>
  <div class="whitelist-operation-log-list">
    <el-alert
      :title="t('whiteListCenter.operationLog.uiOnlyTip')"
      type="warning"
      :closable="false"
      class="mb-4"
    />

    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :has-unfold="false"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('whiteListCenter.operationLog.listTitle')"
        :columns="operationLogTableColumns"
        @refresh="onSearch"
      >
        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            row-key="logId"
            align-whole="center"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
          />
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
