<script setup lang="ts">
import {
  PostPayChannelSortSortListRequest,
  postPayChannelSortSortList
} from '@/api/payChannelSort'
import { computed, onMounted, ref } from 'vue'

import ChannelSortingModal from './components/ChannelSortingModal.vue'
import CountryCascader from '@/components/common/CountryCascader.vue'

import type { PaginationProps } from '@pureadmin/table'
import type { PayChannelSortingRecord } from './types'
import { postPayChannelList } from '@/api/payChannel'

import { getPageConfig } from './pageConfig'
import { hasAuth } from '@/router/utils'
import { message } from '@/utils/message'

import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'PayChannelSorting'
})

const { searchColumns, tableColumns } = getPageConfig()

// 搜索表单初始值
const initialSearchForm: PostPayChannelSortSortListRequest = {
  channelName: undefined,
  countryList: undefined
}

// 搜索表单数据
const searchForm = ref<PostPayChannelSortSortListRequest>({
  ...initialSearchForm
})

// 国家选择数据
const countrySelection = ref<string[][]>([])

// 渠道名称列表数据
const channelNameList = ref<
  Array<{
    id: number
    name: string
    subPayChannelList: Array<{ id: number; name: string }>
  }>
>([])

// 动态生成搜索列配置
const dynamicSearchColumns = computed(() => {
  const columns = searchColumns.map(col => ({ ...col }))

  // 动态设置渠道名称选项
  const channelNameColumn = columns.find(col => col.prop === 'channelName')

  if (channelNameColumn) {
    channelNameColumn.options = channelNameList.value
      .filter(item => item.id !== null && item.id !== undefined && item.name)
      .map(item => ({
        label: item.name,
        value: item.name
      }))
  }

  return columns
})

// 处理搜索参数
const handleFormatParams = (
  params: PostPayChannelSortSortListRequest,
  pagination?: PaginationProps
): PostPayChannelSortSortListRequest => {
  const formattedParams = {
    ...params,
    pageNo: pagination?.currentPage || 1,
    pageSize: pagination?.pageSize || 10
  }

  console.log(formattedParams)

  // 处理国家参数，转换为数组格式
  if (
    formattedParams.countryList &&
    Array.isArray(formattedParams.countryList)
  ) {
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
} = useTable<PostPayChannelSortSortListRequest, any>({
  searchParams: searchForm,
  fetchApi: postPayChannelSortSortList,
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
  onTableSearch()
}

// Modal 引用
const channelSortingModalRef = ref()

// 新增排序方法
const handleAdd = () => {
  channelSortingModalRef.value.open({
    channelNameList: channelNameList.value,
    isEdit: false
  })
}

// 编辑方法
const handleEdit = (row: PayChannelSortingRecord) => {
  channelSortingModalRef.value.open({
    row,
    channelNameList: channelNameList.value,
    isEdit: true
  })
}

// 模态框成功回调
const handleModalSuccess = () => {
  onTableSearch()
}

// 国家选择变化处理
const handleCountryChange = async (countries: string[]) => {
  searchForm.value.countryList = countries
  await fetchMainChannelList(countries)
}

// 获取渠道名称列表
const fetchMainChannelList = async (countries: string[] = []) => {
  try {
    const res = await postPayChannelList({
      country: countries.length ? countries.join(',') : ''
    })

    channelNameList.value = res.result.map(item => ({
      id: item.id,
      name: item.name,
      subPayChannelList: item.subPayChannelList.map(subItem => ({
        id: subItem.id,
        name: subItem.name
      }))
    }))
  } catch (error) {
    console.error(
      t('payChannelManage.list.message.fetchMainChannelError'),
      error
    )
  }
}

// 初始化
onMounted(async () => {
  onTableSearch()
  await fetchMainChannelList([])
})
</script>

<template>
  <div class="pay-channel-sorting">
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
        <template #plus-field-channelName>
          <el-select
            v-model="searchForm.channelName"
            clearable
            filterable
            :placeholder="
              t('payChannelManage.sorting.channelSortingModal.selectChannel')
            "
            style="width: 100%"
          >
            <!-- 平铺展示：先父渠道，再其子渠道 -->
            <el-option
              v-for="channel in channelNameList"
              :key="`main-${channel.id}`"
              :label="channel.name"
              :value="channel.name"
            />

            <template
              v-for="channel in channelNameList"
              :key="`subs-${channel.id}`"
            >
              <el-option
                v-for="sub in channel.subPayChannelList"
                :key="`sub-${channel.id}-${sub.id}`"
                :label="`${channel.name}-${sub.name}`"
                :value="sub.name"
              />
            </template>
          </el-select>
        </template>

        <template #plus-field-countryList>
          <CountryCascader
            v-model="countrySelection"
            :placeholder="t('payChannelManage.search.countryPlaceholder')"
            :label="''"
            @change="handleCountryChange"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('payChannelManage.sorting.title')"
        :columns="tableColumns"
        @refresh="onTableSearch"
      >
        <template #buttons>
          <el-button
            v-if="hasAuth('btn:add:payChannelManageSorting')"
            type="primary"
            @click="handleAdd"
          >
            <template #icon><IconifyIconOnline icon="ep:plus" /></template>
            {{ t('payChannelManage.sorting.buttons.addSorting') }}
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
            <template #sortingDetails="{ row }">
              <div v-if="row.sortList && Array.isArray(row.sortList)">
                <div
                  v-for="(item, index) in row.sortList"
                  :key="item.id"
                >
                  {{ (index as number) + 1 }}. {{ item.name }}
                </div>
              </div>
            </template>

            <template #operation="{ row }">
              <el-button
                v-if="hasAuth('btn:edit:payChannelManageSorting')"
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

    <!-- 渠道排序 Modal -->
    <ChannelSortingModal
      ref="channelSortingModalRef"
      @success="handleModalSuccess"
    />
  </div>
</template>

<style lang="scss" scoped>
.pay-channel-sorting {
  padding: 20px;
}
</style>
