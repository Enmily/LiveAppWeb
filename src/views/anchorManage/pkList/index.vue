<script setup lang="ts">
import { downloadPkListFile, queryPkList } from '@/api/anchorManage/pkList'
import CountryCascader from '@/components/common/CountryCascader.vue'
import { PkListFilter } from './types'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'PkList'
})

const filterDefaults = () => ({
  endTime: '',
  pointRangeEnd: null,
  pointRangeStart: null,
  startTime: '',
  type: null
})

const { searchColumns, tableColumns } = getPageConfig()

const searchForm = ref<PkListFilter>(filterDefaults())
const exportConfirmLoading = ref(false)
const countries = ref<string[][]>([])

const handleFormatParams = (params, pagination?) => {
  const paramsVal = {
    ...params,
    startTime: params?.time?.[0] || '',
    endTime: params?.time?.[1] || ''
  }

  if (pagination) {
    paramsVal.pageNo = pagination.currentPage
    paramsVal.pageSize = pagination.pageSize
  }

  delete paramsVal.time

  return paramsVal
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
} = useTable({
  searchParams: searchForm,
  paginationConfig: {
    pageSize: 20,
    pageSizes: [20, 30, 50, 100]
  },
  fetchApi: queryPkList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('anchorManage.pkList.getPkListFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleDownload = async () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value)

  downloadPkListFile(params)
    .catch(err => {
      message(t('anchorManage.pkList.downloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const rules = {
  idNum: [
    { pattern: /^\d+$/, message: t('validator.onlyNumber'), trigger: 'change' }
  ]
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :rules="rules"
        needValidate
        :hasUnfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        :hasErrorTip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      >
        <template #plus-field-chargeNum>
          <div>
            <el-input-number
              v-model="searchForm.pointRangeStart"
              style="width: 150px"
              :min="1"
              :step="1"
              step-strictly
              controls-position="right"
            />

            <span style="margin: 0 5px">-</span>

            <el-input-number
              v-model="searchForm.pointRangeEnd"
              style="width: 150px"
              :min="1"
              :step="1"
              step-strictly
              controls-position="right"
            />
          </div>
        </template>

        <template #plus-field-regionCode>
          <CountryCascader
            v-model="countries"
            class="pk-list-select-country"
            :label="t('common.country')"
            item-style="width: 220px"
            :maxTags="1"
            @change="(val: string[]) => (searchForm.regionCodes = val)"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.anchorPkList')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            :loading="exportConfirmLoading"
            @click="handleDownload"
          >
            {{ t('buttons.export') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            row-key="id"
            align-whole="center"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #teamAMembers="{ row }">
              <div>
                <div v-if="row.type === 1">
                  <div>
                    {{ t('anchorManage.pkList.totalPoint') }}：{{
                      row.teamATotalScore
                    }}
                  </div>

                  <div
                    v-for="(item, index) in row.teamAMembers"
                    :key="item.id"
                  >
                    <div>ID {{ +index + 1 }}: {{ item.id }}</div>

                    <div>
                      ID {{ +index + 1 }}
                      {{ t('anchorManage.pkList.pkPoint') }}:
                      {{ item.score }}
                    </div>
                  </div>
                </div>

                <div v-else-if="row.type === 0">
                  <div
                    v-for="item in row.teamAMembers"
                    :key="item.id"
                  >
                    <div>ID: {{ item.id }}</div>

                    <div>
                      {{ t('anchorManage.pkList.pkPoint') }}: {{ item.score }}
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <template #teamBMembers="{ row }">
              <div>
                <div v-if="row.type === 1">
                  <div>
                    {{ t('anchorManage.pkList.totalPoint') }}：
                    {{ row.teamBTotalScore }}
                  </div>

                  <div
                    v-for="(item, index) in row.teamBMembers"
                    :key="item.id"
                  >
                    <div>ID {{ +index + 1 }}: {{ item.id }}</div>

                    <div>
                      ID {{ +index + 1 }}
                      {{ t('anchorManage.pkList.pkPoint') }}:
                      {{ item.score }}
                    </div>
                  </div>
                </div>

                <div v-else-if="row.type === 0">
                  <div
                    v-for="item in row.teamBMembers"
                    :key="item.id"
                  >
                    <div>ID: {{ item.id }}</div>

                    <div>
                      {{ t('anchorManage.pkList.pkPoint') }}: {{ item.score }}
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <template #remark="{ row }">
              <div
                v-for="item in row.remarks"
                :key="item"
              >
                {{ item }}
              </div>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
