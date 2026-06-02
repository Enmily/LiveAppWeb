<script setup lang="ts">
import { ElMessageBox } from 'element-plus'
import { ref, useTemplateRef } from 'vue'
import {
  type AssistantListParams,
  type AssistantRecord
} from '../types'
import {
  deleteAssistant,
  disableAssistant,
  enableAssistant,
  listAssistants,
  setDefaultAssistant
} from '@/api/aiAssistant'
import { getSearchColumns, getTableColumns } from '../columnsConfig'
import AssistantEditModal from './AssistantEditModal.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'AssistantList'
})

const modalRef = useTemplateRef('modal')
const searchParams = ref<AssistantListParams>({})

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
} = useTable<AssistantListParams, AssistantRecord>({
  searchParams,
  fetchApi: listAssistants
})

const onReset = () => {
  searchParams.value = {}
  onSearch()
}

const handleCreate = () => {
  modalRef.value?.open('add')
}

const handleEdit = (row: AssistantRecord) => {
  modalRef.value?.open('edit', row)
}

const handleEnable = async (row: AssistantRecord) => {
  try {
    await enableAssistant(row.id!)
    message(t('tips.operateSuccess'), { type: 'success' })
    fetchData()
  } catch (e) {
    console.error(e)
  }
}

const handleDisable = async (row: AssistantRecord) => {
  try {
    await disableAssistant(row.id!)
    message(t('tips.operateSuccess'), { type: 'success' })
    fetchData()
  } catch (e) {
    console.error(e)
  }
}

const handleSetDefault = async (row: AssistantRecord) => {
  try {
    await ElMessageBox.confirm(
      t('aiAssistant.confirm.setDefault', { name: row.name }),
      t('common.tips'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )
  } catch {
    return
  }
  try {
    await setDefaultAssistant(row.id!)
    message(t('tips.operateSuccess'), { type: 'success' })
    fetchData()
  } catch (e) {
    console.error(e)
  }
}

const handleDelete = async (row: AssistantRecord) => {
  try {
    await ElMessageBox.confirm(
      t('aiAssistant.confirm.delete', { name: row.name }),
      t('common.tips'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )
  } catch {
    return
  }
  try {
    await deleteAssistant(row.id!)
    message(t('tips.operateSuccess'), { type: 'success' })
    fetchData()
  } catch (e) {
    console.error(e)
  }
}

defineExpose({
  onSearch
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
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('aiAssistant.tabs.assistant')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <CustomButton
            preset="add"
            @click="handleCreate"
          />
        </template>

        <template v-slot="{ size, dynamicColumns }">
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
              <CustomButton
                preset="edit"
                @click="handleEdit(row)"
              />

              <CustomButton
                v-if="row.status === 1"
                link
                type="warning"
                @click="handleDisable(row)"
              >
                {{ t('status.disabled') }}
              </CustomButton>

              <CustomButton
                v-else
                link
                type="success"
                @click="handleEnable(row)"
              >
                {{ t('status.enabled') }}
              </CustomButton>

              <CustomButton
                v-if="!row.isDefault && row.status === 1"
                link
                type="primary"
                @click="handleSetDefault(row)"
              >
                {{ t('aiAssistant.actions.setDefault') }}
              </CustomButton>

              <CustomButton
                preset="delete"
                @click="handleDelete(row)"
              />
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <AssistantEditModal
      ref="modal"
      @confirm="fetchData"
    />
  </div>
</template>
