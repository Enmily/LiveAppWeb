<script setup lang="ts">
import { PostPayChannelPageRequest, postPayChannelPage } from '@/api/payChannel'

import { computed, onMounted, ref } from 'vue'

import ChannelModal from './components/ChannelModal.vue'
import CountryCascader from '@/components/common/CountryCascader.vue'
import SubChannelModal from './components/SubChannelModal.vue'
import ViewSubChannelModal from './components/ViewSubChannelModal.vue'

import type { PaginationProps } from '@pureadmin/table'
import type { TPayChannelRecord } from './types'
import { getPageConfig } from './pageConfig'
import { hasAuth } from '@/router/utils'
import { message } from '@/utils/message'
import { replaceChannelIdsWithNames } from '@/utils/formatChannelParams'
import { t } from '@/plugins/i18n'

import { useChannelList } from '@/hooks/useChannelList'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'PayChannelManageList'
})

const { searchColumns, tableColumns } = getPageConfig()

// 使用渠道列表 composable
const {
  mainChannelList,
  subChannelList,
  fetchMainChannelList,
  onMainChannelChange
} = useChannelList()

// 搜索表单初始值
const initialSearchForm: PostPayChannelPageRequest = {
  channelName: undefined,
  subChannelName: undefined,
  countryList: undefined
}

// 搜索表单数据
const searchForm = ref<PostPayChannelPageRequest>({ ...initialSearchForm })

// 国家选择数据
const countrySelection = ref<string[][]>([])

// 模态框状态
const channelModalRef = ref()
const subChannelModalRef = ref()
const viewSubChannelModalRef = ref()

// 动态生成搜索列配置
const dynamicSearchColumns = computed(() => {
  const columns = [...searchColumns]

  // 动态设置大渠道选项
  const mainChannelColumn = columns.find(col => col.prop === 'channelName')

  if (mainChannelColumn) {
    mainChannelColumn.options = mainChannelList.value.map(item => ({
      label: item.name,
      value: item.id
    }))
  }

  // 动态设置子渠道选项
  const subChannelColumn = columns.find(col => col.prop === 'subChannelName')

  if (subChannelColumn) {
    subChannelColumn.options = subChannelList.value.map(item => ({
      label: item.name,
      value: item.id
    }))
  }

  return columns
})

// 处理搜索参数
const handleFormatParams = (
  params: PostPayChannelPageRequest,
  pagination?: PaginationProps
): PostPayChannelPageRequest => {
  const formattedParams = {
    ...params,
    pageNo: pagination?.currentPage || 1,
    pageSize: pagination?.pageSize || 10
  }

  // 处理大渠道ID转换为名称
  // 公用方法：将渠道/子渠道 ID 转换为名称
  replaceChannelIdsWithNames(
    formattedParams,
    mainChannelList.value,
    subChannelList.value
  )
  // 处理国家参数，转换为数组格式
  if (
    formattedParams.countryList &&
    Array.isArray(formattedParams.countryList)
  ) {
    // 将二维数组转换为一维数组
    formattedParams.countryList = formattedParams.countryList.flat()
  }

  return formattedParams
}

// 使用 useTable hook
const {
  tableData,
  loading,
  loadingConfig,
  pagination,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch: onTableSearch
} = useTable<PostPayChannelPageRequest, any>({
  searchParams: searchForm,
  fetchApi: postPayChannelPage,
  transformParams: handleFormatParams,
  immediate: false
})

// 搜索方法
const onSearch = () => {
  onTableSearch()
}

// 重置方法
const handleReset = () => {
  searchForm.value = { ...initialSearchForm }
  countrySelection.value = []
  subChannelList.value = []
  onTableSearch()
}

// 新增方法
const handleAdd = () => {
  channelModalRef.value.open(null)
}

// 编辑方法
const handleEdit = (row: TPayChannelRecord) => {
  channelModalRef.value.open(row)
}

// 增加子渠道方法
const handleAddSubChannel = (row: TPayChannelRecord) => {
  subChannelModalRef.value.open({
    channelId: row?.id || '',
    channelName: row?.name || '',
    appId: row?.appId || '',
    status: row?.status || 0,
    platform: row?.platform || 3
  })
}

// 查看子渠道方法
const handleViewSubChannel = (row: TPayChannelRecord) => {
  viewSubChannelModalRef.value.open({
    channelId: row?.id || '',
    channelName: row?.name || ''
  })
}

// 国家选择变化处理
const handleCountryChange = (countries: string[]) => {
  searchForm.value.countryList = countries
}

// 监听大渠道选择变化（重写以包含搜索表单更新）
const onMainChannelChangeWrapper = (value: number | undefined) => {
  searchForm.value.subChannelName = undefined
  onMainChannelChange(value)
}

// 模态框成功回调
const handleModalSuccess = () => {
  onTableSearch()
}

// 初始化
onMounted(() => {
  fetchMainChannelList('')
  onTableSearch()
})
</script>

<template>
  <div class="pay-channel-list">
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
        <template #plus-field-countryList>
          <CountryCascader
            v-model="countrySelection"
            :placeholder="t('payChannelManage.search.countryPlaceholder')"
            :label="''"
            @change="handleCountryChange"
          />
        </template>

        <template #plus-field-channelName>
          <el-select
            v-model="searchForm.channelName"
            :placeholder="
              t('payChannelManage.search.mainChannelNamePlaceholder')
            "
            clearable
            @change="onMainChannelChangeWrapper"
          >
            <el-option
              v-for="item in mainChannelList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('payChannelManage.list.title')"
        :columns="tableColumns"
        @refresh="onTableSearch"
      >
        <template #buttons>
          <el-button
            v-if="hasAuth('btn:add:payChannelManageList')"
            type="primary"
            @click="handleAdd"
          >
            <template #icon><IconifyIconOnline icon="ep:plus" /></template>
            {{ t('buttons.add') }}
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
            label-width="120px"
            table-layout="auto"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #channelImage="{ row }">
              <el-avatar
                shape="square"
                :src="row.previewUrl"
                :size="40"
              />
            </template>

            <template #operation="{ row }">
              <el-button
                v-if="hasAuth('btn:addSubChannel:payChannelManageList')"
                link
                type="primary"
                @click="() => handleAddSubChannel(row)"
              >
                {{ t('payChannelManage.list.buttons.addSubChannel') }}
              </el-button>

              <el-button
                link
                type="primary"
                @click="() => handleViewSubChannel(row)"
              >
                {{ t('payChannelManage.list.buttons.viewSubChannel') }}
              </el-button>

              <el-button
                v-if="hasAuth('btn:edit:payChannelManageList')"
                link
                type="primary"
                @click="() => handleEdit(row)"
              >
                {{ t('payChannelManage.actions.edit') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <!-- 渠道新增/编辑模态框 -->
    <ChannelModal
      ref="channelModalRef"
      @success="handleModalSuccess"
    />

    <SubChannelModal
      ref="subChannelModalRef"
      @success="handleModalSuccess"
    />

    <ViewSubChannelModal
      ref="viewSubChannelModalRef"
      @success="handleModalSuccess"
    />
  </div>
</template>

<style lang="scss" scoped>
.pay-channel-list {
  padding: 20px;
}
</style>
