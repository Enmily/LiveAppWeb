<script setup lang="ts">
import type { AppConfigRow, FilterParams } from '@/types/AppConfig'
import type { LoadingConfig, PaginationProps } from '@pureadmin/table'
import { onMounted, reactive, ref } from 'vue'
import AppConfigModal from '@/components/config/AppConfig/AppConfigModal.vue'
import DeleteAppConfigModal from '@/components/config/AppConfig/DeleteAppConfigModal.vue'
import FilterForm from '@/components/config/AppConfig/FilterForm.vue'
import { getList } from '@/api/AppConfig'
import { message } from '@/utils/message'

defineOptions({
  name: 'AppConfig'
})

const appConfigModalRef = ref<typeof AppConfigModal>()
const deleteAppConfigModalRef = ref<typeof DeleteAppConfigModal>()

const loading = ref(false)
const loadingConfig = ref<LoadingConfig>({
  text: 'Loading...',
  background: 'rgba(240, 240, 240, 0.5)'
})
const pagination = reactive<PaginationProps>({
  pageSize: 10,
  currentPage: 1,
  pageSizes: [10, 20, 30, 50],
  total: 0,
  align: 'right',
  background: true,
  size: 'default'
})
const onPageSizeChange = (val: number) => {
  pagination.pageSize = val
  listTable()
}
const onPageCurrentChange = (val: number) => {
  pagination.currentPage = val
  listTable()
}

const columns: TableColumnList = [
  {
    label: '#',
    sortable: true,
    width: 100,
    formatter: (row, column, value, index) => `${index + 1}`
  },
  {
    label: '配置名',
    prop: 'configName',
    sortable: true
  },
  {
    label: '描述',
    prop: 'description'
  },
  {
    label: '值',
    prop: 'value',
    width: 500,
    showOverflowTooltip: true,
    slot: 'value'
  },
  // {
  //   label: '值（TR）',
  //   prop: 'valueTr',
  //   width: 150,
  //   showOverflowTooltip: true
  // },
  // {
  //   label: '值（AR）',
  //   prop: 'valueAr',
  //   width: 150,
  //   showOverflowTooltip: true
  // },
  {
    label: '操作',
    prop: 'edit',
    slot: 'edit',
    width: 200,
    fixed: 'right'
  }
]

const filterDefaults = (): FilterParams => ({
  configName: undefined,
  configDesc: undefined,
  configValue: undefined
  // configValueTr: undefined,
  // configValueAr: undefined
})
const filter = ref(filterDefaults())

const tableData = ref([])

const listTable = () => {
  loading.value = true

  const params = {
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize,
    ...filter.value
  }

  for (const key in params) {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      if (!params[key]) {
        delete params[key]
      }
    }
  }

  getList(params)
    .then(({ data }) => {
      pagination.currentPage = data.current
      pagination.pageSize = data.size
      pagination.total = data.total

      tableData.value = data.records
    })
    .catch(err => {
      console.error(err)
      message('请求失败', { type: 'error' })
    })
    .finally(() => {
      loading.value = false
    })
}

const onReset = () => {
  filter.value = filterDefaults()
  listTable()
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

onMounted(() => {
  listTable()
})
</script>

<template>
  <div class="app-config-page bg-white p-4 rounded-lg">
    <FilterForm
      v-model="filter"
      @search="listTable"
      @reset="onReset"
    />

    <el-form class="table-toolbar">
      <el-form-item>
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
      </el-form-item>
    </el-form>

    <PureTable
      ref="tableRef"
      class="table-app-config"
      min-height="50vh"
      max-height="68vh"
      alignWhole="center"
      border
      :data="tableData"
      :columns="columns"
      :pagination="pagination"
      :loading="loading"
      :loading-config="loadingConfig"
      @page-size-change="onPageSizeChange"
      @page-current-change="onPageCurrentChange"
    >
      <template #value="{ row }">
        <el-button
          link
          @click="tableEdit(row)"
        >
          {{ row.value }}
        </el-button>
      </template>

      <template #edit="{ row }">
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
      </template>
    </PureTable>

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
