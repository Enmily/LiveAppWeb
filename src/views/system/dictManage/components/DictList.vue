<script setup lang="ts">
import { DictRecord, DictSearchParams } from '../types'
import {
  deleteDict,
  downloadFile,
  getDictList,
  refreshDictCache
} from '@/api/system'
import { dictSearchParams, getPageConfig } from '../pageConfig'
import { formatToken, getToken } from '@/utils/auth'
import AxiosUpload from '@/components/common/AxiosUpload.vue'
import DictEditModal from './DictEditModal.vue'
import DictItemList from './DictItemList.vue'
import DictRecycleList from './DictRecycleList.vue'
import { ElMessageBox } from 'element-plus'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const emit = defineEmits<{
  search: []
}>()
const uploadLoading = ref(false)
const { tableColumns } = getPageConfig()

const {
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  onSearch,
  onPageCurrentChange,
  onPageSizeChange
} = useTable<DictSearchParams, DictRecord>({
  fetchApi: getDictList,
  searchParams: dictSearchParams
})

const editModalRef = ref<InstanceType<typeof DictEditModal>>()
const dictItemListRef = ref<InstanceType<typeof DictItemList>>()
const dictRecycleListRef = ref<InstanceType<typeof DictRecycleList>>()

const exportConfirmLoading = ref(false)

const handleEdit = (row: DictRecord) => {
  editModalRef.value?.open(row)
}

const handleConfig = (row: DictRecord) => {
  dictItemListRef.value?.open(row)
}

const handleUploadBefore = () => {
  uploadLoading.value = true
  return true
}

const handleDownload = async () => {
  exportConfirmLoading.value = true
  downloadFile({
    dictName: dictSearchParams.value.dictName || '',
    dictCode: dictSearchParams.value.dictCode || ''
  })
    .catch(error => {
      console.error(error)
      message(t('common.fileDownloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const handleDelete = async (row: DictRecord) => {
  try {
    ElMessageBox.confirm(
      t('dictManage.messages.deleteConfirm'),
      t('common.warning'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    ).then(async () => {
      const res = await deleteDict({ id: row.id })

      if (res.success) {
        message(t('operation.success'), { type: 'success' })
        onSearch()
      } else {
        message(t('operation.failed'), {
          type: 'warning'
        })
        console.error(res)
      }
    })
  } catch (error) {
    message(t('operation.pleaseRetry'), { type: 'error' })
    console.error(error)
  }
}
const uploadRef = ref()

const handleRefreshCache = async () => {
  try {
    const res = await refreshDictCache()

    if (res.success) {
      message(t('dictManage.messages.refreshCacheSuccess'), { type: 'success' })
    } else {
      message(t('dictManage.messages.refreshCacheFailed'), { type: 'warning' })
    }
  } catch (error) {
    message(t('dictManage.messages.refreshCacheFailed'), { type: 'error' })
  }
}
const tokenHeader = ref({
  TOKEN: formatToken(getToken().token || '')
})

const handleUploadSuccess = response => {
  uploadLoading.value = false
  uploadRef.value?.clearFiles()

  if (response.resultCode === 1) {
  } else {
    message(response.message || `${t('goldTransactionTask.uploadFailed')}`, {
      type: 'error'
    })
    console.error(response)
  }
}

const handleUploadError = (error: any) => {
  uploadLoading.value = false
  uploadRef.value?.clearFiles()
  message(error.message, { type: 'error' })
}

defineExpose({
  onSearch
})
</script>

<template>
  <div>
    <PureTableBar
      min-height="50vh"
      max-height="68vh"
      :title="t('dictManage.title')"
      :columns="tableColumns"
      @refresh="onSearch"
    >
      <template #buttons>
        <el-button
          type="primary"
          @click="editModalRef?.open()"
        >
          {{ t('buttons.add') }}
        </el-button>

        <el-button
          type="default"
          @click="handleRefreshCache"
        >
          <IconifyIconOnline
            class="mr-2"
            icon="ri:refresh-line"
          />
          {{ t('buttons.refreshCache') }}
        </el-button>

        <AxiosUpload
          ref="uploadRef"
          action="/kiti-app2/sys/dict/importDictExcel"
          accept=".xlsx, .xls"
          :headers="tokenHeader"
          :limit="1"
          :before-upload="handleUploadBefore"
          :show-file-list="false"
          @success="handleUploadSuccess"
          @error="handleUploadError"
        >
          <template #default>
            <el-button
              style="margin: 0 10px"
              type="default"
              :loading="uploadLoading"
            >
              <IconifyIconOnline
                class="mr-2"
                icon="ri:upload-line"
              />
              {{ t('buttons.import') }}
            </el-button>
          </template>
        </AxiosUpload>

        <el-button
          type="default"
          @click="handleDownload"
        >
          <IconifyIconOnline
            class="mr-2"
            icon="ri:download-line"
          />
          {{ t('buttons.export') }}
        </el-button>

        <el-button
          type="default"
          @click="dictRecycleListRef?.open()"
        >
          <IconifyIconOnline
            class="mr-2"
            icon="ri:recycle-line"
          />
          {{ t('buttons.recycle') }}
        </el-button>
      </template>

      <template v-slot="{ size, dynamicColumns }">
        <PureTable
          align-whole="center"
          row-key="id"
          border
          :header-cell-style="headerCellStyle"
          :size="size"
          :data="tableData"
          :columns="dynamicColumns"
          :loading="loading"
          :loading-config="loadingConfig"
          label-width="auto"
          :pagination="pagination"
          @page-current-change="onPageCurrentChange"
          @page-size-change="onPageSizeChange"
        >
          <template #operation="{ row }">
            <el-space>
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
                @click="handleConfig(row)"
              >
                {{ t('dictManage.dictConfig.title') }}
              </el-button>

              <el-button
                link
                type="danger"
                @click="handleDelete(row)"
              >
                {{ t('buttons.delete') }}
              </el-button>
            </el-space>
          </template>
        </PureTable>
      </template>
    </PureTableBar>

    <!-- 编辑弹窗 -->
    <DictEditModal
      ref="editModalRef"
      @success="onSearch"
    />

    <!-- 字典配置弹窗 -->
    <DictItemList
      ref="dictItemListRef"
      @success="onSearch"
    />

    <!-- 回收站弹窗 -->
    <DictRecycleList
      ref="dictRecycleListRef"
      @success="onSearch"
    />
  </div>
</template>
