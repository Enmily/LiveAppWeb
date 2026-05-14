<script setup lang="ts">
import type {
  DressUpListItem,
  DressUpListSearchParams
} from '@/views/dressUp/list/types'
import type { PaginationProps } from '@pureadmin/table'
import { getDressUpList } from '@/api/dressUp/list'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const visible = ref(false)
const keyword = ref('')

const emit = defineEmits<{
  select: [item: DressUpListItem]
}>()

const searchForm = ref<DressUpListSearchParams>({})

const transformParams = (
  params: DressUpListSearchParams,
  pagination?: PaginationProps
) => {
  const result: Record<string, unknown> = {
    pageNo: pagination?.currentPage ?? 1,
    pageSize: pagination?.pageSize ?? 10
  }

  if (keyword.value?.trim()) {
    result.dressId = Number(keyword.value.trim())
  }

  return result as DressUpListSearchParams
}

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable<DressUpListSearchParams, DressUpListItem>({
  searchParams: searchForm,
  fetchApi: getDressUpList,
  transformParams,
  paginationConfig: { pageSize: 10, pageSizes: [10, 20, 50] },
  immediate: false
})

const columns: TableColumnList = [
  {
    label: t('svipPointMall.dressUpPicker.name'),
    prop: 'dressName',
    showOverflowTooltip: true
  },
  {
    label: t('svipPointMall.dressUpPicker.preview'),
    prop: 'dressImg',
    slot: 'preview',
    width: 80,
    align: 'center'
  },
  {
    label: t('svipPointMall.dressUpPicker.dressId'),
    prop: 'dressId',
    width: 100,
    align: 'center'
  },
  {
    label: t('svipPointMall.dressUpPicker.select'),
    slot: 'operation',
    width: 80,
    align: 'center',
    fixed: 'right'
  }
]

const open = () => {
  visible.value = true
  keyword.value = ''
  onSearch()
}

const handleSearch = () => {
  onSearch()
}

const handleSelect = (item: DressUpListItem) => {
  emit('select', item)
  visible.value = false
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('svipPointMall.dressUpPicker.title')"
    width="700"
    :close-on-click-modal="false"
  >
    <div class="mb-4">
      <el-input
        v-model="keyword"
        :placeholder="t('svipPointMall.dressUpPicker.searchPlaceholder')"
        clearable
        @keydown.enter="handleSearch"
      >
        <template #append>
          <el-button @click="handleSearch">
            <el-icon><IconifyIconOnline icon="ep:search" /></el-icon>
          </el-button>
        </template>
      </el-input>
    </div>

    <PureTable
      border
      :header-cell-style="headerCellStyle"
      row-key="dressId"
      align-whole="center"
      :data="tableData"
      :columns="columns"
      :pagination="pagination"
      :loading="loading"
      :loading-config="loadingConfig"
      @page-current-change="onPageCurrentChange"
      @page-size-change="onPageSizeChange"
    >
      <template #preview="{ row }">
        <el-image
          v-if="row.dressImg"
          :src="row.dressImg"
          class="h-10 w-10"
          fit="cover"
          :preview-src-list="[row.dressImg]"
          preview-teleported
        />
      </template>

      <template #operation="{ row }">
        <CustomButton
          link
          type="primary"
          @click="handleSelect(row)"
        >
          {{ t('svipPointMall.dressUpPicker.select') }}
        </CustomButton>
      </template>
    </PureTable>
  </el-dialog>
</template>
