<script setup lang="ts">
import { Download, Plus, Upload } from '@element-plus/icons-vue'
import {
  activateAnchor,
  deleteAnchor,
  downloadFile,
  getList,
  queryUnionList
} from '@/api/anchorManage/anchorList'
import { computed, onMounted, ref } from 'vue'
import { AnchorListFilter } from './types'
import CountryCascader from '@/components/common/CountryCascader.vue'
import UserAnchorModal from './components/UserAnchorModal.vue'
import dayjs from 'dayjs'
import { getPageConfig } from './pageConfig'
import { hasAuth } from '@/router/utils'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'AnchorList'
})

const filterDefaults = () => ({
  idNum: null,
  nickname: null,
  unionId: null,
  time: [
    dayjs().subtract(15, 'day').format('YYYY-MM-DD 00:00:00'), // 15天前 00:00:00
    dayjs().format('YYYY-MM-DD 23:59:59') // 今天 23:59:59
  ]
})

const countries = ref<string[][]>([])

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

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const searchForm = ref<AnchorListFilter>(filterDefaults())
const unionList = ref([])
const exportConfirmLoading = ref(false)
const importConfirmLoading = ref(false)
const userAnchorModalRef = ref<typeof UserAnchorModal>()
const pageConfig = computed(() => getPageConfig(unionList.value))

const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    startTime: params?.time?.[0] || '',
    endTime: params?.time?.[1] || '',
    shortCountryCodeList: params?.shortCountryCodeList?.join(',') || '',
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  delete paramsVal.time
  return paramsVal
}

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams: searchForm,
  fetchApi: getList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('anchorList.getAnchorListFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  countries.value = []
  searchForm.value = filterDefaults()
  onSearch()
}

const handleDownload = async () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  downloadFile(params)
    .catch(() => {
      message(t('common.fileDownloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const getUnionList = async () => {
  try {
    const res = await queryUnionList()

    if (res.success) {
      unionList.value = res.result || []
    }
  } catch (error) {
    console.error(error)
  }
}

const handleDelete = async row => {
  try {
    const res = await deleteAnchor(row.id)

    if (res.success) {
      message(res.message || t('anchorList.deleteSuccess'), { type: 'success' })
      onSearch()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
  }
}

const handleActivate = async row => {
  try {
    const res = await activateAnchor(row.id)

    if (res.success) {
      message(t('anchorList.recoverySuccess'), { type: 'success' })
      onSearch()
    }
  } catch (error) {
    console.error(error)
  }
}

const handleUploadBefore = () => {
  importConfirmLoading.value = true
  return true
}

const handleUploadSuccess = response => {
  importConfirmLoading.value = false
  if (response.success) {
    message(t('anchorList.fileUploadSuccess'), { type: 'success' })
    handleReset()
  } else {
    message(response.message, { type: 'error' })
  }
}

const handleUploadError = error => {
  importConfirmLoading.value = false
  message(error.message, { type: 'error' })
}

const handleAddAnchor = () => {
  userAnchorModalRef.value.addAnchor()
}

const handleEditAnchor = row => {
  userAnchorModalRef.value.editAnchor(row)
}

const getUnionName = (unionId: string) =>
  unionList.value.find(item => item.id === unionId)?.name || ''

onMounted(async () => {
  await getUnionList()
})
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
        <template #plus-field-region>
          <CountryCascader
            v-model="countries"
            label="国家"
            item-class="filter-select-country"
            item-style="width: 280px"
            :maxTags="1"
            @change="(val: string[]) => (searchForm.shortCountryCodeList = val)"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.anchorList')"
        :columns="pageConfig.tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            v-if="hasAuth('btn:addAnchor:anchorList')"
            type="primary"
            :icon="Plus"
            @click="handleAddAnchor"
          >
            {{ t('buttons.add') }}
          </el-button>

          <el-upload
            accept=".xlsx, .xls"
            style="margin: 0 10px"
            action="kiti-newadmin/zhongben-admin/userAnchor/importExcel"
            :headers="tokenHeader"
            :limit="1"
            :before-upload="handleUploadBefore"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :show-file-list="false"
          >
            <template #trigger>
              <el-button
                v-if="hasAuth('btn:importAnchor:anchorList')"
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
            :loading="exportConfirmLoading"
            :icon="Download"
            @click="handleDownload"
          >
            {{ t('buttons.export') }}
          </el-button>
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
            <template #avatar="{ row }">
              <el-avatar
                shape="square"
                :src="row.avatar"
              />
            </template>

            <template #unionName="{ row }">
              {{ getUnionName(row.unionId) }}
            </template>

            <template #operation="{ row }">
              <el-space
                v-if="hasAuth('content:tableOperateContent:anchorList')"
              >
                <el-button
                  link
                  type="primary"
                  @click="handleEditAnchor(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>

                <el-popconfirm
                  v-if="row.status === 0"
                  :title="t('tips.confirmDelete')"
                  placement="top"
                  @confirm="handleDelete(row)"
                >
                  <template #reference>
                    <el-button
                      link
                      type="danger"
                    >
                      {{ t('buttons.delete') }}
                    </el-button>
                  </template>
                </el-popconfirm>

                <el-popconfirm
                  v-if="row.status === 1"
                  :title="t('anchorList.confirmRecovery')"
                  placement="top"
                  @confirm="handleActivate(row)"
                >
                  <template #reference>
                    <el-button
                      link
                      type="info"
                    >
                      {{ t('buttons.recovery') }}
                    </el-button>
                  </template>
                </el-popconfirm>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <UserAnchorModal
      ref="userAnchorModalRef"
      :fetchData="onSearch"
      :unionList="unionList"
    />
  </div>
</template>
