<script lang="ts" setup>
import { countryOptions, getPageConfig } from './pageConfig'
import { newQueryPushList, stopPush } from '@/api/activityConfig/pushList'
import CountryCascader from '@/components/common/CountryCascader.vue'
import OperationRecordModal from './components/OperateLogModal.vue'
import type { PushListFilter } from './types'
import PushOperationModal from './components/PushOperationModal.vue'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'PushList'
})

const filterDefaults = () => ({
  jumpType: '',
  status: '',
  sendTime: null,
  sendCountry: null
})

const searchForm = ref<PushListFilter>(filterDefaults())
const isEdit = ref(false)
const modalForm = ref<typeof PushOperationModal>()
const recordModalForm = ref<typeof OperationRecordModal>()
const { searchColumns, tableColumns } = getPageConfig()
const countries = ref<string[][]>([])

const handleFormatParams = (params, pagination?) => {
  const paramsVal = {
    ...params
  }

  if (params?.sendTime) {
    paramsVal.startTime = `${params.sendTime[0]} 00:00:00`
    paramsVal.endTime = `${params.sendTime[1]} 23:59:59`
  }
  if (pagination) {
    paramsVal.pageNo = pagination.currentPage
    paramsVal.pageSize = pagination.pageSize
  }

  delete paramsVal.sendTime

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
  fetchApi: newQueryPushList,
  onError: err => {
    console.error(err)
    message(err, { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleEdit = row => {
  isEdit.value = true
  modalForm.value.handleEdit(row)
}

const handleAdd = () => {
  isEdit.value = false
  modalForm.value.handleAdd()
}

const handleStop = async row => {
  try {
    const res = await stopPush({ id: row.id })

    if (res.success) {
      message(t('pushList.breakSuccess'), { type: 'success' })
      onSearch()
    }
  } catch (err) {
    console.error(err)
    message(t('tips.operateFailed'), { type: 'error' })
  }
}

const handleLog = row => {
  recordModalForm.value.open(row)
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :hasUnfold="false"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      >
        <template #plus-field-sendCountry>
          <CountryCascader
            v-model="countries"
            :label="''"
            :maxTags="1"
            :options="countryOptions"
            @change="(val: string[]) => (searchForm.sendCountry = val)"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.pushList')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleAdd"
          >
            {{ t('buttons.add') }}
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
          >
            <template #pushImage="{ row }">
              <img
                v-if="row.pushImage"
                style="width: 80px; height: 80px"
                :src="row.pushImage"
                preview="img"
              />

              <div v-else>-</div>
            </template>

            <template #operation="{ row }">
              <el-button
                link
                type="primary"
                @click="handleEdit(row)"
              >
                {{ t('buttons.edit') }}
              </el-button>

              <el-button
                link
                type="primary"
                @click="handleLog(row)"
              >
                {{ t('pushList.operationRecord') }}
              </el-button>

              <el-popconfirm
                v-if="row.status === 2 || row.status === 3"
                :title="t('pushList.breakConfirm')"
                placement="top"
                :confirm-button-text="t('buttons.confirm')"
                :cancel-button-text="t('buttons.cancel')"
                @confirm="handleStop(row)"
              >
                <template #reference>
                  <el-button
                    type="danger"
                    link
                  >
                    {{ t('pushList.break') }}
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <PushOperationModal
      ref="modalForm"
      :isEdit="isEdit"
      :handlePageList="fetchData"
    />

    <OperationRecordModal ref="recordModalForm" />
  </div>
</template>
