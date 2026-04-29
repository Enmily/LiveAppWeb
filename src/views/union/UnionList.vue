<script setup lang="ts">
import type { Union, UnionQueryParams } from '@/views/union/types'
import {
  activeUnion,
  deleteUnion,
  exportUnionExcel,
  getUnionList
} from '@/api/union'
import PureTable from '@pureadmin/table'
import UnionModal from './components/UnionModal.vue'
import { UnionStatusEnum } from '@/views/union/constants'
import { getColumnsConfig } from './columnsConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'UnionList'
})

// 查询参数
const queryParam = ref<UnionQueryParams>({
  idNum: undefined,
  name: '',
  status: undefined,
  region: undefined
})

// 表格配置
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
  searchParams: queryParam,
  fetchApi: getUnionList,
  onError: err => {
    console.error(err)
    message(t('union.getListFailed'), {
      type: 'error'
    })
  }
})

const { searchColumns, columns } = getColumnsConfig()

// 弹窗相关
const unionModalRef = ref()
const isEditing = ref(false)
const importConfirmLoading = ref(false)
// 搜索重置
const onReset = () => {
  queryParam.value = {
    idNum: undefined,
    name: '',
    status: undefined,
    region: undefined
  }
  onSearch()
}

// 新增
const handleAdd = () => {
  isEditing.value = false
  unionModalRef.value?.open()
}

// 编辑
const handleEdit = (record: Union) => {
  if (record.status === UnionStatusEnum.DELETED) {
    return
  }

  isEditing.value = true
  unionModalRef.value?.open(record)
}

// 删除工会
const handleDelete = async (id: string) => {
  try {
    const res = await deleteUnion(id)

    if (res.success) {
      message(res.message || t('union.deleteSuccess'), { type: 'success' })
      await fetchData()
    } else {
      message(res.message || t('union.deleteFailed'), { type: 'warning' })
    }
  } catch {
    // 处理错误
  }
}

// 恢复工会
const handleActive = async (id: string) => {
  try {
    const res = await activeUnion(id)

    if (res.success) {
      message(res.message || t('union.restoreSuccess'), { type: 'success' })
      await fetchData()
    } else {
      message(res.message || t('union.restoreFailed'), { type: 'warning' })
    }
  } catch {
    // 处理错误
  }
}

// 导出Excel
const exportConfirmLoading = ref(false)
const handleExportXls = async () => {
  exportConfirmLoading.value = true
  try {
    await exportUnionExcel(queryParam.value)
    message(t('union.exportSuccess'), { type: 'success' })
  } catch {
    message(t('union.exportFailed'), { type: 'error' })
  } finally {
    exportConfirmLoading.value = false
  }
}

// 获取头像显示
const getAvatarView = (avatar: string) => avatar || '/default_avatar.png'

// 弹窗确认回调
const modalFormOk = () => {
  fetchData()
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
  if (response.success) {
    message(t('tips.operateSuccess'), { type: 'success' })
    onReset()
  } else {
    message(response.message, { type: 'error' })
  }
}

const handleUploadError = error => {
  importConfirmLoading.value = false
  message(error.message, { type: 'error' })
}
</script>

<template>
  <div>
    <el-card>
      <!-- 搜索区域 -->
      <PlusSearch
        v-model="queryParam"
        :columns="searchColumns"
        :show-number="5"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-2">
      <!-- 表格区域 -->
      <PureTableBar
        :title="t('union.unionList')"
        :columns="columns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-space>
            <CustomButton
              preset="add"
              @click="handleAdd"
            />

            <el-upload
              accept=".xlsx, .xls"
              style="margin: 0 10px"
              action="kiti-newadmin/zhongben-admin/anchor/importExcel"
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
              preset="export"
              :loading="exportConfirmLoading"
              @click="handleExportXls()"
            />
          </el-space>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :columns="dynamicColumns"
            :data="tableData"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <!-- 头像插槽 -->
            <template #avatar="{ row }">
              <el-avatar
                shape="square"
                :size="50"
                :src="getAvatarView(row.avatar)"
                fit="cover"
              />
            </template>

            <!-- 操作插槽 -->
            <template #action="{ row }">
              <CustomButton
                v-if="row.status !== UnionStatusEnum.DELETED"
                preset="edit"
                @click="handleEdit(row)"
              />

              <template v-if="row.status === UnionStatusEnum.DELETED">
                <CustomButton
                  scene="operation"
                  type="danger"
                >
                  {{ t('union.deleted') }}
                </CustomButton>

                <CustomButton
                  scene="operation"
                  type="success"
                  @click="handleActive(row.id)"
                >
                  {{ t('union.restore') }}
                </CustomButton>
              </template>

              <template v-else>
                <el-popconfirm
                  :title="t('union.confirmDeleteMessage')"
                  :confirm-button-text="t('buttons.confirm')"
                  :cancel-button-text="t('buttons.cancel')"
                  placement="top"
                  @confirm="handleDelete(row.id)"
                >
                  <template #reference>
                    <CustomButton preset="delete" />
                  </template>
                </el-popconfirm>
              </template>
            </template>
          </PureTable>
        </template>
      </PureTableBar>

      <!-- 弹窗组件 -->
      <UnionModal
        ref="unionModalRef"
        :is-editing="isEditing"
        @ok="modalFormOk"
      />
    </el-card>
  </div>
</template>
