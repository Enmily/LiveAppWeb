<script setup lang="ts">
import { getPageConfig, getReviewLevelLabel } from './pageConfig'
import AnchorViewSimpleModal from './components/AnchorViewSimpleModal.vue'
import { filterType } from './types'
import { getList } from '@/api/anchorManage/anchorViewSimpleList'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const filterDefaults = () => ({
  reviewStatus: 'preliminary'
})

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const searchForm = ref<filterType>(filterDefaults())
const anchorViewSimpleModalRef = ref<typeof AnchorViewSimpleModal>()
const { searchColumns, tableColumns } = getPageConfig()

const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    order: 'desc',
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  if (params?.time) {
    paramsVal.startTime = params.time[0]
    paramsVal.endTime = params.time[1]
  }

  delete paramsVal.time
  return paramsVal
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
  fetchApi: getList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('anchorViewSimpleList.getListFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleEdit = row => {
  anchorViewSimpleModalRef.value.editAnchor(row)
}

const getActionColor = val => {
  const colorMap = {
    1: 'blue',
    2: 'green',
    3: 'red',
    6: 'orange'
  }

  return colorMap[val] || 'default'
}

const getActionBackgroundColor = val => {
  const backgroundColorMap = {
    1: 'lightblue',
    2: 'lightgreen',
    3: 'lightcoral',
    6: 'lightyellow'
  }

  return backgroundColorMap[val] || 'transparent'
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :rules="rules"
        need-validate
        :has-unfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.anchorViewSimpleList')"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #default="{ size, dynamicColumns }">
          <PureTable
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
            <template #qualityStatus="{ row }">
              <span
                :style="{
                  color: getActionColor(row.qualityStatus),
                  backgroundColor: getActionBackgroundColor(row.qualityStatus)
                }"
              >
                {{ getReviewLevelLabel(row.qualityStatus) }}
              </span>
            </template>

            <template #operation="{ row }">
              <el-button
                link
                type="primary"
                :disabled="row.status === 'approved'"
                @click="handleEdit(row)"
              >
                {{ t('anchorViewSimpleList.audit') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <AnchorViewSimpleModal
      ref="anchorViewSimpleModalRef"
      :fetchData="fetchData"
    />
  </div>
</template>
