<script setup lang="ts">
import type {
  WithdrawChannelUsdRateItem,
  WithdrawChannelUsdRateSearchParams
} from './types'
import {
  clearWithdrawChannelUsdRates,
  deleteWithdrawChannelUsdRate,
  getConfigurablePayTypes,
  listWithdrawChannelUsdRates
} from '@/api/wallet/withdrawChannelUsdRate'
import SaveOrEditModal from './components/SaveOrEditModal.vue'
import { getPayTypeLabel, getSearchColumns, getTableColumns } from './pageConfig'
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'WithdrawChannelUsdRate'
})

const searchParams = ref<WithdrawChannelUsdRateSearchParams>({
  payType: ''
})

const configurablePayTypes = ref<number[]>([])
const clearDialogVisible = ref(false)
const clearPayType = ref<number | undefined>(undefined)
const clearLoading = ref(false)

const payTypeSearchOptions = computed(() => {
  const all = { label: t('common.all'), value: '' as const }
  const rest = configurablePayTypes.value.map(code => ({
    label: `${code} · ${getPayTypeLabel(code)}`,
    value: code
  }))
  return [all, ...rest]
})

const modalPayTypeOptions = computed(() =>
  configurablePayTypes.value.map(code => ({
    label: getPayTypeLabel(code),
    value: code
  }))
)

const fetchList = async (params: WithdrawChannelUsdRateSearchParams) => {
  const payType = params.payType
  return listWithdrawChannelUsdRates(
    payType === '' || payType == null ? undefined : { payType: Number(payType) }
  )
}

const {
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  fetchData,
  onSearch
} = useTable({
  isPagination: false,
  searchParams,
  fetchNonPaginationApi: fetchList,
  onError: err => {
    console.error(err)
    message(t('wallet.withdrawChannelUsdRate.loadFailed'), { type: 'error' })
  }
})

const modalRef = useTemplateRef('modalRef')

const loadConfigurablePayTypes = async () => {
  try {
    const res = await getConfigurablePayTypes()
    if (res.resultCode === 1 && Array.isArray(res.result)) {
      configurablePayTypes.value = [...res.result].sort((a, b) => a - b)
    }
  } catch (e) {
    console.error(e)
  }
}

onMounted(() => {
  loadConfigurablePayTypes()
})

const rowKey = (row: WithdrawChannelUsdRateItem) =>
  `${row.payType}-${row.targetCurrency}`

const handleAdd = () => {
  if (!modalPayTypeOptions.value.length) {
    message(t('wallet.withdrawChannelUsdRate.noPayTypes'), { type: 'warning' })
    return
  }
  modalRef.value?.open('add', undefined, modalPayTypeOptions.value)
}

const handleEdit = (row: WithdrawChannelUsdRateItem) => {
  modalRef.value?.open('edit', row, modalPayTypeOptions.value)
}

const handleDelete = async (row: WithdrawChannelUsdRateItem) => {
  try {
    const res = await deleteWithdrawChannelUsdRate({
      payType: row.payType,
      targetCurrency: row.targetCurrency
    })
    if (res.resultCode === 1) {
      message(t('operation.success'), { type: 'success' })
      fetchData()
    } else {
      message(res.message || t('tips.operateFailed'), { type: 'error' })
    }
  } catch (e) {
    message(t('tips.operateFailed'), { type: 'error' })
    console.error(e)
  }
}

const openClearDialog = () => {
  clearPayType.value = undefined
  clearDialogVisible.value = true
}

const handleClearConfirm = async () => {
  if (clearPayType.value == null) {
    message(t('wallet.withdrawChannelUsdRate.selectPayTypeForClear'), {
      type: 'warning'
    })
    return
  }
  clearLoading.value = true
  try {
    const res = await clearWithdrawChannelUsdRates({
      payType: clearPayType.value
    })
    if (res.resultCode === 1) {
      message(t('operation.success'), { type: 'success' })
      clearDialogVisible.value = false
      fetchData()
    } else {
      message(res.message || t('tips.operateFailed'), { type: 'error' })
    }
  } catch (e) {
    message(t('tips.operateFailed'), { type: 'error' })
    console.error(e)
  } finally {
    clearLoading.value = false
  }
}
</script>

<template>
  <div class="withdraw-channel-usd-rate-page">
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="getSearchColumns(payTypeSearchOptions)"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onSearch"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.withdrawChannelUsdRate')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-space wrap>
            <CustomButton
              preset="add"
              @click="handleAdd"
            />
            <CustomButton
              scene="toolbar"
              type="default"
              @click="openClearDialog"
            >
              {{ t('wallet.withdrawChannelUsdRate.clearChannel') }}
            </CustomButton>
          </el-space>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            :row-key="rowKey"
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :loading="loading"
            :loading-config="loadingConfig"
          >
            <template #operation="{ row }">
              <el-space>
                <CustomButton
                  preset="edit"
                  @click="handleEdit(row)"
                />
                <el-popconfirm
                  :title="t('tips.confirmDelete')"
                  placement="top"
                  :confirm-button-text="t('buttons.confirm')"
                  :cancel-button-text="t('buttons.cancel')"
                  @confirm="handleDelete(row)"
                >
                  <template #reference>
                    <CustomButton preset="delete" />
                  </template>
                </el-popconfirm>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <SaveOrEditModal
      ref="modalRef"
      @confirm="fetchData"
    />

    <el-dialog
      v-model="clearDialogVisible"
      :title="t('wallet.withdrawChannelUsdRate.clearChannel')"
      width="420px"
    >
      <el-form label-width="100px">
        <el-form-item :label="t('wallet.withdrawChannelUsdRate.payType')">
          <el-select
            v-model="clearPayType"
            class="w-full"
            :placeholder="t('common.select')"
            filterable
          >
            <el-option
              v-for="opt in modalPayTypeOptions"
              :key="opt.value"
              :label="`${opt.value} · ${opt.label}`"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <CustomButton
          preset="close"
          @click="clearDialogVisible = false"
        />
        <CustomButton
          preset="confirm"
          :loading="clearLoading"
          @click="handleClearConfirm"
        />
      </template>
    </el-dialog>
  </div>
</template>
