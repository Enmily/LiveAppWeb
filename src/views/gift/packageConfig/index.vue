<script lang="ts" setup>
import type { LoadingConfig, PaginationProps } from '@pureadmin/table'
import { addPackageGift, getList } from '@/api/gift/packageConfig'
import { buildColumns, buildSearchColumns } from './config'
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useI18n } from 'vue-i18n'

import { FilterParams, GiftPackageConfig } from './type'
import PackageGiftModal from './components/PackageGiftModal.vue'

defineOptions({
  name: 'packageConfig'
})

const loading = ref(false)
const loadingConfig = ref<LoadingConfig>({
  text: 'Loading...',
  background: 'rgba(240, 240, 240, 0.5)'
})
const { locale } = useI18n()
const searchColumns = computed(() => {
  // 依赖 locale，使多语言切换时重新构建
  void locale.value
  return buildSearchColumns()
})
const columns = computed(() => {
  void locale.value
  return buildColumns()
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
const filterDefaults = (): FilterParams => ({
  id: undefined,
  type: undefined,
  status: undefined
})
const filter = ref<FilterParams>(filterDefaults())
const tableData = ref([])
const formatParams = () => {
  const params = {
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize,
    ...filter.value
  }

  return params
}
const listTable = () => {
  loading.value = true
  const params = formatParams()

  for (const key in params) {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      if (!params[key] && params[key] !== 0) {
        delete params[key]
      }
    }
  }

  getList(params)
    .then(({ result }) => {
      pagination.currentPage = result.current
      pagination.pageSize = result.size
      pagination.total = result.total

      tableData.value = result.records
    })
    .catch(() => {
      message(t('gift.packageConfig.list.tips.requestFailed'), {
        type: 'error'
      })
    })
    .finally(() => {
      loading.value = false
    })
}
const handleReset = () => {
  filter.value = filterDefaults()
  listTable()
}

onMounted(async () => {
  listTable()
})

const packageGiftModalRef = ref<typeof PackageGiftModal>()
const handleAdd = () => {
  packageGiftModalRef.value.showAdd()
}
const handleEdit = (row: GiftPackageConfig) => {
  packageGiftModalRef.value.showEdit(row)
}

const handleCopy = async (row: GiftPackageConfig) => {
  const data = { ...row }

  delete data.id
  packageGiftModalRef.value.showCopy(data)
}
</script>

<template>
  <div class="page-gift-lucky-list">
    <el-card>
      <PlusSearch
        v-model="filter"
        :columns="searchColumns"
        :show-number="12"
        label-width="140"
        label-position="right"
        @search="listTable"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.giftPackageConfig')"
        :columns="columns"
        @refresh="listTable"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleAdd"
          >
            {{ t('buttons.add') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            class-name="table-gift-lucky-list"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            :size="size"
            border
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-size-change="onPageSizeChange"
            @page-current-change="onPageCurrentChange"
          >
            <template #icon="{ row }">
              <el-image
                v-if="row.icon"
                :src="row.icon"
                :preview-src-list="[row.icon]"
                preview-teleported
                fit="contain"
                class="w-[60px] h-[60px] rounded"
              />

              <span v-else>-</span>
            </template>

            <template #action="{ row }">
              <el-button
                type="primary"
                @click="handleEdit(row)"
              >
                {{ t('buttons.edit') }}
              </el-button>

              <el-button
                type="primary"
                @click="handleCopy(row)"
              >
                {{ t('buttons.copy') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <PackageGiftModal
      ref="packageGiftModalRef"
      @submit="listTable"
    />
  </div>
</template>
