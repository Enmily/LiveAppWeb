<script setup lang="ts">
import { DictItemRecord, DictItemSearchParams, DictRecord } from '../types'
import { deleteDictItem, getDictItemList } from '@/api/system'
import { dictItemSearchParams, getDictItemPageConfig } from '../pageConfig'
import { ConfigStatus } from '@/constants/common'
import DictItemEditModal from './DictItemEditModal.vue'
import { ElMessageBox } from 'element-plus'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

// v-model for visibility
const visible = defineModel<boolean>({ default: false })

const dictItemEditModalRef = ref<InstanceType<typeof DictItemEditModal>>()

const dictId = ref<string>('')

const { tableColumns } = getDictItemPageConfig()

const { searchColumns } = getDictItemPageConfig()

// emits
const emit = defineEmits<{
  success: []
}>()

const {
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  onSearch,
  onPageCurrentChange,
  onPageSizeChange
} = useTable<DictItemSearchParams, DictItemRecord>({
  searchParams: dictItemSearchParams,
  fetchApi: (params: DictItemSearchParams & PageRequestParams) =>
    getDictItemList({
      ...params,
      dictId: dictId.value
    }).then(res => ({
      ...res,
      result: {
        ...res.result,
        records: res.result.records.map(item => ({
          ...item,
          // 接口状态类型不统一，前端统一用String，这里转换一下
          status: (item.status + '') as ConfigStatus
        }))
      }
    })),
  immediate: false
})

const open = (record: DictRecord) => {
  visible.value = true
  dictId.value = record.id
  onSearch()
}

const close = () => {
  visible.value = false
  dictId.value = ''
  tableData.value = []
  dictItemSearchParams.value = {}
  pagination.value.currentPage = 1
}

const handleDelete = async (row: DictItemRecord) => {
  ElMessageBox.confirm(
    t('dictManage.dictConfig.deleteConfirm'),
    t('common.warning'),
    {
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
      type: 'warning'
    }
  ).then(async () => {
    await deleteDictItem({ id: row.id })
    onSearch()
  })
}

defineExpose({
  open,
  close
})
</script>

<template>
  <div>
    <el-drawer
      v-model="visible"
      :title="t('dictManage.dictConfig.title')"
      size="70vw"
      @close="close"
    >
      <PlusSearch
        v-model="dictItemSearchParams"
        :has-unfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onSearch"
      />

      <PureTableBar
        min-height="50vh"
        max-height="68vh"
        :title="t('dictManage.title')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="dictItemEditModalRef?.open()"
          >
            {{ t('buttons.add') }}
          </el-button>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            align-whole="center"
            row-key="id"
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :loading="loading"
            :loading-config="loadingConfig"
            label-width="auto"
            :pagination="pagination"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #operation="{ row }">
              <el-space>
                <el-button
                  link
                  type="primary"
                  @click="dictItemEditModalRef?.open(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>

                <el-button
                  link
                  type="danger"
                  @click="handleDelete(row)"
                >
                  {{ t('buttons.delete') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-drawer>

    <DictItemEditModal
      ref="dictItemEditModalRef"
      :dict-id="dictId"
      @success="onSearch"
    />
  </div>
</template>
