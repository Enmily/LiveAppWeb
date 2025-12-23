<script setup lang="ts">
import {
  type GoldMerchantListItem,
  type GoldMerchantSearchParams,
  GoldMerchantStatusEnum
} from './types'
import {
  activateGoldMerchant,
  exportGoldMerchantList,
  freezeGoldMerchant,
  getGoldMerchantList
} from '@/api/wallet/goldMerchantManage/list'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { onMounted, ref, useTemplateRef } from 'vue'
import CountrySelect from './components/CountrySelect.vue'
import Download from '~icons/ep/download'
import GoldMerchantAddModal from './components/GoldMerchantAddModal.vue'
import GoldMerchantEditModal from './components/GoldMerchantEditModal.vue'
import Plus from '~icons/ep/plus'
import { filterEmptyParams } from '@kiti/utils'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GoldMerchantList'
})

// 组件实例
const tableRef = ref<PureTableInstance>()
const editRef = useTemplateRef('goldMerchantEditModalRef')
const addRef = useTemplateRef('goldMerchantAddModalRef')
const searchParams = ref<GoldMerchantSearchParams>({
  forTest: 0
})

const {
  fetchData,
  pagination,
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams,
  fetchApi: getGoldMerchantList,
  transformParams: (params, pagination) => ({
    ...params,
    // forTest 值为1时仅为测试账号，0时列表为除测试账号，不传参为全部账号
    forTest: params.forTest === 0 ? 0 : null,
    startTime: params?.endTime?.[0],
    endTime: params?.endTime?.[1],
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  })
})

const warningText = ref('')

const onReset = () => {
  searchParams.value = {
    forTest: 0
  }
  onSearch()
}

const handleCreate = () => {
  addRef.value.open()
}

const handleExport = () => {
  const params = {
    ...searchParams.value,
    forTest: searchParams.value.forTest === 0 ? 0 : null,
    startTime: searchParams.value?.endTime?.[0],
    endTime: searchParams.value?.endTime?.[1]
  }

  exportGoldMerchantList(filterEmptyParams(params)).catch(err => {
    console.error(err)
    message(t('tips.exportFailed'), { type: 'error' })
  })
}

const handleEdit = (row: GoldMerchantListItem) => {
  editRef.value.open(row)
}

const handleFreeze = (row: GoldMerchantListItem) => {
  warningText.value = t('wallet.goldMerchantManageList.confirmFreeze', {
    name: row.nickname
  })
}

const onFreezeConfirm = async (row: GoldMerchantListItem) => {
  try {
    await freezeGoldMerchant({ id: row.id })
    message(t('wallet.goldMerchantManageList.freezeSuccess'), {
      type: 'success'
    })
    fetchData()
  } catch (error) {
    console.error('冻结失败', error)
    message(t('wallet.goldMerchantManageList.freezeFailed'), { type: 'error' })
  }
}

const handleActivate = (row: GoldMerchantListItem) => {
  warningText.value = t('wallet.goldMerchantManageList.confirmActivate', {
    name: row.nickname
  })
}

const onActivateConfirm = async (row: GoldMerchantListItem) => {
  try {
    await activateGoldMerchant({ id: row.id })
    message(t('wallet.goldMerchantManageList.activateSuccess'), {
      type: 'success'
    })
    fetchData()
  } catch (error) {
    console.error('激活失败', error)
    message(t('wallet.goldMerchantManageList.activateFailed'), {
      type: 'error'
    })
  }
}

const onConfirm = (row: GoldMerchantListItem) => {
  if (row.status === GoldMerchantStatusEnum.ACTIVE) {
    onFreezeConfirm(row)
  } else {
    onActivateConfirm(row)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="getSearchColumns()"
        :show-number="12"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      >
        <!-- 自定义售卖国家 -->
        <template #plus-field-sellingCountryCodes>
          <CountrySelect
            v-model="searchParams.sellingCountryCodes"
            :max-collapse-tags="5"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="$t('menus.goldMerchantList')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleCreate"
          >
            <template #icon><Plus /></template>

            <template #default>{{ t('buttons.add') }}</template>
          </el-button>

          <el-button
            type="primary"
            @click="handleExport"
          >
            <template #icon><Download /></template>

            <template #default>{{ t('buttons.export') }}</template>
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
                <el-button
                  link
                  type="primary"
                  @click="handleEdit(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>

                <el-popconfirm
                  :title="warningText"
                  placement="top"
                  :confirm-button-text="t('buttons.confirm')"
                  :cancel-button-text="t('buttons.cancel')"
                  @confirm="onConfirm(row)"
                >
                  <template #reference>
                    <template
                      v-if="row.status === GoldMerchantStatusEnum.FREEZE"
                    >
                      <el-button
                        link
                        type="primary"
                        @click="handleActivate(row)"
                      >
                        {{ t('status.activate') }}
                      </el-button>
                    </template>

                    <template v-else>
                      <el-button
                        link
                        type="danger"
                        @click="handleFreeze(row)"
                      >
                        {{ t('status.freeze') }}
                      </el-button>
                    </template>
                  </template>
                </el-popconfirm>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <GoldMerchantAddModal
      ref="goldMerchantAddModalRef"
      @confirm="fetchData"
    />

    <GoldMerchantEditModal
      ref="goldMerchantEditModalRef"
      @confirm="fetchData"
    />
  </div>
</template>
