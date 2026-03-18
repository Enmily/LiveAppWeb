<script setup lang="ts">
import { BusinessConfigRecord, BusinessConfigSearchParams } from '../types'
import {
  deleteWhiteBlackList,
  getSpecificConfigList
} from '@/api/platform/whiteBlackList'
import { ElMessageBox } from 'element-plus'
import { PlusSearch } from 'plus-pro-components'
import SpecificCfgEditModal from './SpecificCfgEditModal.vue'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const { searchColumns } = getPageConfig()

const plusSearchRef = ref<InstanceType<typeof PlusSearch>>()

// 搜索表单初始值
const initialSearchForm: BusinessConfigSearchParams = {
  businessGroup: '',
  businessName: '',
  listCategory: undefined,
  attributeType: undefined,
  configValue: ''
}

// 搜索表单数据
const searchForm = ref<BusinessConfigSearchParams>({
  ...initialSearchForm
})

const { specificConfigTableColumns } = getPageConfig()
const {
  tableData,
  loading,
  loadingConfig,
  pagination,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable<BusinessConfigSearchParams, BusinessConfigRecord>({
  searchParams: searchForm,
  fetchApi: getSpecificConfigList,
  immediate: true
})

const editModalRef = ref<InstanceType<typeof SpecificCfgEditModal>>()

// 编辑
const handleEdit = (row: BusinessConfigRecord) => {
  editModalRef.value?.open(row)
}

// 删除
const handleDelete = async (row: BusinessConfigRecord) => {
  try {
    await ElMessageBox.confirm(
      t('whiteBlackList.messages.confirmDelete'),
      t('common.warning'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )

    const res = await deleteWhiteBlackList({ id: row.id! })

    if (res.success) {
      message(t('operation.success'), { type: 'success' })
      onSearch()
    } else {
      message(res.message || t('operation.failed'), {
        type: 'error'
      })
    }
  } catch (error) {
    console.error('删除失败:', error)
  }
}

defineExpose({
  onSearch
})
</script>

<template>
  <div class="p-5">
    <el-card>
      <PlusSearch
        ref="plusSearchRef"
        v-model="searchForm"
        :columns="searchColumns"
        :show-number="5"
        label-width="120px"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('whiteBlackList.specificConfigTitle')"
        :columns="specificConfigTableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="editModalRef?.open()"
          >
            <template #icon><IconifyIconOnline icon="ep:plus" /></template>
            {{ t('buttons.add') }}
          </el-button>

          <el-button
            type="default"
            @click="editModalRef?.open(undefined, true)"
          >
            <template #icon><IconifyIconOnline icon="ep:close" /></template>
            {{ t('buttons.disabledBatch') }}
          </el-button>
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
            label-width="auto"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #operation="{ row }">
              <el-space direction="vertical">
                <el-button
                  link
                  type="primary"
                  @click="() => handleEdit(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>

                <el-button
                  link
                  type="danger"
                  @click="() => handleDelete(row)"
                >
                  {{ t('buttons.delete') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <!-- 编辑弹窗 -->
    <SpecificCfgEditModal
      ref="editModalRef"
      @ok="onSearch"
    />
  </div>
</template>
