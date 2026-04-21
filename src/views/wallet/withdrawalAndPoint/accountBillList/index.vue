<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  downloadFile,
  getBillTypeList,
  queryBillList
} from '@/api/wallet/accountBillList'
import type { AccountSearchBillFilter } from './types'
import SetUserAccountBillModal from './components/SetUserAccountBillModal.vue'
import { getPageConfig } from './pageConfig'
import { hasAuth } from '@/router/utils'
import { message } from '@/utils/message'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'AccountBillList'
})

const filterDefaults = () => ({
  idNum: null,
  nickName: null,
  sign: '',
  billType: null,
  sourceNickName: '',
  time: []
})

const billTypeList = ref<
  {
    code: string
    desc: string
  }[]
>([])

const searchForm = ref<AccountSearchBillFilter>(filterDefaults())
const pageConfig = computed(() => getPageConfig(billTypeList.value))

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
      console.error(err)
      message(t('wallet.accountBillList.downloadFileFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const handleUserAccount = () => {
  setUserAccountBillModalRef.value.open()
}

const handleGetBillTypeList = async () => {
  try {
    const res = await getBillTypeList()

    billTypeList.value = res.result || []
  } catch (error) {
    console.error(error)
  }
}

onMounted(async () => {
  handleGetBillTypeList()
})
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :rules="rules"
        needValidate
        :hasUnfold="false"
        :columns="pageConfig.searchColumns"
        label-width="auto"
        label-position="right"
        :hasErrorTip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.accountBillList')"
        :columns="pageConfig.tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <CustomButton
            preset="export"
            :loading="exportConfirmLoading"
            @click="handleDownload"
          />

          <CustomButton
            v-if="hasAuth('btn:editUserAccount:accountBillList')"
            scene="toolbar"
            type="primary"
            @click="handleUserAccount"
          >
            {{ t('wallet.accountBillList.modifyUserCredits') }}
          </CustomButton>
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
          >
            <template #billTypeSlot="{ row }">
              {{
                optionArrayToMap(billTypeList || [], 'code', 'desc')[
                  row.billType
                ] || '-'
              }}
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <SetUserAccountBillModal
      ref="setUserAccountBillModalRef"
      :fetchData="onSearch"
    />
  </div>
</template>
