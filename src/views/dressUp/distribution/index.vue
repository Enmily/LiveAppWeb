<script setup lang="ts">
import {
  DistributionItem,
  type DistributionSearchParams,
  StatusEnum,
  TypeEnum
} from './types'
import {
  batchAddDistribution,
  getDistributionList,
  revoke
} from '@/api/dressUp/distribution'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { ref, useTemplateRef } from 'vue'
import DistributionListModal from './components/DistributionListModal.vue'
import Import from '~icons/ep/upload'
import Plus from '~icons/ep/plus'
import { UploadRequestHandler } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'DressUpDistributionList'
})

// 组件实例
const tableRef = ref<PureTableInstance>()
const modalRef = useTemplateRef('modal')
const uploadRef = useTemplateRef('uploadRef')

const searchParams = ref<DistributionSearchParams<TypeEnum>>({ req: {} })
const uploadLoading = ref(false)
const templateUrl = 'https://img.kitichat.com/20251106/17624404973151025.xls'

const {
  fetchData,
  pagination,
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams,
  transformParams: (params, pagination) => {
    if (params?.req.createTimeRange?.length) {
      params.req.createTimeBegin = params.req.createTimeRange[0]
      params.req.createTimeEnd = params.req.createTimeRange[1]
    } else {
      params.req.createTimeBegin = ''
      params.req.createTimeEnd = ''
    }
    return {
      ...params,
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize
    }
  },
  fetchApi: getDistributionList
})

const onReset = () => {
  searchParams.value = { req: {} }
  onSearch()
}

const handleCreate = () => {
  modalRef.value.open()
}

const batchAdd: UploadRequestHandler = async options => {
  try {
    uploadLoading.value = true
    const formData = new FormData()

    formData.append('file', options.file)
    const res = await batchAddDistribution({
      data: formData
    })

    if (res.resultCode !== 1) {
      message(
        `${t('dressUp.distribution.errors.distributionFailed')}: ${res.message}`,
        {
          type: 'error'
        }
      )
      return
    }

    message(t('tips.operateSuccess'), {
      type: 'success'
    })
    await fetchData()
  } catch (error) {
    console.error(error)
    message(error.msg, {
      type: 'error'
    })
  } finally {
    uploadLoading.value = false
    uploadRef.value.clearFiles()
  }
}

const handleRevoke = async (row: DistributionItem<TypeEnum>) => {
  try {
    await revoke([row.id])
    message(t('tips.operateSuccess'), {
      type: 'success'
    })
    await fetchData()
  } catch (error) {
    console.error(error)
    message(error.msg, {
      type: 'error'
    })
  }
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="getSearchColumns(searchParams.req.type)"
        :show-number="12"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="$t('menus.dressDistributionList')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-space>
            <el-button
              :icon="Plus"
              type="primary"
              @click="handleCreate"
            >
              {{ t('buttons.add') }}
            </el-button>

            <el-upload
              ref="uploadRef"
              accept=".xls,.xlsx,.csv"
              :show-file-list="false"
              :limit="1"
              :http-request="batchAdd"
            >
              <template #trigger>
                <el-button
                  type="primary"
                  :icon="Import"
                  :loading="uploadLoading"
                >
                  {{ t('buttons.batchAdd') }}
                </el-button>
              </template>
            </el-upload>

            <el-link
              type="primary"
              underline="hover"
              :download="t('dressUp.distribution.buttons.template')"
              :href="templateUrl"
            >
              {{ t('dressUp.distribution.buttons.template') }}
            </el-link>
          </el-space>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="id"
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #content="{ row }">
              <div class="flex items-center justify-center">
                <el-image
                  v-if="row.itemContent"
                  :src="row.itemContent"
                  :preview-src-list="[row.itemContent]"
                  preview-teleported
                  fit="contain"
                  style="width: 60px; height: 60px"
                  class="rounded"
                />

                <span v-else>-</span>
              </div>
            </template>

            <template #operation="{ row }">
              <el-popconfirm
                :title="$t('dressUp.distribution.tips.revoke')"
                placement="top"
                :confirm-button-text="t('buttons.confirm')"
                :cancel-button-text="t('buttons.cancel')"
                @confirm="handleRevoke(row)"
              >
                <template #reference>
                  <el-button
                    type="text"
                    :disabled="row.status === StatusEnum.REVOKED"
                  >
                    {{ $t('dressUp.distribution.buttons.revoke') }}
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <DistributionListModal
      ref="modal"
      @confirm="fetchData"
    />
  </div>
</template>
