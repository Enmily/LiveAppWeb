<script setup lang="ts">
import { downloadFile, queryBillList } from '@/api/wallet/accountBillList'
import type { AccountSearchBillFilter } from './types'
import SetUserAccountBillModal from './components/SetUserAccountBillModal.vue'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const filterDefaults = () => ({
  idNum: null,
  nickname: null,
  sign: '',
  billType: null,
  fromNickName: '',
  time: []
})

const searchForm = ref<AccountSearchBillFilter>(filterDefaults())
const { searchColumns, tableColumns } = getPageConfig()

const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    startTime: params?.time?.[0] || '',
    endTime: params?.time?.[1] || '',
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
  fetchApi: queryBillList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('wallet.accountBillList.getAccountBillListFailed'), {
      type: 'error'
    })
  }
})

const exportConfirmLoading = ref(false)
const setUserAccountBillModalRef = ref<typeof SetUserAccountBillModal>()
const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }],
  mobile: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }],
  fromMobile: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleDownload = async () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  downloadFile(params)
    .catch(err => {
      message(t('wallet.accountBillList.downloadFileFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const handleUserAccount = () => {
  setUserAccountBillModalRef.value.open()
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :rules="rules"
        needValidate
        :hasUnfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        :hasErrorTip="false"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.accountBillList')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            :loading="exportConfirmLoading"
            @click="handleDownload"
          >
            {{ t('buttons.export') }}
          </el-button>

          <el-button
            type="primary"
            @click="handleUserAccount"
          >
            {{ t('wallet.accountBillList.modifyUserCredits') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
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

    <SetUserAccountBillModal
      ref="setUserAccountBillModalRef"
      :fetchData="fetchData"
    />
  </div>
</template>
