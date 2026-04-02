<script setup lang="ts">
import type { AppConfigRow, FilterParams } from '@/types/appConfig'
import { searchColumns, tableColumns } from './columnsConfig'
import AppConfigModal from '@/components/config/app/AppConfigModal.vue'
import DeleteAppConfigModal from '@/components/config/app/DeleteAppConfigModal.vue'
import { getList } from '@/api/appConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'ConfigApp'
})

const appConfigModalRef = ref<typeof AppConfigModal>()
const deleteAppConfigModalRef = ref<typeof DeleteAppConfigModal>()
const filterDefaults = (): FilterParams => ({
  configName: undefined,
  configDesc: undefined,
  configValue: undefined
  // configValueTr: undefined,
  // configValueAr: undefined
})
const filter = ref(filterDefaults())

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
  searchParams: filter,
  fetchApi: getList,
  onError: err => {
    console.error(err)
    message('获取配置列表失败', { type: 'error' })
  }
})

const onReset = () => {
  filter.value = filterDefaults()
  onSearch()
}

const addConfig = () => {
  appConfigModalRef.value.showAdd()
}
const tableEdit = (row: AppConfigRow) => {
  appConfigModalRef.value.showEdit(row)
}
const deleteConfig = (row: AppConfigRow) => {
  deleteAppConfigModalRef.value.showDelete(row)
}
</script>

<template>
  <div class="app-config-page">
    <el-card>
      <PlusSearch
        v-model="filter"
        :columns="searchColumns"
        :show-number="5"
        label-width="100"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        title="App 配置列表"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <CustomButton
            class="toolbar-button-add"
            preset="add"
            @click="addConfig"
          />
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            class="table-app-config"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="id"
            border
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            :header-cell-style="headerCellStyle"
            @page-size-change="onPageSizeChange"
            @page-current-change="onPageCurrentChange"
          >
            <template #value="{ row }">
              <CustomButton
                scene="inline"
                @click="tableEdit(row)"
              >
                {{ row.value }}
              </CustomButton>
            </template>

            <template #operation="{ row }">
              <el-space>
                <CustomButton
                  preset="edit"
                  @click="tableEdit(row)"
                />

                <CustomButton
                  preset="delete"
                  @click="deleteConfig(row)"
                />
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <AppConfigModal
      ref="appConfigModalRef"
      @submit="onReset"
    />

    <DeleteAppConfigModal
      ref="deleteAppConfigModalRef"
      @submit="onReset"
    />
  </div>
</template>
