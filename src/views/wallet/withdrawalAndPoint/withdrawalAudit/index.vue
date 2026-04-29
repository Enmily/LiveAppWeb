<script setup lang="ts">
import { Check, Close } from '@element-plus/icons-vue'
import {
  PayTypeChannel,
  UnionOption,
  WithdrawalSearchParams,
  WithdrawalTableRow
} from './types'
import { computed, onMounted, ref } from 'vue'
import {
  downloadFile,
  getListData,
  postAuditOK,
  postAuditReject,
  queryChannelList,
  queryUnionList
} from '@/api/wallet/withdrawalAudit'
import { getSearchColumns, getTableColumns } from './pageConfig'
import { ElMessageBox } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'WithdrawalAudit'
})

const filterDefaults = () => ({
  idNum: null,
  operator: '',
  unionId: '',
  orderStatus: null,
  channelCodes: [],
  payType: null
})

const searchForm = ref<WithdrawalSearchParams>(filterDefaults())
const tableRef = ref<PureTableInstance>()
const unionList = ref<UnionOption[]>([])
const multipleSelection = ref<WithdrawalTableRow[]>([])
const batchPassLoading = ref(false)
const batchRejectLoading = ref(false)
const channelList = ref<PayTypeChannel[]>([])
const payTypeList = ref([])

const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    startTime: params?.applyTime?.[0],
    endTime: params?.applyTime?.[1],
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  delete paramsVal.applyTime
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
  fetchApi: getListData,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('wallet.withdrawalAudit.getWithdrawalAuditListFailed'), {
      type: 'error'
    })
  }
})

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const handleSelectionChange = (rows: WithdrawalTableRow[]) => {
  multipleSelection.value = rows
}

const handleClearSelection = () => {
  multipleSelection.value = []
  tableRef.value.getTableRef().clearSelection()
}

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const exportConfirmLoading = ref(false)
const handleDownload = () => {
  const params = handleFormatParams(searchForm.value, pagination.value)

  exportConfirmLoading.value = true
  downloadFile({
    ...params,
    selections: multipleSelection.value.map(item => item.id).join(',')
  })
    .catch(err => {
      console.error('文件下载失败:', err)
      message(t('common.fileDownloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const handleBatchOperate = async (type: 'pass' | 'reject') => {
  if (!multipleSelection.value.length) {
    message(t('wallet.withdrawalAudit.pleaseSelectDataToOperate'), {
      type: 'warning'
    })
    return
  }

  const passTip = t('wallet.withdrawalAudit.operatePassTips')
  const rejectTip = t('wallet.withdrawalAudit.operateRejectTips')
  const confirmTip = type === 'pass' ? passTip : rejectTip

  ElMessageBox.confirm(confirmTip, t('wallet.withdrawalAudit.operateTip'), {
    type: 'warning'
  })
    .then(async () => {
      const ids = multipleSelection.value.map(item => item.id)
      const loadingRef = type === 'pass' ? batchPassLoading : batchRejectLoading

      loadingRef.value = true
      try {
        const httpUrl = type === 'pass' ? postAuditOK : postAuditReject
        const res = await httpUrl(ids)

        if (res.resultCode === 1) {
          message(t('tips.operateSuccess'), { type: 'success' })
          await fetchData()
          handleClearSelection()
        } else {
          message(res.message || t('tips.operateFailed'), { type: 'warning' })
        }
      } catch (e) {
        console.error(e)
        message(t('tips.operateFailed'), { type: 'error' })
      } finally {
        loadingRef.value = false
      }
    })
    .catch(() => {
      handleClearSelection()
    })
}

const getOrderStatusList = async () => {
  try {
    const res = await queryUnionList()

    unionList.value = res.result || []
  } catch (e) {
    console.error('API调用失败:', e)
    message(t('tips.operateFailed'), { type: 'error' })
  }
}

const getChannelList = async () => {
  try {
    const res = await queryChannelList()

    channelList.value = res.result || []
    payTypeList.value = (res.result || []).map(item => ({
      label: item.payTypeName,
      value: item.payType
    }))
  } catch (e) {
    console.error('API调用失败:', e)
    message(t('tips.operateFailed'), { type: 'error' })
  }
}

const channelCodesOption = computed(() => {
  if (!searchForm.value.payType) {
    return []
  }

  return (
    channelList.value.find(item => item.payType === searchForm.value.payType)
      ?.channelNames || []
  )?.map(item => ({
    label: item,
    value: item
  }))
})

onMounted(async () => {
  await getOrderStatusList()
  await getChannelList()
})
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="getSearchColumns(unionList)"
        :rules="rules"
        needValidate
        label-width="auto"
        :hasUnfold="false"
        :hasErrorTip="false"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      >
        <template #plus-field-payType>
          <el-select v-model="searchForm.payType">
            <el-option
              v-for="item in payTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </template>

        <template #plus-field-channelCodes>
          <el-select
            v-model="searchForm.channelCodes"
            multiple
          >
            <el-option
              v-for="item in channelCodesOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :columns="getTableColumns()"
        :title="t('menus.withdrawalAudit')"
        @refresh="fetchData"
      >
        <template
          v-if="multipleSelection.length"
          #customContent
        >
          <div class="bg-[#e6f7ff] p-2.5 rounded-md text-sm">
            {{ t('wallet.withdrawalAudit.hashSelectedData') }}
            <span class="font-bold text-[#1890ff]">
              {{ multipleSelection.length }}
            </span>
            {{ t('wallet.withdrawalAudit.items') }}
            <CustomButton
              scene="toolbar"
              type="primary"
              class="align-baseline"
              @click="handleClearSelection"
            >
              {{ t('buttons.clear') }}
            </CustomButton>
          </div>
        </template>

        <template #buttons>
          <div class="flex items-center">
            <CustomButton
              v-perms="['btn:pass:withdrawalAudit']"
              scene="toolbar"
              type="primary"
              :icon="Check"
              :loading="batchPassLoading"
              @click="handleBatchOperate('pass')"
            >
              {{ t('buttons.batchPass') }}
            </CustomButton>

            <CustomButton
              v-perms="['btn:reject:withdrawalAudit']"
              scene="toolbar"
              type="danger"
              :icon="Close"
              :loading="batchRejectLoading"
              @click="handleBatchOperate('reject')"
            >
              {{ t('buttons.batchReject') }}
            </CustomButton>

            <CustomButton
              preset="export"
              :loading="exportConfirmLoading"
              @click="handleDownload"
            />
          </div>
        </template>

        <template #default="{ size, dynamicColumns }">
          <div class="table-scroll-container">
            <div
              class="table-content"
              style="width: max-content; min-width: 100%"
            >
              <PureTable
                ref="tableRef"
                align-whole="center"
                row-key="id"
                border
                width="max-content"
                :scrollbar="false"
                :header-cell-style="headerCellStyle"
                :size="size"
                :data="tableData"
                :columns="dynamicColumns"
                :loading="loading"
                :loading-config="loadingConfig"
                :pagination="{}"
                @selection-change="handleSelectionChange"
              />
            </div>
          </div>

          <!-- 分页组件，固定在底部 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="pagination.currentPage"
              v-model:page-size="pagination.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :background="true"
              layout="total, sizes, prev, pager, next, jumper"
              :total="pagination.total"
              @size-change="onPageSizeChange"
              @current-change="onPageCurrentChange"
            />
          </div>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-table) {
  overflow-x: auto !important;

  .el-table__body,
  .el-table__header {
    min-width: max-content !important;
  }
}

.table-scroll-container {
  position: relative;
  width: 100%;
  overflow-x: auto;

  /* 自定义滚动条样式 */
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #a8a8a8;
  }
}

.table-content {
  display: inline-block;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  padding: 0 20px;
  margin-top: 16px;
}
</style>
