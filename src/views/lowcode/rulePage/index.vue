<script setup lang="ts">
/* eslint-disable sort-imports -- aligned with list page import grouping */
import { deleteRulePage, getRulePageList } from '@/api/lowcode/rulePage'
import { ref } from 'vue'
import type { RulePageRecord, RulePageSearchParams } from './types'
import ContentViewDrawer from './components/ContentViewDrawer.vue'
import RulePageEditModal from './components/RulePageEditModal.vue'
import { getPageConfig } from './pageConfig'
import { ElMessageBox } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'LowcodeRulePage'
})

const { searchColumns, rulePageTableColumns } = getPageConfig()

const initialSearchForm: RulePageSearchParams = {
  pageKey: '',
  pageName: '',
  pageType: undefined,
  status: undefined
}

const searchForm = ref<RulePageSearchParams>({ ...initialSearchForm })

const {
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  onSearch
} = useTable<RulePageSearchParams, RulePageRecord>({
  fetchApi: getRulePageList,
  searchParams: searchForm,
  immediate: true
})

const editModalRef = ref<InstanceType<typeof RulePageEditModal>>()
const contentDrawerRef = ref<InstanceType<typeof ContentViewDrawer>>()

const handleAdd = () => {
  editModalRef.value?.open()
}

const handleEdit = (row: RulePageRecord) => {
  editModalRef.value?.open(row)
}

const handleViewContent = (row: RulePageRecord) => {
  contentDrawerRef.value?.open(row)
}

const handleDelete = async (row: RulePageRecord) => {
  try {
    await ElMessageBox.confirm(
      t('lowcodeRulePage.messages.deletePageConfirm'),
      t('common.warning'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )

    const res = await deleteRulePage(row.id)

    if (res.code === 0) {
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

const onPageChanged = () => {
  onSearch()
}
</script>

<template>
  <div class="rule-page-list">
    <el-card shadow="never">
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :show-number="3"
        @search="onSearch"
        @reset="onSearch"
      />
    </el-card>

    <el-card
      class="mt-2"
      shadow="never"
    >
      <PureTableBar
        :columns="rulePageTableColumns"
        @refresh="onSearch"
      >
        <template #title>
          <CustomButton
            preset="add"
            @click="handleAdd"
          />
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            row-key="id"
            border
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            :header-cell-style="headerCellStyle"
            align-whole="center"
            @page-current-change="onPageChanged"
            @page-size-change="onPageChanged"
          >
            <template #operation="{ row }">
              <CustomButton
                scene="operation"
                type="primary"
                @click="handleViewContent(row)"
              >
                {{ t('lowcodeRulePage.buttons.viewContent') }}
              </CustomButton>

              <CustomButton
                preset="edit"
                @click="handleEdit(row)"
              />

              <CustomButton
                preset="delete"
                type="danger"
                @click="handleDelete(row)"
              />
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <RulePageEditModal
      ref="editModalRef"
      @ok="onSearch"
    />

    <ContentViewDrawer
      ref="contentDrawerRef"
      @changed="onSearch"
    />
  </div>
</template>
