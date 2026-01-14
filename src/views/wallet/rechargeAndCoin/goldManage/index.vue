<script lang="ts" setup>
import { getSearchColumns, getTableColumns } from './pageConfig'
import type { GoldManageFilter } from './types'
import GoldTypeModal from './components/GoldTypeModal.vue'
import { message } from '@/utils/message'
import { queryGoldManageList } from '@/api/wallet/goldManage'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const filterDefaults = () => ({
  gold: null,
  sendGold: null,
  payType: ''
})

const searchForm = ref<GoldManageFilter>(filterDefaults())
const isEdit = ref(false)
const modalForm = ref<typeof GoldTypeModal>()

const rules = {
  gold: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }],
  sendGold: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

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
  fetchApi: queryGoldManageList,
  onError: err => {
    console.error(err)
    message(t('wallet.goldManage.getGoldManageListFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleEdit = row => {
  isEdit.value = true
  modalForm.value.open(row)
}

const handleAdd = () => {
  isEdit.value = false
  modalForm.value.open()
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="getSearchColumns()"
        needValidate
        :hasErrorTip="false"
        :rules="rules"
        :hasUnfold="false"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.goldManage')"
        :columns="getTableColumns()"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleAdd"
          >
            {{ t('buttons.add') }}
          </el-button>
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
              <el-button
                link
                type="primary"
                @click="handleEdit(row)"
              >
                {{ t('buttons.edit') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <GoldTypeModal
      ref="modalForm"
      :isEdit="isEdit"
      :handlePageList="fetchData"
    />
  </div>
</template>
