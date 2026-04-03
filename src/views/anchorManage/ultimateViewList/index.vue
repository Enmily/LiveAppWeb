<script setup lang="ts">
import { Document, Upload } from '@element-plus/icons-vue'
import {
  batchEdit,
  batchUpload,
  downloadFile,
  downloadTemplate,
  getAnchorQualityReviewList,
  getCommissionStatusList
} from '@/api/anchorManage/ultimateViewList'
import { computed, onMounted, ref } from 'vue'
import AddNewHireModal from './components/AddNewHireModal.vue'
import AuditEditModal from './components/AuditEditModal.vue'
import type { BatchResult } from '@/types/anchor/ultimateViewList'
import BatchResultModal from './components/BatchResultModal.vue'
import { PaginationProps } from '@pureadmin/table'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'UltimateViewList'
})

// 质量状态选项列表
const qualityStatusOptions = ref<Array<{ value: string; label: string }>>([])

// 动态获取页面配置
const pageConfig = computed(() => getPageConfig(qualityStatusOptions.value))
const searchColumns = computed(() => pageConfig.value.searchColumns.value)
const tableColumns = computed(() => pageConfig.value.tableColumns)

// 搜索表单默认值
const filterDefaults = () => ({
  nickname: '',
  idNum: '',
  regionCode: '',
  unionName: '',
  timeRanger: [],
  reviewStatus: '',
  qualityStatus: ''
})

const searchForm = ref(filterDefaults())
const exportConfirmLoading = ref(false)

// 获取质量状态列表
const fetchQualityStatusOptions = async () => {
  try {
    const response = await getCommissionStatusList()

    // 转换接口返回的数据格式
    qualityStatusOptions.value =
      response.result?.map((item: any) => ({
        value: item.code,
        label: item.description
      })) || []
  } catch (error) {
    console.error('获取质量状态列表失败:', error)
  }
}

// 组件挂载时获取质量状态选项
onMounted(() => {
  fetchQualityStatusOptions()
})

// 新增录用 modal 相关
const addNewHireModalVisible = ref(false)

// 审核编辑 modal 相关
const auditEditModalVisible = ref(false)
const currentRowData = ref<any>(null)

// 批量修改结果相关
const batchResultModalVisible = ref(false)
const batchResult = ref<BatchResult>({
  success: [],
  fail: []
})

// 表格选择相关
const selectedRowKeys = ref<string[]>([])

// 处理搜索参数
const handleFormatParams = (params: any, pagination?: PaginationProps) => {
  const paramsVal = {
    ...params,
    startTime: params?.timeRanger?.[0] || '',
    endTime: params?.timeRanger?.[1] || '',
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  delete paramsVal['timeRanger']
  return paramsVal
}

// 使用 useTable hook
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
  fetchApi: getAnchorQualityReviewList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('anchor.ultimateViewList.getListFailed'), { type: 'error' })
  }
})

// 按钮处理函数
const handleExport = async () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  // 如果有选中的行，则只导出选中的数据
  if (selectedRowKeys.value && selectedRowKeys.value.length > 0) {
    params.selections = selectedRowKeys.value.join(',')
  }

  downloadFile(params)
    .catch(err => {
      console.error(err)
      message(t('anchor.ultimateViewList.downloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const handleBatchModify = async (file: any) => {
  try {
    const response = await batchEdit(file.raw)

    if (response.success) {
      // 处理成功和失败的结果
      batchResult.value.success = (response?.result?.success || []).map(
        msg => ({
          anchorId: msg.anchorId || '',
          message: msg.message || '',
          oldLevel: msg.oldLevel || '',
          newCommissionStatus: msg.newCommissionStatus || '',
          unionBossId: msg.unionBossId || '',
          status: 'success'
        })
      )

      batchResult.value.fail = (response?.result?.fail || []).map(msg => ({
        anchorId: msg.anchorId || '',
        message: msg.message || '',
        oldLevel: msg.oldLevel || '',
        newCommissionStatus: msg.newCommissionStatus || '',
        unionBossId: msg.unionBossId || '',
        status: 'fail'
      }))

      // 显示结果弹窗
      batchResultModalVisible.value = true
      onSearch() // 刷新表格数据
    } else {
      message(
        response.message || t('anchor.ultimateViewList.batchModifyFailed'),
        { type: 'error' }
      )
    }
  } catch (error) {
    console.error('批量修改失败:', error)
    message(t('anchor.ultimateViewList.batchModifyFailedRetry'), {
      type: 'error'
    })
  }
}
const handleBatchUpload = async file => {
  try {
    const response = await batchUpload(file.raw)

    if (response.success) {
      batchResult.value.success = (response?.result?.success || []).map(
        msg => ({
          anchorId: msg.anchorId || '',
          message: msg.message || '',
          oldLevel: msg.oldLevel || '',
          newCommissionStatus: msg.newCommissionStatus || msg.newLevel || '',
          unionBossId: msg.unionBossId || '',
          newLevel: msg.newLevel || '',
          status: 'success'
        })
      )

      batchResult.value.fail = (response?.result?.fail || []).map(msg => ({
        anchorId: msg.anchorId || '',
        message: msg.message || '',
        oldLevel: msg.oldLevel || '',
        newCommissionStatus: msg.newCommissionStatus || msg.newLevel || '',
        unionBossId: msg.unionBossId || '',
        status: 'fail'
      }))

      batchResultModalVisible.value = true
      onSearch()
    } else {
      message(
        response.message || t('anchor.ultimateViewList.batchModifyFailed'),
        { type: 'error' }
      )
    }
  } catch (error) {
    console.error(error)
    message(t('anchor.ultimateViewList.batchModifyFailedRetry'), {
      type: 'error'
    })
  }
}

const beforeUpload = (file: File) => {
  const isExcel =
    file.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.type === 'application/vnd.ms-excel'

  if (!isExcel) {
    message(t('anchor.ultimateViewList.onlyExcelAllowed'), { type: 'error' })
    return false
  }
  return true
}

const handleDownloadTemplate = async () => {
  try {
    await downloadTemplate()
    message(t('anchor.ultimateViewList.templateDownloadSuccess'), {
      type: 'success'
    })
  } catch (error) {
    console.error('下载模板失败:', error)
    message(
      error.message || t('anchor.ultimateViewList.templateDownloadFailed'),
      { type: 'error' }
    )
  }
}

const handleAddNewHire = () => {
  addNewHireModalVisible.value = true
}

const handleAddNewHireSuccess = () => {
  onSearch() // 刷新表格数据
}

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}
const handleAudit = (row: any) => {
  currentRowData.value = row
  auditEditModalVisible.value = true
}

const handleAuditSuccess = () => {
  fetchData() // 刷新表格数据
}

const onSelectionChange = (rows: any[]) => {
  // 从选中的行数据中提取 id
  selectedRowKeys.value = rows.map(row => row.id)
}
</script>

<template>
  <div class="page-anchor-ultimate-view-list">
    <el-card class="mt-1">
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :show-number="12"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('anchor.ultimateViewList.title')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <!-- 仅开发使用 -->
          <el-upload
            v-auth="'btn:batchModify:ultimateViewList'"
            action="#"
            class="mr-2"
            :auto-upload="false"
            :show-file-list="false"
            accept=".xls,.xlsx"
            :before-upload="beforeUpload"
            @change="handleBatchUpload"
          >
            <CustomButton
              scene="toolbar"
              type="success"
              :icon="Upload"
            >
              主播勋章登记
            </CustomButton>
          </el-upload>

          <CustomButton
            class="mr-2"
            preset="export"
            :loading="exportConfirmLoading"
            @click="handleExport"
          />

          <el-upload
            action="#"
            :auto-upload="false"
            :show-file-list="false"
            accept=".xls,.xlsx"
            class="mx-2"
            :before-upload="beforeUpload"
            @change="handleBatchModify"
          >
            <CustomButton
              scene="toolbar"
              type="primary"
              class="ml-2"
              :icon="Upload"
            >
              {{ t('anchor.ultimateViewList.batchModify') }}
            </CustomButton>
          </el-upload>

          <CustomButton
            scene="toolbar"
            type="primary"
            class="mr-2"
            :icon="Document"
            @click="handleDownloadTemplate"
          >
            {{ t('anchor.ultimateViewList.downloadTemplate') }}
          </CustomButton>

          <CustomButton
            scene="toolbar"
            type="primary"
            @click="handleAddNewHire"
          >
            {{ t('anchor.ultimateViewList.addNewHire') }}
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
            @selection-change="onSelectionChange"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #primaryReviewLevelSlot="{ row }">
              <span>
                {{
                  optionArrayToMap(qualityStatusOptions)[
                    row.primaryReviewLevel
                  ] || '-'
                }}
              </span>
            </template>

            <template #qualityStatusSlot="{ row }">
              <span>
                {{
                  optionArrayToMap(qualityStatusOptions)[row.qualityStatus] ||
                  '-'
                }}
              </span>
            </template>

            <template #action="{ row }">
              <CustomButton
                scene="operation"
                type="primary"
                link
                @click="handleAudit(row)"
              >
                {{ t('anchor.ultimateViewList.audit') }}
              </CustomButton>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <!-- 新增录用 Modal -->
    <AddNewHireModal
      v-model:visible="addNewHireModalVisible"
      :quality-status-options="qualityStatusOptions"
      :title="t('anchor.ultimateViewList.addNewHire')"
      @success="handleAddNewHireSuccess"
    />

    <!-- 审核编辑 Modal -->
    <AuditEditModal
      v-model:visible="auditEditModalVisible"
      :row-data="currentRowData"
      :quality-status-options="qualityStatusOptions"
      @success="handleAuditSuccess"
    />

    <!-- 批量修改结果 Modal -->
    <BatchResultModal
      v-model:visible="batchResultModalVisible"
      :batch-result="batchResult"
    />
  </div>
</template>
