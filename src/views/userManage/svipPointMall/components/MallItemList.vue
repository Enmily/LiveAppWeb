<script setup lang="ts">
import { type ApiFunction, useTable } from '@/hooks/useTable'
import {
  type MallItemRecord,
  type MallItemSearchParams,
  MallProductTypeEnum
} from '../types'
import { getPageConfig, pickLocaleText } from '../pageConfig'
import MallItemEditModal from './MallItemEditModal.vue'
import type { PaginationProps } from '@pureadmin/table'
import type { RegionSortFocusRequest } from '../regionSort.types'
import { getMallItemPage } from '@/api/userManage/mallItem'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
const { searchColumns, mallItemTableColumns, regionOptions } = getPageConfig()

const emit = defineEmits<{
  'go-region-sorting': [RegionSortFocusRequest]
}>()

const getCoverUrl = (row: MallItemRecord) => {
  if (row.type === MallProductTypeEnum.DRESS_UP) {
    const v =
      pickLocaleText(row.dressResource?.dressImgI18n, 'en') ||
      pickLocaleText(row.dressResource?.dressImgBigI18n, 'en')

    return v || pickLocaleText(row.coverUrlI18n, 'en')
  }

  return pickLocaleText(row.coverUrlI18n, 'en')
}

const defaultSearchForm = (): MallItemSearchParams => ({
  id: '',
  name: '',
  type: void 0,
  regionCodes: []
})

const searchForm = ref<MallItemSearchParams>(defaultSearchForm())

const transformParams = (
  params: MallItemSearchParams,
  pagination?: PaginationProps
) => {
  const result: Record<string, unknown> = {
    current: pagination?.currentPage ?? 1,
    size: pagination?.pageSize ?? 20
  }

  const idStr = params.id?.trim()

  if (idStr) {
    const idNum = Number(idStr)

    if (!Number.isNaN(idNum)) {
      result.id = idNum
    }
  }
  if (params.name?.trim()) {
    result.name = params.name.trim()
  }
  if (params.type !== null && params.type !== undefined) {
    result.type = params.type
  }
  if (params.regionCodes?.length) {
    result.regionCodes = [...params.regionCodes]
  }

  return result as MallItemSearchParams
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
} = useTable<MallItemSearchParams, MallItemRecord>({
  searchParams: searchForm,
  fetchApi: getMallItemPage as unknown as ApiFunction<
    MallItemSearchParams,
    MallItemRecord
  >,
  transformParams,
  paginationConfig: { pageSize: 20, pageSizes: [10, 20, 30, 50] },
  immediate: true
})

const handleReset = () => {
  searchForm.value = defaultSearchForm()
  onSearch()
}

const editModalRef = ref<InstanceType<typeof MallItemEditModal>>()

const handleAdd = () => {
  editModalRef.value?.open()
}

const handleEdit = (row: MallItemRecord) => {
  editModalRef.value?.open(row)
}

const getRegionCodes = (row: MallItemRecord) => row.regionCodes ?? []

const handleGoRegionSorting = (row: MallItemRecord) => {
  emit('go-region-sorting', {
    preferredRegionCode: getRegionCodes(row)[0],
    itemId: row.id,
    nonce: Date.now()
  })
}

defineExpose({ onSearch })
</script>

<template>
  <div class="p-5">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :has-unfold="false"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      >
        <template #plus-field-regionCodes>
          <el-select
            v-model="searchForm.regionCodes"
            class="w-[17rem]"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            :placeholder="t('svipPointMall.regionSorting.regionPlaceholder')"
          >
            <el-option
              v-for="item in regionOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('svipPointMall.title')"
        :columns="mallItemTableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <CustomButton
            preset="add"
            @click="handleAdd"
          />
        </template>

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
            <template #name="{ row }">
              {{ pickLocaleText(row.nameI18n, locale) || '-' }}
            </template>

            <template #cover="{ row }">
              <el-image
                v-if="getCoverUrl(row)"
                class="h-12 w-12 rounded"
                :src="getCoverUrl(row)"
                fit="cover"
                :preview-src-list="[getCoverUrl(row)]"
                preview-teleported
              />

              <span v-else>-</span>
            </template>

            <template #detail="{ row }">
              {{ pickLocaleText(row.descI18n, locale) || '-' }}
            </template>

            <template #exchangeGuide="{ row }">
              {{ pickLocaleText(row.exchangeGuideI18n, locale) || '-' }}
            </template>

            <template #regions="{ row }">
              {{ getRegionCodes(row).join(', ') || '-' }}
            </template>

            <template #operation="{ row }">
              <div
                class="flex flex-wrap items-center justify-center gap-x-2 gap-y-1"
              >
                <CustomButton
                  preset="edit"
                  @click="handleEdit(row)"
                />

                <el-button
                  link
                  type="primary"
                  @click="handleGoRegionSorting(row)"
                >
                  {{ t('svipPointMall.table.goRegionSorting') }}
                </el-button>
              </div>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <MallItemEditModal
      ref="editModalRef"
      @ok="onSearch"
    />
  </div>
</template>
