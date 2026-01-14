<script setup lang="ts">
import type { LoadingConfig, PaginationProps } from '@pureadmin/table'
import type { UserListSearchParams, UserListTableRow } from './types'
import { downloadFile, getListData } from '@/api/userList'
import { getSearchColumns, tableColumns } from './columnsConfig'
import { onMounted, provide, reactive, ref } from 'vue'
import DealFormModal from '@/components/user/DealFormModal.vue'
import DetailInfoModal from '@/components/user/DetailInfoModal.vue'
import SetPhoneExemptionModal from '@/components/user/SetPhoneExemptionModal.vue'
import SetSexModal from '@/components/user/SetSexModal.vue'
import SetUserDistributionModal from '@/components/user/SetUserDistributionModal.vue'
import SetUserEmailModal from '@/components/user/SetUserEmailModal.vue'
import SetUserLevelModal from '@/components/user/SetUserLevelModal.vue'
import SetUserVipModal from '@/components/user/SetUserVipModal.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'UserManageList'
})

const tableRef = ref<PureTableInstance>()
const dealFormRef = ref<typeof DealFormModal>()
const setUserLevelRef = ref<typeof SetUserLevelModal>()
const setSexRef = ref<typeof SetSexModal>()
const setUserVipRef = ref<typeof SetUserVipModal>()
const setUserDistributionRef = ref<typeof SetUserDistributionModal>()
const setEmailRef = ref<typeof SetUserEmailModal>()
const setPhoneExemptionRef = ref<typeof SetPhoneExemptionModal>()
const detailInfoRef = ref<typeof DetailInfoModal>()

const tableData = ref([])
const loading = ref(false)
const loadingConfig = reactive<LoadingConfig>({
  text: 'Loading...',
  background: 'rgba(240, 240, 240, 0.5)'
})

const multipleSelection = ref<UserListTableRow[]>([])

const pagination = reactive<PaginationProps>({
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 40, 60, 100],
  total: 0,
  align: 'right',
  background: true,
  size: 'default'
})
const onPageChange = (page: number) => {
  pagination.currentPage = page
  fetchData()
}
const onPageSizeChange = (val: number) => {
  pagination.pageSize = val
  fetchData()
}
const onSelectionChange = (rows: UserListTableRow[]) => {
  multipleSelection.value = rows
}
const clearSelection = () => {
  multipleSelection.value = []
  tableRef.value.getTableRef().clearSelection()
}

const searchForm = ref<UserListSearchParams>({
  status: null,
  minAge: null,
  maxAge: null
})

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
    console.error(e)
    message('查询失败', { type: 'error' })
  } finally {
    loading.value = false
  }
}

const onSearch = () => {
  pagination.currentPage = 1
  fetchData()
}
const onReset = () => {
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
  detailInfoRef.value.open(row)
}

const handleDealUser = (row: UserListTableRow) => {
  dealFormRef.value.edit(row)
}

const handleUseLevel = (row: UserListTableRow) => {
  if (setUserLevelRef.value) {
    setUserLevelRef.value.edit(row)
  }
}

const handleEditSex = (row: UserListTableRow) => {
  setSexRef.value.open(row)
}

const handleEditLevel = (row: UserListTableRow) => {
  setUserDistributionRef.value.open(row)
}

const handleEditEmail = (row: UserListTableRow) => {
  if (setEmailRef.value) {
    setEmailRef.value.open(row)
  }
}

const handleSetPhoneExemption = (row: UserListTableRow) => {
  if (setPhoneExemptionRef.value) {
    setPhoneExemptionRef.value.edit(row)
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

onMounted(() => {
  fetchData()
})

const headerCellStyle = {
  background: 'var(--el-fill-color-light)',
  color: 'var(--el-text-color-primary)'
}

provide('fetchData', fetchData)
</script>

<template>
  <div class="user-list-page">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="getSearchColumns()"
        :show-number="12"
        label-width="100"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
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

    <el-card class="mt-2">
      <PureTableBar
        title="用户列表"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            v-if="multipleSelection.length > 0"
            type="primary"
            @click="handleSetUserVip"
          >
            设置用户 VIP
          </el-button>

          <el-button
            type="primary"
            @click="handleDownload"
          >
            {{ t('buttons.export') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="idNum"
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @selection-change="onSelectionChange"
            @page-current-change="onPageChange"
            @page-size-change="onPageSizeChange"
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

                      <el-dropdown-item>
                        <el-button
                          link
                          @click="handleSetPhoneExemption(row)"
                        >
                          手机号豁免
                        </el-button>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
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

    <SetPhoneExemptionModal ref="setPhoneExemptionRef" />
  </div>
</template>
