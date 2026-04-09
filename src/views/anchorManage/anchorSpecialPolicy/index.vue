<script setup lang="ts">
import {
  cancelAnchorSpecialPolicyApi,
  downloadListFile,
  getList,
  queryAnchorSpecialPolicyByAreaCode,
  templateDownloadApi
} from '@/api/anchorManage/anchorSpecialPolicy'
import { ref, watch } from 'vue'
import BatchUploadModal from './components/BatchUploadModal.vue'
import { ListFilter } from './types'
import PolicyModal from './components/PolicyModal.vue'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'AnchorSpecialPolicy'
})

const filterDefaults = () => ({
  anchorIdNum: null,
  areaCode: null,
  productId: null,
  status: null
})

const rules = {
  anchorIdNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const productIdList = ref<any[]>([])
const searchForm = ref<ListFilter>(filterDefaults())
const policyModalRef = ref<typeof PolicyModal>()
const batchUploadModalRef = ref<typeof BatchUploadModal>()
const uploadRef = ref()
const pageConfig = getPageConfig()
const importConfirmLoading = ref(false)
const exportConfirmLoading = ref(false)

// 监听searchForm.areaCode变化，获取对应的productIdList
watch(
  () => searchForm.value.areaCode,
  async newAreaCode => {
    if (newAreaCode) {
      try {
        const res = await queryAnchorSpecialPolicyByAreaCode({
          areaCode: newAreaCode
        })

        if (res.resultCode === 1) {
          productIdList.value = (res.result || []) as any[]
        } else {
          productIdList.value = []
          message(res.message, { type: 'warning' })
        }
      } catch (error) {
        console.error(error)
        productIdList.value = []
        message(t('tips.searchFailed'), { type: 'error' })
      }
    } else {
      productIdList.value = []
      searchForm.value.productId = null
    }
  },
  { immediate: true }
)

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
  fetchApi: getList,
  onError: err => {
    console.error(err)
    message(t('tips.searchFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleDelete = async row => {
  try {
    const res = await cancelAnchorSpecialPolicyApi({
      id: row.id,
      areaCode: row.areaCode,
      productId: row.productId,
      anchorIdNum: row.anchorIdNum
    })

    if (res.resultCode === 1) {
      message(t('tips.operateSuccess'), { type: 'success' })
      onSearch()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
  }
}

const handleAddPolicy = () => {
  policyModalRef.value?.addPolicy()
}

const handleEditPolicy = row => {
  policyModalRef.value?.editPolicy(row)
}

const handleDownloadTpl = async () => {
  try {
    const res = await templateDownloadApi()

    if (res.resultCode === 1) {
      const link = document.createElement('a')

      link.href = res.result
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      message(res.message, { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  }
}

const getCookies = (): Record<string, string> => {
  const cookies: Record<string, string> = {}

  if (typeof document !== 'undefined') {
    document.cookie.split(';').forEach(cookie => {
      const [name, value] = cookie.split('=').map(c => c.trim())

      cookies[name] = decodeURIComponent(value)
    })
  }
  return cookies
}

const getTokenFromCookies = (): string => {
  try {
    const authToken = getCookies()['authorized-token']

    if (!authToken) {
      return ''
    }
    return JSON.parse(authToken).token || ''
  } catch (e) {
    console.error('解析 token 失败:', e)
    return ''
  }
}

const tokenHeader = ref({
  TOKEN: getTokenFromCookies()
})

const handleUploadBefore = () => {
  importConfirmLoading.value = true
  return true
}

const handleUploadSuccess = response => {
  importConfirmLoading.value = false
  uploadRef.value?.clearFiles()
  if (response.resultCode === 1) {
    batchUploadModalRef.value?.open(response)
  } else {
    message(response.message, { type: 'error' })
  }
}

const handleUploadError = error => {
  importConfirmLoading.value = false
  uploadRef.value?.clearFiles()
  message(error.message, { type: 'error' })
}

const handleDownload = async () => {
  exportConfirmLoading.value = true
  const params = searchForm.value

  downloadListFile(params)
    .catch(_err => {
      message(t('anchorManage.pkList.downloadFailed'), { type: 'error' })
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
        :rules="rules"
        need-validate
        :hasUnfold="false"
        :columns="pageConfig.searchColumns"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      >
        <template #plus-field-productId>
          <el-select
            v-model="searchForm.productId"
            clearable
            :placeholder="t('anchorSpecialPolicy.pleasePolicy')"
          >
            <el-option
              v-for="item in productIdList"
              :key="item.productId"
              :label="item.productName"
              :value="item.productId"
            />
          </el-select>
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.anchorSpecialPolicy')"
        :columns="pageConfig.tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <CustomButton
            scene="toolbar"
            @click="handleDownloadTpl"
          >
            {{ t('anchorSpecialPolicy.templateDownload') }}
          </CustomButton>

          <el-upload
            ref="uploadRef"
            accept=".xlsx, .xls"
            style="margin: 0 10px"
            action="/kiti-newadmin/kiti-wallet/api/admin/anchorSpecialPolicy/importExcel"
            :headers="tokenHeader"
            :limit="1"
            :before-upload="handleUploadBefore"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :show-file-list="false"
          >
            <template #trigger>
              <CustomButton
                preset="import"
                :loading="importConfirmLoading"
              />
            </template>
          </el-upload>

          <CustomButton
            preset="add"
            @click="handleAddPolicy"
          />

          <CustomButton
            preset="export"
            :loading="exportConfirmLoading"
            @click="handleDownload"
          />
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
            <template #operation="{ row }">
              <el-space v-if="row.status === 1">
                <CustomButton
                  preset="edit"
                  @click="handleEditPolicy(row)"
                />

                <el-popconfirm
                  :title="t('tips.confirmDelete')"
                  placement="top"
                  @confirm="handleDelete(row)"
                >
                  <template #reference>
                    <CustomButton preset="delete" />
                  </template>
                </el-popconfirm>
              </el-space>

              <span v-else>-</span>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <PolicyModal
      ref="policyModalRef"
      :fetchData="onSearch"
    />

    <BatchUploadModal
      ref="batchUploadModalRef"
      :fetchData="onSearch"
    />
  </div>
</template>
