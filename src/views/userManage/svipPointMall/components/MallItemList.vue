<script setup lang="ts">
import type { MallItemRecord, MallItemSearchParams } from '../types'
import { MallProductTypeEnum } from '../types'

import { getPageConfig, pickLocaleText } from '../pageConfig'
import type { ApiFunction } from '@/hooks/useTable'
import { COUNTRY_OPTIONS_WITHOUT_ALL } from '@/constants/common'
import { collapseLeavesToRegionCodes } from '@/utils/country'

import CountryCascader from '@/components/common/CountryCascader.vue'
import MallItemEditModal from './MallItemEditModal.vue'
import type { PaginationProps } from '@pureadmin/table'
import { getMallItemPage } from '@/api/userManage/mallItem'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useI18n } from 'vue-i18n'
import { useTable } from '@/hooks/useTable'

const { locale } = useI18n()
const { searchColumns, mallItemTableColumns } = getPageConfig()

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
  regionCode: '',
  status: void 0
})

const searchForm = ref<MallItemSearchParams>(defaultSearchForm())
const countries = ref<string[][]>([])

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
  if (params.type !== null) {
    result.type = params.type
  }
  if (params.regionCode?.trim()) {
    result.regionCode = params.regionCode.trim()
  }
  if (params.status !== null) {
    result.status = params.status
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
  countries.value = []
  onSearch()
}

const editModalRef = ref<InstanceType<typeof MallItemEditModal>>()

const handleAdd = () => {
  editModalRef.value?.open()
}

const handleEdit = (row: MallItemRecord) => {
  editModalRef.value?.open(row)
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
        <template #plus-field-regionCode>
          <!--
            选「中东 ME / 俄罗区 RUS」全部子节点时，本地折叠成 AR / RU 大区码再上送。
            后端 SvipMallItemServiceImpl 已统一支持 token=大区码 / token=国家码 同一套匹配语义，
            折叠后请求体更短，运营在网络面板能直接看出筛的是哪个大区，且与积分流水搜索对齐。
            注：CountryCascader 是公共组件不动，折叠仅作为本页本地 transform。
          -->
          <CountryCascader
            v-model="countries"
            label=""
            :options="COUNTRY_OPTIONS_WITHOUT_ALL"
            item-class="filter-select-country"
            item-style="width: 17rem"
            :maxTags="1"
            @change="
              (val: string[]) =>
                (searchForm.regionCode =
                  collapseLeavesToRegionCodes(val).join(','))
            "
          />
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

            <template #operation="{ row }">
              <CustomButton
                preset="edit"
                @click="handleEdit(row)"
              />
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
