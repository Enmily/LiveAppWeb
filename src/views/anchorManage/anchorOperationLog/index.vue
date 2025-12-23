<script setup lang="ts">
import {
  downloadFile,
  getList,
  queryUnionList
} from '@/api/anchorManage/anchorOperationLog'
import { onMounted, ref } from 'vue'
import { AnchorOperationLogFilter } from './types'
import { Download } from '@element-plus/icons-vue'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'AnchorOperationLog'
})

const filterDefaults = () => ({
  idNum: null,
  operator: null,
  operationDate: null
})

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const searchForm = ref<AnchorOperationLogFilter>(filterDefaults())
const unionList = ref([])
const exportConfirmLoading = ref(false)
const { searchColumns, tableColumns } = getPageConfig()

const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  delete paramsVal.time
  return paramsVal
}

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  fetchData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams: searchForm,
  fetchApi: getList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('anchorOperationLog.getAnchorOperationLogFailed'), {
      type: 'error'
    })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleDownload = async () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  downloadFile(params)
    .catch(() => {
      message(t('common.fileDownloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const getActionLabel = action => {
  const actionMap = {
    final: t('anchorOperationLog.actionFinal'),
    approved: t('anchorOperationLog.actionApproved'),
    batchApprove: t('anchorOperationLog.actionBatchApprove')
  }

  return actionMap[action] || action
}

const getActionColor = action => {
  const colorMap = {
    final: '#336699FF',
    approved: 'green',
    batchApprove: 'orange'
  }

  return colorMap[action] || 'default'
}

const getUnionList = async () => {
  try {
    const res = await queryUnionList(searchForm.value)

    if (res.success) {
      unionList.value = res.result || []
    }
  } catch (error) {
    console.error(error)
  }
}

onMounted(async () => {
  await getUnionList()
})
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :rules="rules"
        need-validate
        :has-unfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.anchorOperationLog')"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            :loading="exportConfirmLoading"
            :icon="Download"
            @click="handleDownload"
          >
            {{ t('buttons.export') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            row-key="id"
            align-whole="center"
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #handelType="{ row }">
              <el-tag
                :color="getActionColor(row.action)"
                :style="{ color: 'white' }"
              >
                {{ getActionLabel(row.action) }}
              </el-tag>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
