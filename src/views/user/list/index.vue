<script setup lang="tsx">
import { type NewUserListSearchParams, type NewUserListTableRow } from './types'
import { computed, provide, ref } from 'vue'
import { downloadFile, fetchUserList } from '@/api/userList'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import type { PaginationProps } from '@pureadmin/table'
import { hasAuth } from '@/router/utils'
import { isBindableAppSource } from './columnsConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

import BatchSetBasicCountryCodeModal from '@/components/user/BatchSetBasicCountryCodeModal.vue'
import BindAccountModal from './components/BindAccountModal.vue'
import DealFormModal from '@/components/user/DealFormModal.vue'
import DetailInfoModal from '@/components/user/DetailInfoModal.vue'
import DomainListConfigModal from './components/DomainListConfigModal.vue'
import SetBasicCountryCodeModal from '@/components/user/SetBasicCountryCodeModal.vue'
import SetPhoneExemptionModal from '@/components/user/SetPhoneExemptionModal.vue'
import SetSexModal from '@/components/user/SetSexModal.vue'
import SetUserDistributionModal from '@/components/user/SetUserDistributionModal.vue'
import SetUserEmailModal from '@/components/user/SetUserEmailModal.vue'
import SetUserLevelModal from '@/components/user/SetUserLevelModal.vue'
import SetUserVipModal from '@/components/user/SetUserVipModal.vue'

defineOptions({
  name: 'UserManageList'
})

const USER_LIST_ADVANCED_OPERATE_AUTH = 'btn:userList:advancedOperate'
const canShowAdvancedOperations = computed(() =>
  hasAuth(USER_LIST_ADVANCED_OPERATE_AUTH)
)

const tableRef = ref<PureTableInstance>()
const dealFormRef = ref<InstanceType<typeof DealFormModal>>()
const setUserLevelRef = ref<InstanceType<typeof SetUserLevelModal>>()
const setSexRef = ref<InstanceType<typeof SetSexModal>>()
const setUserVipRef = ref<InstanceType<typeof SetUserVipModal>>()
const setUserDistributionRef =
  ref<InstanceType<typeof SetUserDistributionModal>>()
const setEmailRef = ref<InstanceType<typeof SetUserEmailModal>>()
const setPhoneExemptionRef = ref<InstanceType<typeof SetPhoneExemptionModal>>()
const setBasicCountryCodeRef =
  ref<InstanceType<typeof SetBasicCountryCodeModal>>()
const batchSetBasicCountryCodeRef =
  ref<InstanceType<typeof BatchSetBasicCountryCodeModal>>()
const detailInfoRef = ref<InstanceType<typeof DetailInfoModal>>()
const domainListConfigRef = ref<InstanceType<typeof DomainListConfigModal>>()
const bindAccountRef = ref<InstanceType<typeof BindAccountModal>>()

const multipleSelection = ref<NewUserListTableRow[]>([])
const onSelectionChange = (rows: NewUserListTableRow[]) => {
  multipleSelection.value = rows
}
const clearSelection = () => {
  multipleSelection.value = []
  tableRef.value.getTableRef().clearSelection()
}

const searchForm = ref<NewUserListSearchParams>({
  req: {}
})

type UserListQueryParams = NewUserListSearchParams & {
  startRegisterTime?: string
  endRegisterTime?: string
}

const handleFormatParams = (
  params: NewUserListSearchParams,
  pagination?: PaginationProps
): UserListQueryParams => {
  const paramsVal: UserListQueryParams = {
    ...params,
    startRegisterTime: params?.req.endTime?.[0],
    endRegisterTime: params?.req.endTime?.[1],
    pageNo: pagination?.currentPage || 1,
    pageSize: pagination?.pageSize || 20
  }

  delete (paramsVal as any).req.endTime

  return paramsVal
}

const {
  tableData,
  loading,
  loadingConfig,
  pagination,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch: onTableSearch,
  refreshKeepPage
} = useTable<NewUserListSearchParams, NewUserListTableRow>({
  searchParams: searchForm,
  fetchApi: fetchUserList,
  transformParams: handleFormatParams,
  immediate: true
})

const onSearch = () => {
  pagination.value.currentPage = 1
  onTableSearch()
}
const onReset = () => {
  searchForm.value.req = {}
  pagination.value.currentPage = 1
  onTableSearch()
}

const exportConfirmLoading = ref(false)
const handleDownload = () => {
  exportConfirmLoading.value = true
  downloadFile({
    ...searchForm.value,
    selections: multipleSelection.value.map(item => item.id).join(',')
  })
    .catch(err => {
      console.error(err)
      message(t('tips.exportFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const handleDetail = (row: NewUserListTableRow) => {
  detailInfoRef.value.open(row)
}

const handleDealUser = (row: NewUserListTableRow) => {
  dealFormRef.value.edit(row)
}

const handleUseLevel = (row: NewUserListTableRow) => {
  if (setUserLevelRef.value) {
    setUserLevelRef.value.edit(row)
  }
}

const handleEditSex = (row: NewUserListTableRow) => {
  setSexRef.value.open(row)
}

const handleEditLevel = (row: NewUserListTableRow) => {
  setUserDistributionRef.value.open(row)
}

const handleEditEmail = (row: NewUserListTableRow) => {
  setEmailRef.value.open(row)
}

const handleSetPhoneExemption = (row: NewUserListTableRow) => {
  if (setPhoneExemptionRef.value) {
    setPhoneExemptionRef.value.edit(row)
  }
}

const handleSetBasicCountryCode = (row: NewUserListTableRow) => {
  setBasicCountryCodeRef.value?.edit(row)
}

const handleDomainListConfig = (row: NewUserListTableRow) => {
  domainListConfigRef.value?.open(row)
}

const handleBindAccount = (row: NewUserListTableRow) => {
  if (isBindableAppSource(row.appSource)) {
    bindAccountRef.value?.open(row)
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

const handleBatchSetBasicCountryCode = () => {
  batchSetBasicCountryCodeRef.value?.open()
}

// 初始加载由 useTable immediate 控制

provide('fetchData', onTableSearch)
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
              v-model="searchForm.req.minAge"
              :placeholder="t('userList.placeholders.min')"
              :min="0"
              :max="100"
              controls-position="right"
              class="flex-1"
            />

            <span class="px-1 text-gray-500">-</span>

            <el-input-number
              v-model="searchForm.req.maxAge"
              :placeholder="t('userList.placeholders.max')"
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
        :title="t('userList.title')"
        :columns="getTableColumns()"
        @refresh="onTableSearch"
      >
        <template #buttons>
          <CustomButton
            v-if="canShowAdvancedOperations && multipleSelection.length > 0"
            type="primary"
            @click="handleSetUserVip"
          >
            {{ t('userList.buttons.setVip') }}
          </CustomButton>

          <CustomButton
            v-if="canShowAdvancedOperations"
            type="primary"
            @click="handleBatchSetBasicCountryCode"
          >
            {{ t('userList.buttons.batchSetBasicCountryCode') }}
          </CustomButton>

          <CustomButton
            v-if="canShowAdvancedOperations"
            preset="export"
            type="primary"
            :loading="exportConfirmLoading"
            @click="handleDownload"
          />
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
            @page-current-change="onPageCurrentChange"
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
                <CustomButton
                  scene="operation"
                  type="primary"
                  @click="handleDetail(row)"
                >
                  {{ t('userList.buttons.detail') }}
                </CustomButton>

                <CustomButton
                  v-if="canShowAdvancedOperations"
                  scene="operation"
                  type="primary"
                  @click="handleDealUser(row)"
                >
                  {{ t('userList.buttons.handle') }}
                </CustomButton>

                <el-dropdown
                  v-if="canShowAdvancedOperations"
                  trigger="click"
                >
                  <CustomButton
                    scene="operation"
                    type="primary"
                  >
                    {{ t('userList.buttons.more') }}
                  </CustomButton>

                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item>
                        <CustomButton
                          scene="dropdown"
                          @click="handleUseLevel(row)"
                        >
                          {{ t('userList.buttons.configLevel') }}
                        </CustomButton>
                      </el-dropdown-item>

                      <el-dropdown-item>
                        <CustomButton
                          scene="dropdown"
                          @click="handleEditSex(row)"
                        >
                          {{ t('userList.buttons.editSex') }}
                        </CustomButton>
                      </el-dropdown-item>

                      <el-dropdown-item>
                        <CustomButton
                          scene="dropdown"
                          @click="handleEditLevel(row)"
                        >
                          {{ t('userList.buttons.editSuperior') }}
                        </CustomButton>
                      </el-dropdown-item>

                      <el-dropdown-item>
                        <CustomButton
                          scene="dropdown"
                          @click="handleEditEmail(row)"
                        >
                          {{ t('userList.buttons.editEmail') }}
                        </CustomButton>
                      </el-dropdown-item>

                      <el-dropdown-item>
                        <CustomButton
                          scene="dropdown"
                          @click="handleSetPhoneExemption(row)"
                        >
                          {{ t('userList.buttons.phoneExemption') }}
                        </CustomButton>
                      </el-dropdown-item>

                      <el-dropdown-item>
                        <CustomButton
                          scene="dropdown"
                          @click="handleSetBasicCountryCode(row)"
                        >
                          {{ t('userList.buttons.setBasicCountryCode') }}
                        </CustomButton>
                      </el-dropdown-item>

                      <el-dropdown-item>
                        <CustomButton
                          scene="dropdown"
                          @click="handleDomainListConfig(row)"
                        >
                          {{ t('userList.detail.sections.domain') }}
                        </CustomButton>
                      </el-dropdown-item>

                      <el-dropdown-item
                        v-if="isBindableAppSource(row.appSource)"
                      >
                        <CustomButton
                          scene="dropdown"
                          @click="handleBindAccount(row)"
                        >
                          {{ t('userList.buttons.bindAccount') }}
                        </CustomButton>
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

    <DetailInfoModal
      ref="detailInfoRef"
      @success="refreshKeepPage"
    />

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

    <SetBasicCountryCodeModal ref="setBasicCountryCodeRef" />

    <BatchSetBasicCountryCodeModal ref="batchSetBasicCountryCodeRef" />

    <DomainListConfigModal ref="domainListConfigRef" />

    <BindAccountModal
      ref="bindAccountRef"
      @success="refreshKeepPage"
    />
  </div>
</template>
