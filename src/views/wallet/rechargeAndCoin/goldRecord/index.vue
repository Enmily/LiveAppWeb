<script lang="ts" setup>
import { deletePauseJob, queryGoldRecord } from '@/api/wallet/goldRecord'
import { getSearchColumns, getTableColumns } from './pageConfig'
import type { GoldRecordFilter } from './types'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const filterDefaults = () => ({
  taskId: null,
  userId: null,
  sign: '',
  type: null
})

const searchForm = ref<GoldRecordFilter>(filterDefaults())
const uploadLoading = ref(false)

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
  fetchApi: queryGoldRecord,
  onError: err => {
    console.error(err)
    message('获取金币记录列表失败', { type: 'error' })
  }
})

const rules = {
  taskId: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }],
  userId: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleActivate = async row => {
  try {
    const res = await deletePauseJob({ id: row.taskId })

    if (res.success) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error(e)
    message('删除失败', { type: 'error' })
  }
}

const getCookies = () => {
  const cookies = {}

  if (typeof document !== 'undefined') {
    document.cookie.split(';').forEach(cookie => {
      const [name, value] = cookie.split('=').map(c => c.trim())

      cookies[name] = decodeURIComponent(value)
    })
  }
  return cookies
}

// 正常token不需要前端从cookie里面取在传递给后端 因为后端目前还不支持 后续优化在去掉这段逻辑
const getTokenFromCookies = () => {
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
  uploadLoading.value = true
  return true
}

const handleUploadSuccess = response => {
  uploadLoading.value = false
  if (response.success) {
    message('文件上传成功', { type: 'success' })
    handleReset()
  } else {
    message(response.message, { type: 'error' })
  }
}

const handleUploadError = error => {
  uploadLoading.value = false
  message(error.message, { type: 'error' })
}

const jumpToGoldMerchant = () => {
  const jumpUrl = window.location.host.includes('test')
    ? 'https://zbhtml.test.4dim.ai/#/live/goldBatchRecord'
    : 'https://4dimadmin.kitichat.com/#/live/goldBatchRecord'

  window.open(jumpUrl)
}
</script>

<template>
  <div>
    <el-card>
      <el-alert
        class="mt-2"
        type="warning"
        :title="t('wallet.goldRecord.operateTips')"
      />

      <el-button
        style="margin-top: 10px"
        type="primary"
        @click="jumpToGoldMerchant"
      >
        {{ t('wallet.goldRecord.jumpToGoldMerchant') }}
      </el-button>
    </el-card>

    <!-- <div>
      <el-card>
        <PlusSearch
          v-model="searchForm"
          :columns="getSearchColumns()"
          :rules="rules"
          need-validate
          :hasUnfold="false"
          :hasErrorTip="false"
          label-width="auto"
          label-position="right"
          @keydown.enter="onSearch"
          @search="onSearch"
          @reset="handleReset"
        />
      </el-card>

      <el-card class="mt-2">
        <PureTableBar
          :title="t('menus.goldRecord')"
          :columns="getTableColumns()"
          @refresh="onSearch"
        >
          <template #buttons>
            <el-upload
              ref="uploadRef"
              accept=".xlsx, .xls"
              action="/kiti-newadmin/zhongben-admin/goldBatchRecord/goldBatchRecord/importExcel"
              :headers="tokenHeader"
              :limit="1"
              :before-upload="handleUploadBefore"
              :on-success="handleUploadSuccess"
              :on-error="handleUploadError"
              :show-file-list="false"
            >
              <template #trigger>
                <el-button
                  type="primary"
                  :loading="uploadLoading"
                >
                  {{ t('buttons.import') }}
                </el-button>
              </template>
            </el-upload>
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
              <template #operation="{ row }">
                <span v-if="[2, 3, 4].includes(row.status)"> - </span>

                <el-popconfirm
                  v-else
                  :title="`${t('wallet.goldRecord.stopConfirm')}?`"
                  placement="top"
                  @confirm="handleActivate(row)"
                >
                  <template #reference>
                    <el-button
                      link
                      type="primary"
                    >
                      {{ t('goldRecord.stop') }}
                    </el-button>
                  </template>
                </el-popconfirm>
              </template>
            </PureTable>
          </template>
        </PureTableBar>
      </el-card>
    </div> -->
  </div>
</template>
