<script setup lang="ts">
import type { SplashScreenListItem, SplashScreenSearchParams } from './types'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { ref, useTemplateRef } from 'vue'
import Plus from '~icons/ep/plus'
import SplashScreenModal from './components/SplashScreenModal.vue'
import { getSplashScreenList } from '@/api/eventConfig/splashScreen'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'SplashScreen'
})

// 组件实例
const tableRef = ref<PureTableInstance>()
const modalRef = useTemplateRef('modalRef')
const searchParams = ref<SplashScreenSearchParams>({})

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
  fetchApi: getSplashScreenList,
  onError: error => {
    console.error(error)
    message(t('eventConfig.splashScreen.error.fetchFailed'), {
      type: 'error'
    })
  }
})

const onReset = () => {
  searchParams.value = {}
  onSearch()
}

const handleCreate = () => {
  // TODO: 实现新增功能
  modalRef.value.open('add')
}

const searchColumns = getSearchColumns()
const tableColumns = getTableColumns()

const handleEdit = (row: SplashScreenListItem) => {
  // TODO: 实现编辑功能
  modalRef.value.open('edit', row)
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="searchColumns"
        :show-number="12"
        label-width="auto"
        label-position="right"
        @search="onSearch"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="$t('eventConfig.splashScreen.title')"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            :icon="Plus"
            @click="handleCreate"
          >
            {{ $t('buttons.add') }}
          </el-button>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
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
            <template #image="{ row }">
              <el-image
                v-if="row.imgUrl"
                :src="row.imgUrl"
                :preview-src-list="[row.imgUrl]"
                fit="contain"
                preview-teleported
              />

              <span v-else>-</span>
            </template>

            <template #operation="{ row }">
              <el-space>
                <el-button
                  link
                  type="primary"
                  @click="handleEdit(row)"
                >
                  {{ $t('buttons.edit') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>

      <SplashScreenModal
        ref="modalRef"
        @confirm="fetchData"
      />
    </el-card>
  </div>
</template>
