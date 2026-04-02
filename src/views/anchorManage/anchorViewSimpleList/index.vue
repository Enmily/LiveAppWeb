<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  getCommissionStatusList,
  getList
} from '@/api/anchorManage/anchorViewSimpleList'
import AnchorViewSimpleModal from './components/AnchorViewSimpleModal.vue'
import { filterType } from './types'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'AnchorViewSimpleList'
})

const filterDefaults = () => ({
  reviewStatus: 'preliminary'
})

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const searchForm = ref<filterType>(filterDefaults())
const anchorViewSimpleModalRef = ref<typeof AnchorViewSimpleModal>()
const qualityStatusOptions = ref<Array<{ value: string; label: string }>>([])

const pageConfig = computed(() => getPageConfig(qualityStatusOptions.value))
const searchColumns = computed(() => pageConfig.value.searchColumns)
const tableColumns = computed(() => pageConfig.value.tableColumns)

const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    order: 'desc',
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  if (params?.time) {
    paramsVal.startTime = params.time[0]
    paramsVal.endTime = params.time[1]
  }

  delete paramsVal.time
  return paramsVal
}

const fetchQualityStatusOptions = async () => {
  try {
    const response = await getCommissionStatusList()

    // 转换接口返回的数据格式
    qualityStatusOptions.value =
      response.result?.map((item: any) => ({
        value: item.code,
        label: item.description
      })) || []
  } catch (error) {
    console.error('获取质量状态列表失败:', error)
  }
}

// 组件挂载时获取质量状态选项
onMounted(() => {
  fetchQualityStatusOptions()
})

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
  fetchApi: getList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('anchorViewSimpleList.getListFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleEdit = row => {
  anchorViewSimpleModalRef.value.editAnchor(row)
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :rules="rules"
        need-validate
        :has-unfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.anchorViewSimpleList')"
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
            <template #primaryReviewLevelSlot="{ row }">
              <span>
                {{
                  optionArrayToMap(qualityStatusOptions)[
                    row.primaryReviewLevel
                  ] || '-'
                }}
              </span>
            </template>

            <template #qualityStatusSlot="{ row }">
              <span>
                {{
                  optionArrayToMap(qualityStatusOptions)[row.qualityStatus] ||
                  '-'
                }}
              </span>
            </template>

            <template #operation="{ row }">
              <CustomButton
                scene="operation"
                type="primary"
                :disabled="row.status === 'approved'"
                @click="handleEdit(row)"
              >
                {{ t('anchorViewSimpleList.audit') }}
              </CustomButton>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <AnchorViewSimpleModal
      ref="anchorViewSimpleModalRef"
      :qualityStatusOptions="qualityStatusOptions"
      :fetchData="fetchData"
    />
  </div>
</template>
