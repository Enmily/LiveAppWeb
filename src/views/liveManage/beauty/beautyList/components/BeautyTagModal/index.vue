<script setup lang="ts">
import EditTagModal from './EditTagModal.vue'
import { TagListFilter } from '../../types'
import { getPageConfig } from './pageConfig'
import { getTagList } from '@/api/liveManage/beautyList'
import { message } from '@/utils/message'
import { optionArrayToMap } from '@kiti/utils'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const filterDefaults = () => ({
  tagName: null,
  type: null
})
const editTagModalRef = ref<typeof EditTagModal>()
const visible = ref(false)
const searchForm = ref<TagListFilter>(filterDefaults())
const { searchColumns, tableColumns, typeOptions } = getPageConfig()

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
  fetchApi: getTagList,
  onError: err => {
    console.error(err)
    message(t('tips.searchFailed'), { type: 'error' })
  }
})

const colors = {
  0: 'info',
  1: 'success',
  2: 'info',
  3: 'warning',
  4: 'danger'
}

const handleCancel = () => {
  visible.value = false
}

const handleEdit = row => {
  editTagModalRef.value?.show(row)
}

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const addTag = () => {
  visible.value = true
}

defineExpose({ addTag })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('beautyList.beautyTagManage')"
    width="1200px"
    :close-on-click-modal="false"
    :before-close="handleCancel"
  >
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :has-unfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="''"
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
            <template #typeSlot="{ row }">
              <el-tag :type="colors[row.type] || 'info'">
                {{ optionArrayToMap(typeOptions, 'value', 'label')[row.type] }}
              </el-tag>
            </template>

            <template #operation="{ row }">
              <el-space>
                <el-button
                  link
                  type="primary"
                  @click="handleEdit(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <EditTagModal
      ref="editTagModalRef"
      :fetchData="fetchData"
    />
  </el-dialog>
</template>
