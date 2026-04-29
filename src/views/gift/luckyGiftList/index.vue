<script lang="ts" setup>
import type { FilterParams, GiftRecord } from '@/types/luckyGiftList'
import type { LoadingConfig, PaginationProps } from '@pureadmin/table'
import { downloadFile, getGiftList, getList } from '@/api/luckyGift'
import { onMounted, reactive, ref } from 'vue'
import { getColumns } from './config'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'LuckyGiftList'
})

const loading = ref(false)
const loadingConfig = ref<LoadingConfig>({
  text: 'Loading...',
  background: 'rgba(240, 240, 240, 0.5)'
})
const searchColumns = ref<SearchColumns>([
  {
    label: t('gift.luckyGiftList.giftId'),
    prop: 'giftId',
    valueType: 'select'
  },
  {
    label: t('gift.luckyGiftList.sendTime'),
    prop: 'timeRanger',
    valueType: 'date-picker',
    colProps: {
      md: 24,
      lg: 16
    },
    fieldProps: {
      type: 'datetimerange',
      valueFormat: 'YYYY-MM-DD HH:mm:ss'
    }
  },
  {
    label: t('gift.luckyGiftList.sendCount'),
    prop: 'sendCount',
    valueType: 'select',
    options: [
      {
        label: '1',
        value: 1
      },
      {
        label: '10',
        value: 10
      },
      {
        label: '99',
        value: 99
      },
      {
        label: '199',
        value: 199
      },
      {
        label: '999',
        value: 999
      }
    ]
  },
  {
    label: t('gift.luckyGiftList.winMultiplier'),
    prop: 'winMultiplier',
    valueType: 'input-number',
    fieldProps: {
      min: 1
    },
    formItemProps: {
      labelWidth: 120
    }
  },
  {
    label: t('gift.luckyGiftList.sendUserId'),
    prop: 'sendUserId'
  },
  {
    label: t('gift.luckyGiftList.receiveUserId'),
    prop: 'receiveUserId'
  }
])
const columns = getColumns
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
  giftId: undefined,
  timeRanger: undefined,
  sendCount: undefined,
  winMultiplier: undefined,
  sendUserId: undefined,
  receiveUserId: undefined
})
const filter = ref(filterDefaults())
const tableData = ref([])
const formatParams = () => {
  const params = {
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize,
    ...filter.value,
    startTimeStr: filter.value.timeRanger?.[0] || '',
    endTimeStr: filter.value.timeRanger?.[1] || ''
  }

  delete params.timeRanger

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
      message('请求失败', { type: 'error' })
    })
    .finally(() => {
      loading.value = false
    })
}
const handleReset = () => {
  filter.value = filterDefaults()
  listTable()
}
const exportConfirmLoading = ref(false)
const handleExport = () => {
  const params = formatParams()

  exportConfirmLoading.value = true
  downloadFile({
    ...params
  })
    .then(() => {
      message(t('union.exportSuccess'), { type: 'success' })
    })
    .catch(err => {
      console.error(err)
      message(t('tips.exportFailed'), { type: 'error' })
    })
}

onMounted(async () => {
  listTable()
  const res = await getGiftList({ pageNo: 1, pageSize: 1000, giftBusType: 1 })

  // @ts-ignore
  searchColumns.value[0].options =
    (res?.result?.records as GiftRecord[])?.map((record: any) => ({
      label: record.id,
      value: record.id
    })) ?? []
  // 重新赋值以触发响应式更新
})
</script>

<template>
  <div class="page-gift-lucky-list">
    <el-card>
      <PlusSearch
        v-model="filter"
        :columns="searchColumns"
        :show-number="12"
        label-width="100"
        label-position="right"
        @keydown.enter="listTable"
        @search="listTable"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.luckyGiftList')"
        :columns="columns"
        @refresh="listTable"
      >
        <template #buttons>
          <CustomButton
            preset="export"
            :loading="exportConfirmLoading"
            @click="handleExport"
          />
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
          />
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
