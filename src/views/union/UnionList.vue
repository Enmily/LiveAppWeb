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
import { Upload } from '@element-plus/icons-vue'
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
const handleExportXls = async () => {
  try {
    await exportUnionExcel(queryParam.value)
    message(t('union.exportSuccess'), { type: 'success' })
  } catch {
    message(t('union.exportFailed'), { type: 'error' })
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
            <el-button
              type="primary"
              @click="handleAdd"
            >
              <template #icon>
                <IconifyIconOnline icon="ep:plus" />
              </template>
              {{ t('buttons.add') }}
            </el-button>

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
                <el-button
                  type="primary"
                  :icon="Upload"
                  :loading="importConfirmLoading"
                >
                  {{ t('buttons.import') }}
                </el-button>
              </template>
            </el-upload>

            <el-button
              type="primary"
              @click="handleExportXls()"
            >
              <template #icon>
                <IconifyIconOnline icon="ep:download" />
              </template>
              {{ t('buttons.export') }}
            </el-button>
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
              <el-button
                v-if="row.status !== UnionStatusEnum.DELETED"
                type="primary"
                size="small"
                link
                @click="handleEdit(row)"
              >
                {{ t('union.edit') }}
              </el-button>

              <template v-if="row.status === UnionStatusEnum.DELETED">
                <el-button
                  type="danger"
                  size="small"
                  link
                >
                  {{ t('union.deleted') }}
                </el-button>

                <el-button
                  type="success"
                  size="small"
                  link
                  @click="handleActive(row.id)"
                >
                  {{ t('union.restore') }}
                </el-button>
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
                    <el-button
                      type="danger"
                      size="small"
                      link
                    >
                      {{ t('union.delete') }}
                    </el-button>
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
