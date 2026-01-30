<script setup lang="ts">
import {
  PostPayChannelSetPageRequest,
  postPayChannelSetDo,
  postPayChannelSetGetPayChannelConfig,
  postPayChannelSetPage
} from '@/api/payChannelSet'

import { computed, onMounted, ref } from 'vue'

import type { PayChannelPricingRecord } from './types'
import { downloadFile } from '@/api/payChannelManage/index'
import { useChannelList } from '@/hooks/useChannelList'

import CountryCascader from '@/components/common/CountryCascader.vue'
import { ElMessageBox } from 'element-plus'
import type { PaginationProps } from '@pureadmin/table'

import ChannelPackageModal from './components/ChannelPackageModal.vue'
import PackageDetailsModal from './components/PackageDetailsModal.vue'

import { ApprovalStatus, getPageConfig } from './pageConfig'
import { hasAuth } from '@/router/utils'
import { message } from '@/utils/message'

import { replaceChannelIdsWithNames } from '@/utils/formatChannelParams'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'PayChannelPricing'
})

const { searchColumns, tableColumns } = getPageConfig()

// 使用渠道列表 composable
const {
  mainChannelList,
  subChannelList,
  fetchMainChannelList,
  onMainChannelChange
} = useChannelList()
// 币种列表数据
const currencyList = ref<Array<{ id: string; name: string }>>([])
// 上线区域列表数据
const onlineRegionList = ref<Array<{ id: number; name: string }>>([])
// 导出确认 loading
const exportConfirmLoading = ref(false)

// 搜索表单初始值
const initialSearchForm: PostPayChannelSetPageRequest = {
  channelName: undefined,
  subChannelName: undefined,
  countryList: undefined,
  coin: undefined,
  orderNo: undefined,
  approvalStatus: undefined,
  area: undefined
}

// 搜索表单数据
const searchForm = ref<PostPayChannelSetPageRequest>({ ...initialSearchForm })

// 国家选择数据
const countrySelection = ref<string[][]>([])

// 模态框引用
const channelPackageModalRef = ref()
const packageDetailsModalRef = ref()

// 动态生成搜索列配置
const dynamicSearchColumns = computed(() => {
  const columns = searchColumns.map(col => ({ ...col }))

  // 动态设置大渠道选项
  const mainChannelColumn = columns.find(col => col.prop === 'mainChannelName')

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

  // 动态设置币种选项
  const currencyColumn = columns.find(col => col.prop === 'coin')

  if (currencyColumn) {
    currencyColumn.options = currencyList.value.map(item => ({
      label: item.name,
      value: item.id
    }))
  }

  return columns
})

// 处理搜索参数
const handleFormatParams = (
  params: PostPayChannelSetPageRequest,
  pagination?: PaginationProps
): any => {
  const formattedParams = {
    ...params,
    pageNo: pagination?.currentPage || 1,
    pageSize: pagination?.pageSize || 10,
    approvalStatus: params.approvalStatus
      ? Number(params.approvalStatus)
      : undefined
  }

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
    formattedParams.countryList = formattedParams.countryList.flat()
  }

  // 处理订单号参数，以空格或换行符分隔转换为数组格式
  if (
    formattedParams?.orderNo &&
    typeof formattedParams?.orderNo === 'string'
  ) {
    formattedParams.orderNo = (formattedParams.orderNo as string)
      .split(/[\r\n\s,]+/) // 匹配回车符、换行符、空格或逗号
      .filter(item => item.trim() !== '') // 过滤空字符串，返回数组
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
} = useTable<PostPayChannelSetPageRequest, any>({
  searchParams: searchForm,
  fetchApi: postPayChannelSetPage,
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

// 处理新增
const handleAdd = () => {
  channelPackageModalRef.value.open()
}

// 处理套餐详情预览
const handleViewDetails = (row: PayChannelPricingRecord) => {
  packageDetailsModalRef.value.open({
    orderNo: row.orderNo
  })
}

// 模态框成功回调
const handleModalSuccess = () => {
  onTableSearch()
}

// 编辑方法
const handleEdit = (row: PayChannelPricingRecord) => {
  channelPackageModalRef.value.open(row)
}

// 检查审批权限
const checkApprovalPermission = (status: number): boolean => {
  switch (status) {
    case ApprovalStatus.Pending:
      // 待提审：运营有权限
      return hasAuth('btn:submit:payChannelManagePricing')
    case ApprovalStatus.FinancialApproving:
      // 待财务审批：财务有权限
      return hasAuth('btn:financialApproval:payChannelManagePricing')
    case ApprovalStatus.ProductApproving:
      // 待产品审批：产品有权限
      return hasAuth('btn:productApproval:payChannelManagePricing')
    default:
      return false
  }
}

// 获取审批按钮文本
const getApprovalButtonText = (status: number): string => {
  switch (status) {
    case ApprovalStatus.Pending:
      return t('payChannelManage.pricing.approval.pending')
    case ApprovalStatus.FinancialApproving:
      return t('payChannelManage.pricing.approval.financial_approving')
    case ApprovalStatus.ProductApproving:
      return t('payChannelManage.pricing.approval.product_approving')
    default:
      return t('payChannelManage.pricing.approval.default')
  }
}

// 审批方法
const handleApproval = (row: PayChannelPricingRecord) => {
  let confirmMessage = ''
  let successMessage = ''

  // 根据审批状态显示不同的确认信息
  switch (Number(row.approvalStatus)) {
    case ApprovalStatus.Pending:
      confirmMessage = t('payChannelManage.pricing.approvalConfirm.pending')
      successMessage = t('payChannelManage.pricing.approvalSuccess.pending')
      break
    case ApprovalStatus.FinancialApproving:
      confirmMessage = t(
        'payChannelManage.pricing.approvalConfirm.financial_approving'
      )
      successMessage = t(
        'payChannelManage.pricing.approvalSuccess.financial_approving'
      )
      break
    case ApprovalStatus.ProductApproving:
      confirmMessage = t(
        'payChannelManage.pricing.approvalConfirm.product_approving'
      )
      successMessage = t(
        'payChannelManage.pricing.approvalSuccess.product_approving'
      )
      break
    default:
      confirmMessage = t('payChannelManage.pricing.approvalConfirm.default')
      successMessage = t('payChannelManage.pricing.approvalSuccess.default')
  }

  // 运营提交：普通确认弹窗（取消/确认）
  if (Number(row.approvalStatus) === ApprovalStatus.Pending) {
    ElMessageBox.confirm(
      confirmMessage,
      t('payChannelManage.pricing.approvalConfirm.title'),
      {
        confirmButtonText: t(
          'payChannelManage.pricing.approvalConfirm.confirm'
        ),
        cancelButtonText: t('payChannelManage.pricing.approvalConfirm.cancel'),
        type: 'warning'
      }
    )

      .then(async () => {
        const res = await postPayChannelSetDo({
          orderNo: row.orderNo,
          approvalComments: 1 // 提交
        })

        if (res.resultCode === 1) {
          message(successMessage, { type: 'success' })
          onTableSearch()
        } else {
          message(res.message, { type: 'error' })
        }
      })
      .catch(() => {
        message(t('payChannelManage.pricing.approvalSuccess.cancelled'), {
          type: 'info'
        })
      })
    return
  }

  // 财务/产品二次确认：驳回/通过（取消=关闭，驳回=cancel 按钮）
  ElMessageBox.confirm(
    confirmMessage,
    t('payChannelManage.pricing.approvalConfirm.title'),
    {
      confirmButtonText: '通过',
      cancelButtonText: '驳回',
      type: 'warning',
      distinguishCancelAndClose: true
    }
  )

    .then(async () => {
      // 通过
      const res = await postPayChannelSetDo({
        orderNo: row.orderNo,
        approvalComments: 1
      })

      if (res.resultCode === 1) {
        message(successMessage, { type: 'success' })
        onTableSearch()
      } else {
        message(res.message, { type: 'error' })
      }
    })
    .catch(async action => {
      if (action === 'cancel') {
        // 驳回
        const res = await postPayChannelSetDo({
          orderNo: row.orderNo,
          approvalComments: 2
        })

        if (res.resultCode === 1) {
          message(t('payChannelManage.pricing.approvalSuccess.cancelled'), {
            type: 'success'
          })
          onTableSearch()
        } else {
          message(res.message, { type: 'error' })
        }
      } else {
        // 关闭弹窗
        message(t('payChannelManage.pricing.approvalSuccess.cancelled'), {
          type: 'info'
        })
      }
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

// 获取币种列表
const fetchCurrencyList = async () => {
  const res = await postPayChannelSetGetPayChannelConfig()

  if (res.resultCode === 1 && res.result) {
    // 解析币种数据
    const currencyString =
      (res.result as any).coinType?.settingsPrize ||
      (res.result as any).coinType?.configValue ||
      ''

    currencyList.value = parseCurrencyData(currencyString)
  }
}
// 解析币种字符串数据
const parseCurrencyData = (currencyString: string) => {
  if (!currencyString) {
    return []
  }

  return currencyString
    .split(',')
    .map(item => {
      const [name, id] = item.trim().split('-')

      return { id: id || '', name: item || '' }
    })
    .filter(item => item.id && item.name)
}

// 导出方法
const handleExport = () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  downloadFile(params)
    .catch(err => {
      message(t('payChannelManage.pricing.message.exportError'), {
        type: 'error'
      })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

// 初始化
onMounted(() => {
  fetchMainChannelList('')
  fetchCurrencyList()
  onTableSearch()
})
</script>

<template>
  <div class="pay-channel-pricing">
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
        :title="t('payChannelManage.pricing.title')"
        :columns="tableColumns"
        @refresh="onTableSearch"
      >
        <template #buttons>
          <el-button
            :loading="exportConfirmLoading"
            type="primary"
            @click="handleExport"
          >
            <template #icon><IconifyIconOnline icon="ep:plus" /></template>
            {{ t('buttons.export') }}
          </el-button>

          <el-button
            v-if="hasAuth('btn:add:payChannelManagePricing')"
            type="primary"
            @click="handleAdd"
          >
            <template #icon><IconifyIconOnline icon="ep:plus" /></template>
            {{ t('payChannelManage.pricing.buttons.addChannelPackage') }}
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
            <template #packageDetails="{ row }">
              <el-button
                v-if="row?.setDetailList?.length > 0"
                link
                type="primary"
                @click="() => handleViewDetails(row)"
              >
                {{
                  t('payChannelManage.pricing.buttons.packageDetailsPreview')
                }}
              </el-button>
            </template>

            <template #operation="{ row }">
              <el-button
                v-if="hasAuth('btn:edit:payChannelManagePricing')"
                link
                type="primary"
                @click="() => handleEdit(row)"
              >
                {{ t('payChannelManage.actions.edit') }}
              </el-button>

              <el-button
                v-if="
                  row.approvalStatus !== 'active' &&
                  checkApprovalPermission(row.approvalStatus)
                "
                link
                type="primary"
                @click="() => handleApproval(row)"
              >
                {{ getApprovalButtonText(row.approvalStatus) }}
              </el-button>
            </template>

            <!-- 显示大渠道名称：优先后端名称，否则通过 payChannelId 映射 mainChannelList -->
            <template #payChannelName="{ row }">
              {{
                row?.payChannelName ||
                mainChannelList.find(c => c.id === row?.payChannelId)?.name ||
                row?.payChannelId
              }}
            </template>

            <!-- 显示子渠道名称：优先后端名称，否则根据父渠道在其 subPayChannelList 中用 subPayChannelId 映射 -->
            <template #subPayChannelName="{ row }">
              {{
                row?.subPayChannelName ||
                mainChannelList
                  .find(c => c.id === row?.payChannelId)
                  ?.subPayChannelList?.find(s => s.id === row?.subPayChannelId)
                  ?.name ||
                row?.subPayChannelId
              }}
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <!-- 渠道套餐 Modal -->
    <ChannelPackageModal
      ref="channelPackageModalRef"
      @success="handleModalSuccess"
    />

    <!-- 套餐详情预览 Modal -->
    <PackageDetailsModal ref="packageDetailsModalRef" />
  </div>
</template>

<style lang="scss" scoped>
.pay-channel-pricing {
  padding: 20px;
}
</style>
