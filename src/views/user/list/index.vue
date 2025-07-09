<script setup lang="tsx">
import type { LoadingConfig, PaginationProps } from '@pureadmin/table'
import { UserListSearchParams, UserListTableRow } from '@/types/user'
import { downloadFile, getListData } from '@/api/UserList'
import { onMounted, provide, reactive, ref } from 'vue'
import { searchColumns, tableColumns } from './columnsConfig'
import DealFormModal from './DealFormModal.vue'
import DetailInfoModal from './DetailInfoModal.vue'
import SetSexModal from './SetSexModal.vue'
import SetUserDistributionModal from './SetUserDistributionModal.vue'
import SetUserEmailModal from './SetUserEmailModal.vue'
import SetUserLevelModal from './SetUserLevelModal.vue'
import SetUserVipModal from './SetUserVipModal.vue'
import { message } from '@/utils/message'

const tableData = ref([])
const loading = ref(false)
const loadingConfig = reactive<LoadingConfig>({
  text: 'Loading...',
  background: 'rgba(240, 240, 240, 0.5)'
})

const multipleSelection = ref<UserListTableRow[]>([])

const pagination = reactive<PaginationProps>({
  pageSize: 20,
  currentPage: 1,
  pageSizes: [20, 40, 60],
  total: 0
})
const searchForm = ref<UserListSearchParams>({
  status: '0',
  minAge: null,
  maxAge: null
})

const tableRef = ref()
const dealFormRef = ref<typeof DealFormModal>()
const setUserLevelRef = ref<typeof SetUserLevelModal>()
const setSexRef = ref<typeof SetSexModal>()
const setUserVipRef = ref<typeof SetUserVipModal>()
const setUserDistributionRef = ref<typeof SetUserDistributionModal>()
const setEmailRef = ref<typeof SetUserEmailModal>()
const detailInfoRef = ref<typeof DetailInfoModal>()

const handleSearch = () => {
  pagination.currentPage = 1
  fetchData()
}
const handleReset = () => {
  searchForm.value.name = ''
  searchForm.value.age = null
  pagination.currentPage = 1
  fetchData()
}

const handleDownload = () => {
  downloadFile({
    ...searchForm.value,
    selections: multipleSelection.value.map(item => item.id).join(',')
  }).catch(err => {
    console.error('文件下载失败:', err)
    message('文件下载失败', { type: 'error' })
  })
}

const handleDetail = (row: UserListTableRow) => {
  detailInfoRef.value?.open(row)
}

const handleDealUser = (row: UserListTableRow) => {
  dealFormRef.value?.edit(row)
}

const handleUseLevel = (row: UserListTableRow) => {
  if (setUserLevelRef.value) {
    setUserLevelRef.value.edit(row)
  }
}

const handleEditSex = (row: UserListTableRow) => {
  setSexRef.value?.open(row)
}

const handleEditLevel = (row: UserListTableRow) => {
  setUserDistributionRef.value?.open(row)
}

const handleEditEmail = (row: UserListTableRow) => {
  if (setEmailRef.value) {
    setEmailRef.value.open(row)
  }
}

const handleSetUserVip = () => {
  if (setUserVipRef.value) {
    const ids = multipleSelection.value.map(item => item.id).join(',')
    const nicknames = multipleSelection.value
      .map(item => item.nickname)
      .join('、')

    setUserVipRef.value.open(ids, nicknames)
  }
}

const fetchData = async () => {
  loading.value = true
  const params = {
    ...searchForm.value,
    startRegisterTime: searchForm.value?.endTime?.[0],
    endRegisterTime: searchForm.value?.endTime?.[1],
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  delete params.endTime

  try {
    const res = await getListData(params)

    tableData.value = res.result.records || []
    pagination.total = res.result.total || 0
  } catch (e) {
    //
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()
})

const onPageChange = (page: number) => {
  pagination.currentPage = page
  fetchData()
}

const handleSelectionChange = (vals: UserListTableRow[]) => {
  multipleSelection.value = vals
}

const clearSelection = () => {
  multipleSelection.value = []
  const { clearSelection } = tableRef.value.getTableRef()

  clearSelection()
}

const headerCellStyle = {
  background: 'var(--el-fill-color-light)',
  color: 'var(--el-text-color-primary)'
}

provide('fetchData', fetchData)
</script>

<template>
  <div class="user-list-page">
    <el-card class="mb-2">
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :show-number="12"
        label-width="100"
        label-position="right"
        @search="handleSearch"
        @reset="handleReset"
      >
        <!-- 自定义年龄区间字段 -->
        <template #plus-field-ageRange>
          <div class="flex items-center gap-2 w-full">
            <el-input-number
              v-model="searchForm.minAge"
              placeholder="最小值"
              :min="0"
              :max="100"
              controls-position="right"
              class="flex-1"
            />
            <span class="px-1 text-gray-500">-</span>
            <el-input-number
              v-model="searchForm.maxAge"
              placeholder="最大值"
              :min="0"
              :max="100"
              controls-position="right"
              class="flex-1"
            />
          </div>
        </template>
      </PlusSearch>
    </el-card>

    <el-card style="margin: 10px 0">
      <el-space style="float: right; margin: -5px 20px 10px">
        <el-button
          type="primary"
          @click="handleDownload"
        >
          导出
        </el-button>
        <el-button
          v-if="multipleSelection.length > 0"
          type="primary"
          @click="handleSetUserVip"
        >
          设置用户 VIP
        </el-button>
      </el-space>
    </el-card>

    <el-card>
      <PureTable
        ref="tableRef"
        border
        :header-cell-style="headerCellStyle"
        row-key="id"
        alignWhole="center"
        :data="tableData"
        :columns="tableColumns"
        :pagination="pagination"
        :loading="loading"
        :loading-config="loadingConfig"
        @selection-change="handleSelectionChange"
        @page-current-change="onPageChange"
      >
        <template #avatar="{ row }">
          <el-avatar
            shape="square"
            :src="row.avatar"
          />
        </template>

        <template #operation="{ row }">
          <el-space>
            <el-button
              link
              type="primary"
              @click="handleDetail(row)"
            >
              详情
            </el-button>
            <el-button
              link
              type="primary"
              @click="handleDealUser(row)"
            >
              处理
            </el-button>

            <el-dropdown trigger="click">
              <el-button
                type="primary"
                link
              >
                更多...
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>
                    <el-button
                      link
                      @click="handleUseLevel(row)"
                    >
                      配置等级
                    </el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button
                      link
                      @click="handleEditSex(row)"
                    >
                      修改性别
                    </el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button
                      link
                      @click="handleEditLevel(row)"
                    >
                      修改上级
                    </el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button
                      link
                      @click="handleEditEmail(row)"
                    >
                      邮箱修改
                    </el-button>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </el-space>
        </template>
      </PureTable>
    </el-card>

    <DetailInfoModal ref="detailInfoRef" />
    <DealFormModal ref="dealFormRef" />
    <SetUserLevelModal ref="setUserLevelRef" />
    <SetSexModal ref="setSexRef" />
    <SetUserDistributionModal ref="setUserDistributionRef" />
    <SetUserVipModal
      ref="setUserVipRef"
      :clearSelection="clearSelection"
    />
    <SetUserEmailModal ref="setEmailRef" />
  </div>
</template>
