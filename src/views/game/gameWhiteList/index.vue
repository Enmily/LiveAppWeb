<script setup lang="ts">
import { deleteWhiteList, getList } from '@/api/game/gameWhiteList'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { ref, useTemplateRef } from 'vue'
import GameConfigModal from './components/GameConfigModal.vue'
import Plus from '~icons/ep/plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GameWhiteList'
})

const tableRef = ref<PureTableInstance>()
const modalRef = useTemplateRef('modal')
const searchParams = ref<{
  id?: number
}>({
  id: null
})

const handleFormatParams = (params, pagination?) => {
  const paramsVal = {
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize,
    req: {
      ...params
    }
  }

  return paramsVal
}

const {
  fetchData,
  pagination,
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  onSearch,
  onPageCurrentChange,
  onPageSizeChange
} = useTable({
  transformParams: handleFormatParams,
  searchParams,
  fetchApi: getList
})

const handleCreate = () => {
  modalRef.value.open()
}

const handleDelete = async row => {
  try {
    const res = await deleteWhiteList({
      idNum: row.idNum
    })

    if (res.resultCode === 1) {
      message(t('tips.operateSuccess'), {
        type: 'success'
      })
      fetchData()
    } else {
      message(t('tips.operateFailed'), {
        type: 'error'
      })
    }
  } catch (error) {
    console.error(error)
  }
}

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const handleReset = () => {
  searchParams.value = {
    id: null
  }
  onSearch()
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :rules="rules"
        need-validate
        :hasUnfold="false"
        :columns="getSearchColumns()"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @keyup.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="$t('menus.gameWhiteList')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            :icon="Plus"
            type="primary"
            @click="handleCreate"
          >
            {{ t('buttons.add') }}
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
            <template #operation="{ row }">
              <el-button
                type="danger"
                @click="handleDelete(row)"
              >
                {{ t('gameWhiteList.delete') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <GameConfigModal
      ref="modal"
      @confirm="onSearch"
    />
  </div>
</template>
