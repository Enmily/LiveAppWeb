<script setup lang="ts">
import type {
  ErrorResponse,
  GetRankInfoReq,
  RankInfoItem
} from '@/types/grafana'
import type { LoadingConfig, PaginationProps } from '@pureadmin/table'

import {
  IS_IN_PROTECT_ENUM,
  RANK_CATEGORY_ENUM,
  RANK_CATEGORY_MAP,
  RANK_CYCLE_TYPE_ENUM,
  RANK_CYCLE_TYPE_MAP
} from '@/constants/grafana'
import { RegionEnum } from '@/constants/common'

import { exportAPPRankList, getAPPRankList } from '@/api/grafanaRank'
import { onMounted, reactive, ref } from 'vue'
import { AxiosError } from 'axios'
import SearchForm from '@/components/grafana/SearchForm.vue'
import dayjs from 'dayjs'
import { downloadBlob } from '@kiti/utils'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GrafanaRankList'
})

// 设置默认值（枚举的第一个值）
const form = reactive<GetRankInfoReq>({
  idNum: '',
  startDate: '',
  rankCategory: RANK_CATEGORY_ENUM.LIVE_GIFT, // 默认：直播收礼
  rankCycleType: RANK_CYCLE_TYPE_ENUM.WEEK, // 默认：周榜
  region: RegionEnum.TR, // 默认：TR
  unionId: '',
  pageNo: 1,
  pageSize: 10
})

const loading = ref(false)
const loadingConfig = reactive<LoadingConfig>({
  text: 'Loading...',
  background: 'rgba(240, 240, 240, 0.5)'
})
const exportLoading = ref(false)
const tableData = ref<RankInfoItem[]>([])

const paginationDefaults = (): PaginationProps => ({
  total: 0,
  pageSize: 10,
  currentPage: 1,
  pageSizes: [10, 20, 50, 100],
  align: 'right',
  background: true,
  size: 'default'
})
const pagination = reactive(paginationDefaults())

const columns: TableColumnList = [
  {
    label: '排名',
    prop: 'rank',
    sortable: true
  },
  {
    label: '用户 ID',
    prop: 'userId',
    showOverflowTooltip: true,
    sortable: true
  },
  {
    label: '昵称',
    prop: 'nickName',
    showOverflowTooltip: true,
    sortable: true
  },
  {
    label: '工会',
    prop: 'unionId',
    showOverflowTooltip: true
  },
  {
    label: '工会长昵称',
    prop: 'unionOwnerUid',
    showOverflowTooltip: true
  },
  {
    label: '榜单数值',
    prop: 'score',
    formatter: (row: RankInfoItem) =>
      row.score === -1 ? '未上榜' : `${row.score}`
  },
  {
    label: '榜单开始时间',
    prop: 'startTime',
    formatter: (row: RankInfoItem) => dayjs(row.startTime).format('YYYY-MM-DD')
  },
  {
    label: '榜单类型',
    prop: 'rankCategory',
    formatter: (row: RankInfoItem) =>
      RANK_CATEGORY_MAP[row.rankCategory] || row.rankCategory
  },
  {
    label: '榜单周期类型',
    prop: 'rankCycleType',
    formatter: (row: RankInfoItem) =>
      RANK_CYCLE_TYPE_MAP[row.rankCycleType] || row.rankCycleType
  },
  {
    label: '地区',
    prop: 'region'
  },
  {
    label: '保护区',
    prop: 'isInProtect',
    formatter: (row: RankInfoItem) => {
      const list = []

      if (row.isInProtect === IS_IN_PROTECT_ENUM.YES) {
        list.push('Prime')
      }
      if (row.isInStarProtect === IS_IN_PROTECT_ENUM.YES) {
        list.push('Star')
      }
      if (list.length === 0) {
        return '-'
      }
      return list.join(',')
    }
  }
]

const getList = () => {
  loading.value = true

  const params = {
    ...form,
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  } as GetRankInfoReq

  // 过滤空参数
  const filteredParams = Object.fromEntries(
    Object.entries(params).filter(([key, value]) => {
      // 保留 pageNo 和 pageSize，过滤其他空值
      if (key === 'pageNo' || key === 'pageSize') {
        return true
      }
      // 过滤空字符串、null、undefined
      return value !== '' && value !== null && value !== undefined
    })
  ) as GetRankInfoReq

  getAPPRankList(filteredParams)
    .then(res => {
      tableData.value = res?.data?.weekRankVoList || []
      pagination.total = res?.data?.total || 0
    })
    .catch((err: AxiosError<ErrorResponse>) => {
      message(err?.response?.data?.message || '获取榜单数据失败', {
        type: 'error'
      })
    })
    .finally(() => {
      loading.value = false
    })
}

const onSearch = () => {
  // 搜索时重置页码为1
  pagination.currentPage = 1
  getList()
}
const onReset = () => {
  Object.assign(form, {
    idNum: '',
    startDate: '',
    rankCategory: RANK_CATEGORY_ENUM.LIVE_GIFT, // 重置为默认值
    rankCycleType: RANK_CYCLE_TYPE_ENUM.WEEK, // 重置为默认值
    region: RegionEnum.TR, // 重置为默认值
    unionId: ''
  })
  onSearch()
}

const onPageSizeChange = (val: number) => {
  pagination.pageSize = val
  onSearch()
}
const onPageCurrentChange = (val: number) => {
  pagination.currentPage = val
  getList()
}

const onExport = () => {
  exportLoading.value = true
  const params: GetRankInfoReq = {
    ...form,
    pageNo: 1,
    pageSize: 10000 // 导出全部数据
  }

  exportAPPRankList(params)
    .then(res => {
      downloadBlob(res, `Grafana 榜单_${new Date().getTime()}.xlsx`)
    })
    .catch(err => {
      console.error(err)
      message(t('tips.exportFailed'), { type: 'error' })
    })
    .finally(() => {
      exportLoading.value = false
    })
}

onMounted(() => {
  getList()
})
</script>

<template>
  <div class="grafana-rank-page bg-white p-4 rounded-lg">
    <SearchForm
      v-model:form="form"
      :loading="loading"
      @search="onSearch"
      @reset="onReset"
    />

    <div style="margin: 8px 0">
      <el-alert
        title="只限 TR 和 AR 地区使用。"
        type="warning"
        :closable="false"
        show-icon
      />
    </div>

    <div class="table-grafana-container">
      <el-form class="table-grafana-toolbar">
        <el-form-item>
          <CustomButton
            preset="export"
            :loading="exportLoading"
            @click="onExport"
          />
        </el-form-item>
      </el-form>

      <PureTable
        class="table-grafana-rank"
        min-height="50vh"
        max-height="68vh"
        align-whole="center"
        border
        :data="tableData"
        :columns="columns"
        :pagination="pagination"
        :loading="loading"
        :loading-config="loadingConfig"
        @page-size-change="onPageSizeChange"
        @page-current-change="onPageCurrentChange"
      />
    </div>
  </div>
</template>
