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
          <el-button
            class="toolbar-button-add"
            type="success"
            @click="addConfig"
          >
            <el-icon class="el-icon--left">
              <IconifyIconOnline icon="ri:add-line" />
            </el-icon>
            新增
          </el-button>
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
              <div
                class="flex items-center justify-center"
                @click="tableEdit(row)"
              >
                <el-image
                  v-if="
                    row.configName.toUpperCase().includes('IMAGE') ||
                    row.configName.toUpperCase().includes('URL') ||
                    row.configName.toUpperCase().includes('BG') ||
                    row.configName.toUpperCase().includes('ICON')
                  "
                  :src="row.value"
                  style="width: 60px; height: 45px"
                  preview-teleported
                  :preview-src-list="[row.value]"
                  fit="cover"
                />
                <el-button
                  v-else
                  link
                >
                  {{ row.value }}
                </el-button>
              </div>
            </template>

            <template #operation="{ row }">
              <el-space>
                <el-button
                  type="primary"
                  @click="tableEdit(row)"
                >
                  编辑
                </el-button>

                <el-button
                  type="danger"
                  @click="deleteConfig(row)"
                >
                  删除
                </el-button>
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
