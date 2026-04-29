<script setup lang="tsx">
import {
  type ExtraAttrsType,
  type FetchDomainSpeedListBody,
  type SpeedListItem,
  SpeedTypeEnum,
  type SpeedTypeEnumType,
  fetchUserDomainSpeedList
} from '@/api/userList'
import { ref, watch } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'DomainSpeedList'
})

const props = defineProps<{
  userId: string
}>()
const searchParams = ref<Partial<FetchDomainSpeedListBody>>({
  userId: props.userId,
  speedType: undefined
})

watch(
  () => props.userId,
  val => {
    searchParams.value.userId = val
    if (val) {
      onSearch()
    }
  }
)

const getSpeedTypeLabel = (speedType: SpeedTypeEnumType) =>
  speedType === SpeedTypeEnum.CDN
    ? t('userList.detail.domain.speedList.speedTypeEnum.cdn')
    : t('userList.detail.domain.speedList.speedTypeEnum.ga')

const formatTag = (text: string, type: string = 'error') => (
  <el-tag type={type}>{text}</el-tag>
)

const searchColumns: SearchColumns = [
  {
    label: t('userList.detail.domain.speedList.columns.speedType'),
    prop: 'speedType',
    valueType: 'select',
    options: [
      {
        label: t('userList.detail.domain.speedList.speedTypeEnum.cdn'),
        value: SpeedTypeEnum.CDN
      },
      {
        label: t('userList.detail.domain.speedList.speedTypeEnum.ga'),
        value: SpeedTypeEnum.GA
      }
    ]
  }
]
const tableColumns: TableColumnList = [
  // {
  //   label: '批次号',
  //   prop: 'batch',
  //   width: 140
  // },
  {
    type: 'index',
    label: '#'
  },
  {
    label: t('userList.detail.domain.speedList.columns.speedType'),
    prop: 'speedType',
    sortable: true,
    formatter: (row: SpeedListItem) => getSpeedTypeLabel(row.speedType)
  },
  {
    label: t('userList.detail.domain.speedList.columns.testUrl'),
    prop: 'testUrl',
    minWidth: 180
  },
  {
    label: t('common.status'),
    prop: 'extra',
    minWidth: 100,
    formatter: (row: SpeedListItem) => {
      const { status, statusCode, corsBlocked }: ExtraAttrsType = JSON.parse(
        row.extra
      )

      if (status === 'timeout') {
        return formatTag('Timeout')
      }

      if (corsBlocked && !statusCode) {
        return formatTag('CORS')
      }

      if (status === 'error' && !statusCode) {
        return formatTag('Failed')
      }

      return formatTag(statusCode, 'success')
    }
  },
  {
    label: t('common.speed'),
    prop: 'extra',
    minWidth: 100,
    formatter: (row: SpeedListItem) => {
      const { speed }: ExtraAttrsType = JSON.parse(row.extra)

      if (speed <= 0) {
        return formatTag('N/A')
      }
      return `${speed} KB/s`
    }
  },
  {
    label: t('common.size'),
    prop: 'extra',
    minWidth: 100,
    formatter: (row: SpeedListItem) => {
      const { size, corsBlocked }: ExtraAttrsType = JSON.parse(row.extra)

      if (corsBlocked && !size) {
        return formatTag('CORS')
      }
      if (!size) {
        return formatTag('N/A')
      }
      if (size < 1024) {
        return `${size} B`
      }
      if (size < 1024 * 1024) {
        return `${(size / 1024).toFixed(2)} KB`
      }
      return `${(size / 1024 / 1024).toFixed(2)} MB`
    }
  },
  {
    label: t('userList.detail.domain.speedList.columns.costMs'),
    prop: 'costMs',
    sortable: true,
    minWidth: 120,
    formatter: (row: SpeedListItem) => {
      if (row.costMs > 10000) {
        return formatTag(`${row.costMs}`)
      }
      return `${row.costMs}`
    }
  },
  {
    label: 'VPN',
    prop: 'extra',
    formatter: (row: SpeedListItem) => {
      const { vpn }: ExtraAttrsType = JSON.parse(row.extra)

      if (vpn === null) {
        return formatTag('N/A')
      }
      return vpn ? t('status.enabled') : t('status.none')
    }
  },
  {
    label: t('userList.detail.domain.speedList.columns.createTime'),
    prop: 'createTime',
    width: 120
  }
]

const {
  loading,
  pagination,
  tableData,
  loadingConfig,
  headerCellStyle,
  fetchData,
  onSearch: onTableSearch,
  onPageCurrentChange,
  onPageSizeChange
} = useTable<Partial<FetchDomainSpeedListBody>, SpeedListItem>({
  searchParams,
  fetchApi: fetchUserDomainSpeedList,
  immediate: true,
  paginationConfig: {
    // pageSize: 12,
    // pageSizes: [12, 24, 36, 60, 120],
    pageSize: 9,
    pageSizes: [9, 18, 27, 45, 90],
    // pageSize: 8,
    // pageSizes: [8, 16, 24, 40, 80],
    background: false
  }
})

const onSearch = () => {
  pagination.value.currentPage = 1
  onTableSearch()
}

const onReset = () => {
  searchParams.value.speedType = undefined
  pagination.value.currentPage = 1
  onTableSearch()
}
</script>

<template>
  <el-card>
    <PlusSearch
      v-model="searchParams"
      :columns="searchColumns"
      label-width="auto"
      label-position="right"
      @keydown.enter="onSearch"
      @search="onSearch"
      @reset="onReset"
    />
  </el-card>

  <el-card class="mt-2">
    <PureTableBar
      :title="t('userList.detail.domain.speedList.title')"
      :columns="tableColumns"
      @refresh="fetchData"
    >
      <template #default="{ size, dynamicColumns }">
        <PureTable
          height="50vh"
          align-whole="center"
          border
          :header-cell-style="headerCellStyle"
          :size="size"
          :data="tableData"
          :columns="dynamicColumns"
          :pagination="pagination"
          :loading="loading"
          :loading-config="loadingConfig"
          @page-current-change="onPageCurrentChange"
          @page-size-change="onPageSizeChange"
        />
      </template>
    </PureTableBar>
  </el-card>
</template>
