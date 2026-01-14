<script setup lang="ts">
import { getCountrySelectData, getPageConfig } from '../pageConfig'
import { MerchantListTableRow } from '../types'
import { message } from '@/utils/message'
import { queryGoldMerchantList } from '@/api/wallet/goldMerchantManage/goldMerchantTransRecord'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const visible = ref(false)
const currentRow = ref<MerchantListTableRow>(null)
const { merchantTypeOption } = getPageConfig()

const filterDefaults = () => ({
  createTimeRange: null,
  nickName: '',
  idNum: '',
  sellingCountryCodes: null,
  forTest: 0,
  status: 0
})

const queryParam = ref(filterDefaults())

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }],
  mobile: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}
const props = defineProps<{
  handleSelectUser: (params) => void
}>()

const searchColumns: SearchColumns = [
  {
    label: t('common.certificationTime'),
    prop: 'createTimeRange',
    valueType: 'date-picker',
    fieldProps: {
      type: 'daterange',
      valueFormat: 'YYYY-MM-DD'
    }
  },
  {
    label: t('common.userId'),
    prop: 'idNum'
  },
  {
    label: t('common.userNickname'),
    prop: 'nickName'
  },
  {
    label: t('common.merchantType'),
    prop: 'merchantType',
    valueType: 'select',
    options: merchantTypeOption
  },
  {
    label: t('common.shortCountryCode'),
    prop: 'sellingCountryCodes',
    valueType: 'cascader',
    fieldProps: {
      collapseTags: true,
      collapseTagsTooltip: true,
      maxCollapseTags: 1,
      filterable: true,
      filterMethod: (node, keyword) => {
        if (!keyword) {
          return true
        }

        const label = node.label || ''

        return label.toLowerCase().includes(keyword.toLowerCase())
      },
      props: {
        multiple: true
      },
      options: getCountrySelectData()
    }
  },
  {
    label: t('wallet.goldMerchantTransRecord.ignoreTest'),
    prop: 'forTest',
    valueType: 'switch',
    fieldProps: {
      activeValue: 0,
      inactiveValue: 1,
      activeText: t('common.yes'),
      inactiveText: t('common.no'),
      inlinePrompt: true
    }
  }
]

const columns = [
  {
    type: 'index',
    label: '#',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('common.userId'),
    prop: 'idNum',
    minWidth: 100
  },
  {
    label: t('common.userNickname'),
    prop: 'nickname',
    minWidth: 130
  },
  {
    label: t('common.shortCountryCode'),
    prop: 'shortCountryCode',
    minWidth: 90,
    formatter: row => {
      if (row.sellingCountryCodes) {
        return row.sellingCountryCodes.join(',')
      }

      return row.shortCountryCode
    }
  },
  {
    label: t('common.merchantType'),
    prop: 'merchantType',
    minWidth: 90,
    formatter: (row, column, cellValue) => {
      const statusMap: Record<number, string> = {
        1: t('wallet.goldMerchantTransRecord.merchantTypeLevel1'),
        2: t('wallet.goldMerchantTransRecord.merchantTypeLevel2')
      }

      return statusMap[cellValue] || '-'
    }
  },
  {
    label: t('wallet.goldMerchantTransRecord.maxChildNum'),
    prop: 'maxChildNum',
    minWidth: 120
  },
  {
    label: t('wallet.goldMerchantTransRecord.whatsapp'),
    prop: 'whatsapp',
    minWidth: 120
  },
  {
    label: t('common.avatar'),
    prop: 'avatar',
    slot: 'avatar',
    width: 80
  },
  {
    label: t('common.goldBalance'),
    prop: 'gold',
    width: 90
  },
  {
    label: t('common.certificationTime'),
    prop: 'createTime',
    width: 110
  },
  {
    label: t('common.orderNum'),
    prop: 'orderNum',
    width: 60
  },
  {
    label: t('wallet.goldMerchantTransRecord.merchantStatus'),
    prop: 'status',
    minWidth: 90,
    formatter: (row, column, cellValue) => {
      const statusMap: Record<number, string> = {
        0: t('wallet.goldMerchantTransRecord.merchantStatusNormal'),
        1: t('status.freeze')
      }

      return statusMap[cellValue] || '-'
    }
  }
]

const handleFormatParams = (params, pagination?) => {
  const paramsVal = {
    ...params,
    startTime: params?.createTimeRange
      ? `${params?.createTimeRange?.[0]} 00:00:00`
      : '',
    endTime: params?.createTimeRange
      ? `${params?.createTimeRange?.[1]} 23:59:59`
      : '',
    forTest: queryParam.value.forTest === 0 ? 0 : null,
    sellingCountryCodes: params?.sellingCountryCodes
      ?.map(item => item[1])
      .join(',')
  }

  if (pagination) {
    paramsVal.pageNo = pagination.currentPage
    paramsVal.pageSize = pagination.pageSize
  }

  delete paramsVal.createTimeRange

  return paramsVal
}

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
  immediate: false,
  searchParams: queryParam,
  fetchApi: queryGoldMerchantList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('wallet.goldMerchantTransRecord.getGoldMerchantListFailed'), {
      type: 'error'
    })
  }
})

const onCurrentChange = (row: MerchantListTableRow) => {
  currentRow.value = row
}

const searchReset = () => {
  queryParam.value = filterDefaults()
  onSearch()
}

const open = () => {
  visible.value = true
  fetchData()
}

const handleOk = () => {
  if (!currentRow.value) {
    message(t('wallet.goldMerchantTransRecord.pleaseSelectGoldMerchant'), {
      type: 'warning'
    })
    return
  }
  props.handleSelectUser(currentRow.value)
  visible.value = false
}

const handleClose = () => {
  currentRow.value = null
  visible.value = false
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('menus.goldMerchantList')"
    width="1200px"
  >
    <el-card>
      <PlusSearch
        v-model="queryParam"
        :rules="rules"
        :columns="searchColumns"
        :show-number="6"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="searchReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTable
        border
        :header-cell-style="headerCellStyle"
        :columns="columns"
        :data="tableData"
        :pagination="pagination"
        :loading="loading"
        :loading-config="loadingConfig"
        highlight-current-row
        @current-change="onCurrentChange"
        @page-current-change="onPageCurrentChange"
        @page-size-change="onPageSizeChange"
      >
        <template #avatar="{ row }">
          <el-image
            style="width: 50px; height: 50px"
            :src="row.avatar"
            fit="cover"
          />
        </template>
      </PureTable>
    </el-card>

    <template #footer>
      <el-button
        type="info"
        @click="handleClose"
      >
        {{ t('buttons.close') }}
      </el-button>

      <el-button
        type="primary"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
