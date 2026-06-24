<script setup lang="ts">
/* eslint-disable sort-imports -- grouped like FilterEditModal: vue/plugins, then page modules */
import { computed, onBeforeMount, ref, useTemplateRef } from 'vue'
import { loadI18nModule, t } from '@/plugins/i18n'
import { message } from '@/utils/message'

import type {
  ConfirmApplyResult,
  SalarySettlementBatch,
  SalarySettlementRecordRow,
  SalarySettlementRecordSearchParams
} from './types'
import {
  LOCKED_BATCH_STATUSES,
  formatSettleDate,
  toSettleStartTimeApi
} from './constants'
import {
  getBatchStatusLabel,
  getSearchColumns,
  getTableColumns
} from './pageConfig'
import {
  getSalarySettlementBatch,
  getSalarySettlementRecordPage,
  sendSalarySettlementApplyCode
} from '@/api/wallet/salarySettlementRecord'
import CountryCascader from '@/components/common/CountryCascader.vue'
import { useTable } from '@/hooks/useTable'
import ApplyConfirmModal from './components/ApplyConfirmModal.vue'
import AdjustHourlyModal from './components/AdjustHourlyModal.vue'
import AdjustLevelModal from './components/AdjustLevelModal.vue'
import AdjustSubsidyModal from './components/AdjustSubsidyModal.vue'
import GenerateSalaryModal from './components/GenerateSalaryModal.vue'
import { useUserStore } from '@/store/modules/user'

defineOptions({
  name: 'SalarySettlementRecord'
})

const userStore = useUserStore()

const filterDefaults = (): SalarySettlementRecordSearchParams => ({
  region: '',
  settleStartTime: '',
  anchorIdNum: '',
  agentIdNum: '',
  status: undefined,
  onlyAdjusted: undefined
})

const searchForm = ref<SalarySettlementRecordSearchParams>(filterDefaults())
const regionGroups = ref<string[][]>([])
const i18nReady = ref(false)
const hasSearched = ref(false)
const batchInfo = ref<SalarySettlementBatch | null>(null)
const sendCodeLoading = ref(false)

const levelModalRef = useTemplateRef('levelModalRef')
const hourlyModalRef = useTemplateRef('hourlyModalRef')
const subsidyModalRef = useTemplateRef('subsidyModalRef')
const generateModalRef = useTemplateRef('generateModalRef')
const applyModalRef = useTemplateRef('applyModalRef')

const isBatchLocked = computed(() =>
  batchInfo.value?.status
    ? LOCKED_BATCH_STATUSES.includes(batchInfo.value.status)
    : false
)

const handleFormatParams = (
  params: SalarySettlementRecordSearchParams,
  pagination
) => ({
  region: params.region,
  settleStartTime: toSettleStartTimeApi(params.settleStartTime),
  anchorIdNum: params.anchorIdNum || undefined,
  agentIdNum: params.agentIdNum || undefined,
  status: params.status || undefined,
  onlyAdjusted: params.onlyAdjusted ?? false,
  pageNo: pagination.currentPage,
  pageSize: pagination.pageSize
})

const loadBatchInfo = async () => {
  if (!searchForm.value.region || !searchForm.value.settleStartTime) {
    batchInfo.value = null
    return
  }

  try {
    const res = await getSalarySettlementBatch({
      region: searchForm.value.region,
      settleStartTime: toSettleStartTimeApi(searchForm.value.settleStartTime)
    })

    if (res.resultCode === 1 && res.result) {
      batchInfo.value = res.result
    } else {
      batchInfo.value = null
    }
  } catch (error) {
    console.error(error)
    batchInfo.value = null
  }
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
  immediate: false,
  searchParams: searchForm,
  fetchApi: getSalarySettlementRecordPage,
  transformParams: handleFormatParams,
  onSuccess: () => {
    loadBatchInfo()
  },
  onError: err => {
    console.error(err)
    message(t('salarySettlementRecord.loadFailed'), { type: 'error' })
  }
})

const handleRegionChange = (val: string[]) => {
  searchForm.value.region = val[0] || ''
}

const handleSearch = () => {
  if (!searchForm.value.region || !searchForm.value.settleStartTime) {
    message(t('salarySettlementRecord.search.regionAndTimeRequired'), {
      type: 'warning'
    })
    return
  }
  hasSearched.value = true
  onSearch()
}

const handleRefresh = () => {
  if (!hasSearched.value) {
    message(t('salarySettlementRecord.searchFirstHint'), { type: 'warning' })
    return
  }
  if (!searchForm.value.region || !searchForm.value.settleStartTime) {
    message(t('salarySettlementRecord.search.regionAndTimeRequired'), {
      type: 'warning'
    })
    return
  }
  fetchData()
}

const handleReset = () => {
  searchForm.value = filterDefaults()
  regionGroups.value = []
  hasSearched.value = false
  batchInfo.value = null
}

const handleAdjustSuccess = () => {
  fetchData()
}

const handleGenerateClick = () => {
  if (!searchForm.value.region) {
    message(t('salarySettlementRecord.generate.regionRequired'), {
      type: 'warning'
    })
    return
  }
  generateModalRef.value?.open(searchForm.value.region)
}

const handleGenerateSuccess = () => {
  if (hasSearched.value && searchForm.value.settleStartTime) {
    fetchData()
    return
  }
  message(t('salarySettlementRecord.generate.success'), { type: 'success' })
}

const handleSendClick = async () => {
  if (!hasSearched.value) {
    message(t('salarySettlementRecord.apply.searchRequired'), {
      type: 'warning'
    })
    return
  }
  if (!searchForm.value.region || !searchForm.value.settleStartTime) {
    message(t('salarySettlementRecord.search.regionAndTimeRequired'), {
      type: 'warning'
    })
    return
  }
  if (isBatchLocked.value) {
    return
  }

  sendCodeLoading.value = true
  try {
    const res = await sendSalarySettlementApplyCode({
      region: searchForm.value.region,
      settleStartTime: toSettleStartTimeApi(searchForm.value.settleStartTime),
      operator: userStore.user?.username || ''
    })

    if (res.resultCode === 1) {
      message(t('salarySettlementRecord.apply.sendCodeSuccess'), {
        type: 'success'
      })
      applyModalRef.value?.open({
        region: searchForm.value.region,
        settleStartTime: toSettleStartTimeApi(searchForm.value.settleStartTime)
      })
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message(t('operation.failed'), { type: 'error' })
  } finally {
    sendCodeLoading.value = false
  }
}

const handleApplySuccess = (result: ConfirmApplyResult) => {
  if (batchInfo.value) {
    batchInfo.value = {
      ...batchInfo.value,
      batchNo: result.batchNo,
      currentVersion: result.currentVersion,
      status: result.status
    }
  }
  fetchData()
}

onBeforeMount(async () => {
  await loadI18nModule('salarySettlementRecord')
  i18nReady.value = true
})
</script>

<template>
  <div
    v-if="i18nReady"
    class="salary-settlement-record-page"
  >
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="getSearchColumns()"
        :has-unfold="false"
        label-width="120px"
        label-position="right"
        @keydown.enter="handleSearch"
        @search="handleSearch"
        @reset="handleReset"
      >
        <template #plus-field-region>
          <CountryCascader
            v-model="regionGroups"
            :label="t('salarySettlementRecord.region')"
            class="salary-settlement-record-region"
            item-style="width: 200px"
            :max-tags="1"
            @change="handleRegionChange"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('salarySettlementRecord.title')"
        :columns="getTableColumns()"
        @refresh="handleRefresh"
      >
        <template #buttons>
          <CustomButton
            scene="toolbar"
            @click="handleGenerateClick"
          >
            {{ t('salarySettlementRecord.generate.button') }}
          </CustomButton>

          <CustomButton
            v-if="hasSearched"
            scene="toolbar"
            type="primary"
            :loading="sendCodeLoading"
            :disabled="isBatchLocked"
            @click="handleSendClick"
          >
            {{ t('salarySettlementRecord.apply.button') }}
          </CustomButton>
        </template>

        <template
          v-if="hasSearched && batchInfo"
          #customContent
        >
          <div
            class="flex flex-wrap gap-x-6 gap-y-1 px-4 text-sm text-gray-600"
          >
            <span>
              {{ t('salarySettlementRecord.batchNo') }}：{{ batchInfo.batchNo }}
            </span>

            <span>
              {{ t('salarySettlementRecord.batchStatusLabel') }}：{{
                getBatchStatusLabel(batchInfo.status)
              }}
            </span>

            <span>
              {{ t('salarySettlementRecord.settlePeriod') }}：{{
                formatSettleDate(batchInfo.settleStartTime)
              }}
              ~ {{ formatSettleDate(batchInfo.settleEndTime) }}
            </span>
          </div>
        </template>

        <template #default="{ size, dynamicColumns }">
          <div class="px-4">
            <el-empty
              v-if="!hasSearched"
              class="py-16"
              :description="t('salarySettlementRecord.searchFirstHint')"
            />

            <PureTable
              v-else
              row-key="id"
              border
              min-height="50vh"
              max-height="68vh"
              align-whole="center"
              :data="tableData"
              :size="size"
              :columns="dynamicColumns"
              :pagination="pagination"
              :loading="loading"
              :loading-config="loadingConfig"
              :header-cell-style="headerCellStyle"
              @page-current-change="onPageCurrentChange"
              @page-size-change="onPageSizeChange"
            >
              <template #operation="{ row }">
                <CustomButton
                  scene="inline"
                  type="primary"
                  link
                  :disabled="isBatchLocked"
                  @click="levelModalRef?.open(row as SalarySettlementRecordRow)"
                >
                  {{ t('salarySettlementRecord.operation.adjustLevel') }}
                </CustomButton>

                <CustomButton
                  scene="inline"
                  type="primary"
                  link
                  :disabled="isBatchLocked"
                  @click="
                    hourlyModalRef?.open(row as SalarySettlementRecordRow)
                  "
                >
                  {{ t('salarySettlementRecord.operation.adjustHourly') }}
                </CustomButton>

                <CustomButton
                  scene="inline"
                  type="primary"
                  link
                  :disabled="isBatchLocked"
                  @click="
                    subsidyModalRef?.open(row as SalarySettlementRecordRow)
                  "
                >
                  {{ t('salarySettlementRecord.operation.adjustSubsidy') }}
                </CustomButton>
              </template>
            </PureTable>
          </div>
        </template>
      </PureTableBar>
    </el-card>

    <GenerateSalaryModal
      ref="generateModalRef"
      @ok="handleGenerateSuccess"
    />

    <ApplyConfirmModal
      ref="applyModalRef"
      @ok="handleApplySuccess"
    />

    <AdjustLevelModal
      ref="levelModalRef"
      @ok="handleAdjustSuccess"
    />

    <AdjustHourlyModal
      ref="hourlyModalRef"
      @ok="handleAdjustSuccess"
    />

    <AdjustSubsidyModal
      ref="subsidyModalRef"
      @ok="handleAdjustSuccess"
    />
  </div>
</template>
