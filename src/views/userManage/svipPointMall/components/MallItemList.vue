<script setup lang="ts">
import type {
  MallItemAddOrUpdateRequest,
  MallItemRecord,
  MallItemSearchParams
} from '../types'
import {
  MallProductTypeEnum,
  MallRewardTemplateEnum,
  MallShelfStatusEnum,
  MallStockConfigTypeEnum,
  MallUserLimitTypeEnum,
  MallValidityTypeEnum
} from '../types'

import { getPageConfig, pickLocaleText } from '../pageConfig'
import type { ApiFunction } from '@/hooks/useTable'
import { COUNTRY_OPTIONS_WITHOUT_ALL } from '@/constants/common'
import { collapseLeavesToRegionCodes } from '@/utils/country'
import CountryCascader from '@/components/common/CountryCascader.vue'
import MallItemEditModal from './MallItemEditModal.vue'
import type { PaginationProps } from '@pureadmin/table'
import { getMallItemPage, saveMallItem } from '@/api/userManage/mallItem'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useI18n } from 'vue-i18n'
import { useTable } from '@/hooks/useTable'

// 一次性运维：批量导入 May 装扮所需依赖
import mayItems from './svipMallMayItems.json'

import { ElMessageBox } from 'element-plus'
import { message } from '@/utils/message'

interface MayItem {
  dressId: number
  nameCn: string
  i18n: { en: string; ar: string; tr: string; ru: string }
  price: number
}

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

// ============ 批量导入 May 装扮（一次性运维工具，导入完成后可移除） ============

const batchImporting = ref(false)

/**
 * 多语言空槽位回退到 en；nameI18n 与 descI18n 共用同一份。
 * 其余字段全部走 defaultMallItemForm 默认值。
 */
const buildBatchImportPayload = (it: MayItem): MallItemAddOrUpdateRequest => {
  const en = it.i18n.en
  const fill = (v: string) => v?.trim() || en
  const nameI18n = {
    en,
    ar: fill(it.i18n.ar),
    tr: fill(it.i18n.tr),
    ru: fill(it.i18n.ru)
  }

  return {
    type: MallProductTypeEnum.DRESS_UP,
    rewardTemplateCode: MallRewardTemplateEnum.DRESS_DELIVERY,
    refAssetId: it.dressId,
    nameI18n,
    descI18n: { ...nameI18n },
    exchangeGuideI18n: {},
    price: it.price,
    status: MallShelfStatusEnum.ON,
    stockConfigType: MallStockConfigTypeEnum.UNLIMITED,
    validityType: MallValidityTypeEnum.PERMANENT,
    userLimitType: MallUserLimitTypeEnum.UNLIMITED,
    minLevel: 0
  }
}

const handleBatchImportMay = async () => {
  const items = mayItems as MayItem[]

  try {
    await ElMessageBox.confirm(
      `将批量新增 ${items.length} 个装扮商品（统一类型：装扮，永久 / 不限库存 / 不限购 / 上架），是否继续？`,
      '批量导入 May 装扮',
      { type: 'warning', confirmButtonText: '继续', cancelButtonText: '取消' }
    )
  } catch {
    return
  }

  batchImporting.value = true
  let successCount = 0
  const failed: Array<{ dressId: number; reason: string }> = []

  // 串行调用，便于错误归因 + 避免后端瞬时压力
  for (const it of items) {
    try {
      const res = await saveMallItem(buildBatchImportPayload(it))

      if (res.success) {
        successCount++
      } else {
        failed.push({ dressId: it.dressId, reason: res.message || '未知错误' })
      }
    } catch (error: any) {
      failed.push({
        dressId: it.dressId,
        reason: error?.message || '请求异常'
      })
    }
  }

  batchImporting.value = false

  const summary =
    `成功 ${successCount} 条，失败 ${failed.length} 条。` +
    (failed.length
      ? `\n失败装扮：\n${failed
          .map(f => `  ${f.dressId}: ${f.reason}`)
          .join('\n')}`
      : '')

  ElMessageBox.alert(summary, '批量导入完成', {
    type: failed.length ? 'warning' : 'success',
    confirmButtonText: '知道了'
  }).catch(() => void 0)

  if (successCount > 0) {
    message(`已成功新增 ${successCount} 条`, { type: 'success' })
    onSearch()
  }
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

          <CustomButton
            :loading="batchImporting"
            @click="handleBatchImportMay"
          >
            批量导入 May 装扮
          </CustomButton>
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
