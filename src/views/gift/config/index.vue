<script setup lang="ts">
import type { FilterParams, GiftConfigRow } from '@/types/gift'
import { GIFT_BUS_TYPE_OPTIONS, GIFT_TYPE_OPTIONS } from '@/constants/gift'
import type { LoadingConfig, PaginationProps } from '@pureadmin/table'
import { onMounted, reactive, ref } from 'vue'
import FilterForm from '@/components/gift/FilterForm.vue'
import GiftConfigModal from '@/components/gift/GiftConfigModal.vue'
import { getList } from '@/api/gift'
import { message } from '@/utils/message'
import { optionArrayToMap } from '@/utils/common'

defineOptions({
  name: 'GiftConfig'
})

const giftConfigModalRef = ref<typeof GiftConfigModal>()

const loading = ref(false)
const loadingConfig = ref<LoadingConfig>({
  text: 'Loading...',
  background: 'rgba(240, 240, 240, 0.5)'
})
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

const tableData = ref([])
const columns: TableColumnList = [
  {
    label: '#',
    sortable: true,
    formatter: (row, column, value, index) => `${index + 1}`
  },
  {
    label: '礼物 ID',
    prop: 'id',
    sortable: true
  },
  {
    label: '礼物名称',
    prop: 'giftName',
    formatter: row => {
      const giftNameList = row.giftNameList ?? []
      const itemEN = giftNameList.find(
        (i: { language: string }) => i.language === 'EN'
      )

      return itemEN?.translation || row.giftName
    }
  },
  {
    label: '礼物 ICON',
    prop: 'giftImg',
    slot: 'giftImg'
  },
  {
    label: '上线国家',
    prop: 'countries',
    formatter: row => {
      if (!row.availableCountries.length) {
        return '-'
      }

      const list = row.availableCountries.map(
        (x: { country: string }) => x.country
      )

      return list.join(', ')
    }
  },
  {
    label: '礼物价格',
    prop: 'giftPrice',
    sortable: true,
    formatter: (row, column, value) =>
      !!value ? value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''
  },
  {
    label: '是否连击',
    prop: 'comboGift',
    formatter: (row, column, value: boolean) => (value ? '连击' : '不连击')
  },
  {
    label: '排序',
    prop: 'sort',
    sortable: true,
    formatter: (row, column, value) => value || '-'
  },
  {
    label: '礼物类型',
    prop: 'giftType',
    formatter: (row, column, value: number) =>
      optionArrayToMap(GIFT_TYPE_OPTIONS)[value] || '-'
  },
  {
    label: '业务礼物类型',
    prop: 'giftBusType',
    formatter: (row, column, value: number) =>
      optionArrayToMap(GIFT_BUS_TYPE_OPTIONS)[value] || '-'
  },
  {
    label: '是否上架',
    prop: 'useFlag',
    sortable: true,
    formatter: (row, column, value: number) =>
      ({
        0: '下架',
        1: '上架'
      })[value] || '-'
  },
  {
    label: '操作',
    prop: 'action',
    slot: 'action',
    width: 100,
    fixed: 'right'
  }
]

const listTable = () => {
  loading.value = true

  const params = {
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize,
    ...filter.value
  }

  for (const key in params) {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      if (!params[key] && params[key] !== 0) {
        delete params[key]
      }
    }
  }

  if (!params.translation) {
    delete params.language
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

const filterDefaults = (): FilterParams => ({
  id: undefined,
  translation: undefined,
  language: 'EN',
  country: undefined,
  useFlag: undefined,
  comboGift: undefined,
  giftType: undefined,
  giftBusType: undefined
})
const filter = ref(filterDefaults())
const onReset = () => {
  filter.value = filterDefaults()
  listTable()
}

const addGift = () => {
  giftConfigModalRef.value.showAdd()
}
const tableEdit = (row: GiftConfigRow) => {
  giftConfigModalRef.value.showEdit(row)
}

onMounted(() => {
  listTable()
})
</script>

<template>
  <div class="gift-config-page bg-white p-4 rounded-lg">
    <FilterForm
      v-model="filter"
      @search="listTable"
      @reset="onReset"
    />

    <el-form class="table-toolbar">
      <el-form-item>
        <el-button
          class="toolbar-button-add"
          type="success"
          @click="addGift"
        >
          <el-icon class="el-icon--left">
            <IconifyIconOnline icon="ri:add-line" />
          </el-icon>
          新增
        </el-button>
      </el-form-item>
    </el-form>

    <PureTable
      class="table-gift-config"
      min-height="50vh"
      max-height="68vh"
      alignWhole="center"
      border
      :data="tableData"
      :columns="columns"
      :pagination="pagination"
      :loading="loading"
      :loading-config="loadingConfig"
      @page-size-change="onPageSizeChange"
      @page-current-change="onPageCurrentChange"
    >
      <template #giftImg="{ row }">
        <el-image
          :src="row.giftImg"
          style="max-width: 180px; max-height: 100px"
          preview-teleported
          lazy
          :preview-src-list="[row.giftImg]"
        />
      </template>

      <template #action="{ row }">
        <el-button
          type="primary"
          @click="tableEdit(row)"
        >
          编辑
        </el-button>
      </template>
    </PureTable>

    <GiftConfigModal
      ref="giftConfigModalRef"
      @submit="onReset"
    />
  </div>
</template>
