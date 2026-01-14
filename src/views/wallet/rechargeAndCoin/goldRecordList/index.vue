<script lang="ts" setup>
import { downloadFile, queryGoldRecord } from '@/api/wallet/goldRecordList'
import { getSearchColumns, getTableColumns } from './pageConfig'
import type { GoldRecordFilterList } from './types'
import { filterEmptyParams } from '@kiti/utils'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GoldRecordList'
})

const filterDefaults = () => ({
  nickName: '',
  realName: '',
  mobile: '',
  idNum: '',
  sign: '',
  time: [],
  getType: ''
})

const searchForm = ref<GoldRecordFilterList>(filterDefaults())
const exportConfirmLoading = ref(false)

const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    startTimeStr: params?.time ? params?.time?.[0] : '',
    endTimeStr: params?.time ? params?.time?.[1] : '',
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
  transformParams: handleFormatParams,
  fetchApi: queryGoldRecord,
  onError: err => {
    console.error(err)
    message(t('goldRecordList.getGoldRecordListFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleDownload = async () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  downloadFile(filterEmptyParams(params))
    .catch(err => {
      message(t('common.fileDownloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="getSearchColumns()"
        :has-unfold="false"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.goldRecordList')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            :loading="exportConfirmLoading"
            @click="handleDownload"
          >
            {{ t('buttons.export') }}
          </el-button>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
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
          />
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
