<script setup lang="ts">
import type { FilterRecord, FilterSearchParams } from '../types'
import {
  getFilterPage,
  updateFilterStatus
} from '@/api/platform/whiteListCenter'
import { ElMessageBox } from 'element-plus'
import FilterEditModal from './FilterEditModal.vue'
import { FilterStatus } from '../types'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()
const { searchColumns, filterTableColumns } = getPageConfig()

const filterDefaults = (): FilterSearchParams => ({
  filterId: undefined,
  filterName: ''
})

const searchForm = ref<FilterSearchParams>(filterDefaults())
const editModalRef = ref<InstanceType<typeof FilterEditModal>>()

const {
  tableData,
  loading,
  loadingConfig,
  pagination,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable<FilterSearchParams, FilterRecord>({
  searchParams: searchForm,
  fetchApi: getFilterPage,
  immediate: true
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleAdd = () => {
  editModalRef.value?.open()
}

const handleEdit = (row: FilterRecord) => {
  editModalRef.value?.open(row)
}

const handleToggleStatus = async (row: FilterRecord) => {
  const isEnable = row.status === FilterStatus.DISABLE
  const nextStatus = isEnable ? FilterStatus.ENABLE : FilterStatus.DISABLE

  try {
    await ElMessageBox.confirm(
      isEnable
        ? t('whiteListCenter.filter.messages.confirmEnable')
        : t('whiteListCenter.filter.messages.confirmDisable'),
      t('common.warning'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )

    const res = await updateFilterStatus({
      filterId: row.filterId,
      status: nextStatus,
      operator: userStore.user?.username || ''
    })

    if (res.success) {
      message(t('operation.success'), { type: 'success' })
      onSearch()
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

defineExpose({ onSearch })
</script>

<template>
  <div class="whitelist-filter-list">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :has-unfold="false"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('whiteListCenter.filter.listTitle')"
        :columns="filterTableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <CustomButton
            preset="add"
            @click="handleAdd"
          />
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            row-key="filterId"
            align-whole="center"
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
            <template #status="{ row }">
              <el-tag
                :type="row.status === FilterStatus.ENABLE ? 'success' : 'info'"
              >
                {{
                  row.status === FilterStatus.ENABLE
                    ? t('whiteListCenter.filter.status.ENABLE')
                    : t('whiteListCenter.filter.status.DISABLE')
                }}
              </el-tag>
            </template>

            <template #operation="{ row }">
              <el-space>
                <CustomButton
                  preset="edit"
                  @click="handleEdit(row)"
                />

                <CustomButton
                  v-if="row.status === FilterStatus.ENABLE"
                  link
                  type="warning"
                  @click="handleToggleStatus(row)"
                >
                  {{ t('whiteListCenter.filter.status.DISABLE') }}
                </CustomButton>

                <CustomButton
                  v-else
                  link
                  type="success"
                  @click="handleToggleStatus(row)"
                >
                  {{ t('whiteListCenter.filter.status.ENABLE') }}
                </CustomButton>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <FilterEditModal
      ref="editModalRef"
      @ok="onSearch"
    />
  </div>
</template>
