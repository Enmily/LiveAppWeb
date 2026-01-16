<script setup lang="ts">
import type { VipManageSearchParams, VipRecord } from './types'
import { computed, onMounted, ref } from 'vue'
import {
  downloadFile,
  getUnionList,
  getVipUserList
} from '@/api/userManage/vipManage'
import type { PaginationProps } from '@pureadmin/table'
import { getPageConfig } from './pageConfig'

import { message } from '@/utils/message'
import { useTable } from '@/hooks/useTable'

import CountryCascader from '@/components/common/CountryCascader.vue'
import EditVipModal from './components/EditVipModal.vue'
import HistoryFormDrawer from '@/views/userManage/vipManage/components/HistoryFormDrawer.vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'VipManage'
})

const { searchColumns, tableColumns } = getPageConfig()

// 工会列表数据
const unionList = ref<Array<{ id: number; name: string }>>([])

// 导出相关状态
const exportConfirmLoading = ref(false)
const selectedRowKeys = ref<string[]>([])

// 搜索表单初始值
const initialSearchForm: VipManageSearchParams = {
  idNum: '',
  nickname: '',
  unionId: undefined,
  country: undefined,
  vipLevel: undefined,
  promotionType: undefined,
  registerTime: undefined,
  status: undefined
}

// 搜索表单数据
const searchForm = ref<VipManageSearchParams>({ ...initialSearchForm })

// 国家选择数据
const countrySelection = ref<string[][]>([])

// 动态生成搜索列配置
const dynamicSearchColumns = computed(() => {
  const columns = [...searchColumns]

  // 动态设置工会选项
  const unionColumn = columns.find(col => col.prop === 'unionId')

  if (unionColumn) {
    unionColumn.options = unionList.value.map(item => ({
      label: item.name,
      value: item.id
    }))
  }

  return columns
})
// 处理搜索参数
const handleFormatParams = (
  params: VipManageSearchParams,
  pagination?: PaginationProps
): VipManageSearchParams => {
  const paramsVal = {
    ...params,
    // promotionStart: params?.registerTime?.[0] || '',
    // promotionEnd: params?.registerTime?.[1] || '',
    pageNo: pagination?.currentPage || 1,
    pageSize: pagination?.pageSize || 10
  }

  // delete paramsVal['registerTime']

  // 处理国家参数
  if (paramsVal.country && Array.isArray(paramsVal.country)) {
    paramsVal.country = paramsVal.country.join(',')
  }

  return paramsVal
}
// 接入 useTable（示例：复用用户列表接口）
const {
  tableData,
  loading,
  loadingConfig,
  pagination,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch: onTableSearch
} = useTable<VipManageSearchParams, any>({
  searchParams: searchForm,
  fetchApi: getVipUserList,
  transformParams: handleFormatParams,
  immediate: true
})

// 编辑/新增弹窗引用
const editVipRef = ref<InstanceType<typeof EditVipModal>>()
const historyDrawerRef = ref<InstanceType<typeof HistoryFormDrawer>>()

// 搜索方法
const onSearch = () => {
  onTableSearch()
}

// 重置方法
const handleReset = () => {
  searchForm.value = { ...initialSearchForm }
  countrySelection.value = []
  onTableSearch()
}

// 新增
const handleAdd = () => {
  editVipRef.value?.open()
}

// 导出方法
const handleExport = async () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  downloadFile(params)
    .catch(err => {
      message(t('vipManage.messages.downloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

// 编辑
const handleEdit = (row: VipRecord) => {
  editVipRef.value?.open({ ...row })
}

const handleViewHistory = (row: VipRecord) => {
  const id = row.userId

  historyDrawerRef.value?.open(id)
}

// 弹窗提交回调
const onEditOk = () => {
  onTableSearch()
}

// 获取工会列表
const searchUnionList = async () => {
  try {
    const res = await getUnionList()

    if (res.success) {
      unionList.value = res.result
    } else {
      message(t('vipManage.messages.getUnionListFailed'), { type: 'warning' })
    }
  } catch (error) {
    console.error('获取工会列表失败:', error)
    message(t('vipManage.messages.getUnionListFailed'), { type: 'error' })
  }
}

// 国家选择变化处理
const handleCountryChange = (countries: string[]) => {
  searchForm.value.country = countries
}

// 初始化
onMounted(() => {
  searchUnionList()
})
</script>

<template>
  <div class="vip-manage">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="dynamicSearchColumns"
        :show-number="12"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      >
        <template #plus-field-country>
          <CountryCascader
            v-model="countrySelection"
            placeholder="请选择国家"
            :label="''"
            @change="handleCountryChange"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('vipManage.title')"
        :columns="tableColumns"
        @refresh="onTableSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleAdd"
          >
            <template #icon><IconifyIconOnline icon="ep:plus" /></template>
            {{ t('buttons.add') }}
          </el-button>

          <el-button
            type="primary"
            @click="handleExport"
          >
            <template #icon><IconifyIconOnline icon="ep:download" /></template>
            {{ t('buttons.export') }}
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
            <template #avatar="{ row }">
              <el-avatar
                shape="square"
                :src="row.avatar"
              />
            </template>

            <template #info="{ row }">
              <div
                v-for="item in row.latestSvipUserInfo?.externalIdentity"
                :key="item.accountId"
              >
                <div>{{ item.appName }}-{{ item.level }}</div>

                <div>{{ item.accountId }}</div>
              </div>

              <div v-if="!row.latestSvipUserInfo?.externalIdentity.length">
                -
              </div>
            </template>

            <template #screenshots="{ row }">
              <template
                v-if="
                  row.latestSvipUserInfo?.screenshots.filter(Boolean).length
                "
              >
                <el-space>
                  <el-image
                    v-for="(
                      screenshot, index
                    ) in row.latestSvipUserInfo?.screenshots.filter(Boolean)"
                    :key="screenshot"
                    :src="screenshot"
                    :preview-src-list="
                      row.latestSvipUserInfo?.screenshots.filter(Boolean)
                    "
                    :initial-index="index as number"
                    show-progress
                    fit="contain"
                    style="max-height: 100px"
                    preview-teleported
                  />
                </el-space>
              </template>

              <div v-else>-</div>
            </template>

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
                  type="primary"
                  @click="() => handleViewHistory(row)"
                >
                  {{ t('vipManage.viewHistoryForm') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <EditVipModal
      ref="editVipRef"
      @ok="onEditOk"
    />

    <HistoryFormDrawer ref="historyDrawerRef" />
  </div>
</template>

<style lang="scss" scoped>
.vip-manage {
  padding: 20px;
}

.mt-4 {
  margin-top: 16px;
}
</style>
