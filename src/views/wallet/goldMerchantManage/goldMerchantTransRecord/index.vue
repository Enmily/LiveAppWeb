<script setup lang="ts">
import {
  downloadFile,
  queryGoldMerchantTransRecordList
} from '@/api/wallet/goldMerchantManage/goldMerchantTransRecord'
import { GoldMerchantTransRecordFilter } from './types'
import SetMerchantBillModal from './components/SetMerchantBillModal.vue'
import { filterEmptyParams } from '@kiti/utils'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GoldMerchantTransRecord'
})

const filterDefaults = () => ({
  nickName: '',
  idNum: null,
  getType: null,
  startTime: '',
  endTime: ''
})

const setMerchantBillModalRef = ref<typeof SetMerchantBillModal>()
const { searchColumns, tableColumns } = getPageConfig()
const searchForm = ref<GoldMerchantTransRecordFilter>(filterDefaults())
const exportConfirmLoading = ref(false)

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    nickName: searchForm.value?.nickName?.trim(),
    startTime: searchForm.value?.createTimeRange
      ? `${searchForm.value?.createTimeRange?.[0]}`
      : '',
    endTime: searchForm.value?.createTimeRange
      ? `${searchForm.value?.createTimeRange?.[1]}`
      : '',
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  delete paramsVal.createTimeRange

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
  fetchApi: queryGoldMerchantTransRecordList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(
      t('wallet.goldMerchantTransRecord.getGoldMerchantTransRecordListFailed'),
      { type: 'error' }
    )
  }
})

const handleAddGold = () => {
  setMerchantBillModalRef.value.open()
}

const handleDownload = async () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  downloadFile(filterEmptyParams(params))
    .catch(err => {
      console.error(err)
      message(t('wallet.goldMerchantTransRecord.fileDownloadFailed'), {
        type: 'error'
      })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}
</script>

<template>
  <div class="user-list-page">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :rules="rules"
        needValidate
        :hasUnfold="false"
        :columns="searchColumns"
        label-width="130"
        label-position="right"
        :hasErrorTip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card style="margin: 10px 0">
      <PureTableBar
        :title="t('menus.goldMerchantTransRecord')"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <CustomButton
            preset="export"
            :loading="exportConfirmLoading"
            @click="handleDownload"
          />

          <CustomButton
            scene="toolbar"
            type="primary"
            @click="handleAddGold"
          >
            {{ t('wallet.goldMerchantTransRecord.addGold') }}
          </CustomButton>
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
            <template #gold="{ row }">
              <span v-if="!row.sign">{{ row.gold }}</span>

              <span
                v-else
                :style="{
                  color:
                    row.sign === '-'
                      ? 'red'
                      : row.sign === '+'
                        ? 'green'
                        : 'black'
                }"
              >
                {{ row.sign + row.gold }}
              </span>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <SetMerchantBillModal
      ref="setMerchantBillModalRef"
      :fetchData="fetchData"
    />
  </div>
</template>
