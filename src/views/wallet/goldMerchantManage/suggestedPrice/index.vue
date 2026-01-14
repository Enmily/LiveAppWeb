<script setup lang="ts">
import {
  GoldMerchantSuggestedPriceListItem,
  GoldMerchantSuggestedPriceSearchParams
} from './types'
import {
  deleteGoldMerchantSuggestedSellingPrice,
  getGoldMerchantSuggestedSellingPriceList
} from '@/api/wallet/goldMerchantManage/suggest'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { ref, useTemplateRef } from 'vue'
import AddOrEditSuggestedPriceModal from './components/AddOrEditSuggestedPriceModal.vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GoldMerchantSuggestedSellingPrice'
})

const searchParams = ref<GoldMerchantSuggestedPriceSearchParams>({})
const modalRef = useTemplateRef('modalRef')

const {
  tableData,
  pagination,
  loading,
  loadingConfig,
  headerCellStyle,
  fetchData,
  onSearch,
  onPageCurrentChange,
  onPageSizeChange
} = useTable({
  searchParams,
  fetchApi: getGoldMerchantSuggestedSellingPriceList
})

const handleAdd = () => {
  modalRef.value.open('add')
}

const handleEdit = (row: GoldMerchantSuggestedPriceListItem) => {
  modalRef.value.open('edit', row)
}

const handleDelete = async (row: GoldMerchantSuggestedPriceListItem) => {
  await deleteGoldMerchantSuggestedSellingPrice({
    id: row.id
  })
  fetchData()
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="getSearchColumns()"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onSearch"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.goldMerchantSuggestedSellingPrice')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleAdd"
          >
            <el-icon class="el-icon--left">
              <IconifyIconOnline icon="ep:plus" />
            </el-icon>
            {{ t('buttons.add') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="id"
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
            <template #operation="{ row }">
              <el-space>
                <el-button
                  type="primary"
                  link
                  @click="handleEdit(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>

                <el-popconfirm
                  :title="t('tips.confirmDelete')"
                  placement="top"
                  :confirm-button-text="t('buttons.confirm')"
                  :cancel-button-text="t('buttons.cancel')"
                  @confirm="handleDelete(row)"
                >
                  <template #reference>
                    <el-button
                      type="danger"
                      link
                    >
                      {{ t('buttons.delete') }}
                    </el-button>
                  </template>
                </el-popconfirm>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <AddOrEditSuggestedPriceModal
      ref="modalRef"
      @confirm="fetchData"
    />
  </div>
</template>
