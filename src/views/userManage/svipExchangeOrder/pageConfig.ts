import {
  ExchangeFulfillmentStatusEnum,
  ExchangeOrderIssueTypeEnum,
  type ExchangeOrderRecord,
  ExchangeOrderStatusEnum
} from './types'
import { t } from '@/plugins/i18n'

export const getOrderStatusOptions = () => [
  {
    label: t('svipExchangeOrder.status.init'),
    value: ExchangeOrderStatusEnum.INIT
  },
  {
    label: t('svipExchangeOrder.status.success'),
    value: ExchangeOrderStatusEnum.SUCCESS
  },
  {
    label: t('svipExchangeOrder.status.fail'),
    value: ExchangeOrderStatusEnum.FAIL
  },
  {
    label: t('svipExchangeOrder.status.waitManual'),
    value: ExchangeOrderStatusEnum.WAIT_MANUAL
  }
]

export const getIssueTypeOptions = () => [
  {
    label: t('svipExchangeOrder.issueType.auto'),
    value: ExchangeOrderIssueTypeEnum.AUTO
  },
  {
    label: t('svipExchangeOrder.issueType.manual'),
    value: ExchangeOrderIssueTypeEnum.MANUAL
  }
]

export const getFulfillmentStatusLabel = (
  status?: ExchangeFulfillmentStatusEnum
) => {
  switch (status) {
    case ExchangeFulfillmentStatusEnum.SUCCESS:
      return t('svipExchangeOrder.fulfillment.success')
    case ExchangeFulfillmentStatusEnum.FAILED:
      return t('svipExchangeOrder.fulfillment.failed')
    case ExchangeFulfillmentStatusEnum.COMPENSATED:
      return t('svipExchangeOrder.fulfillment.compensated')
    case ExchangeFulfillmentStatusEnum.NOT_STARTED:
      return t('svipExchangeOrder.fulfillment.notStarted')
    default:
      return '-'
  }
}

export const getOrderStatusLabel = (status?: ExchangeOrderStatusEnum) => {
  const opt = getOrderStatusOptions().find(o => o.value === status)
  return opt?.label ?? '-'
}

export const getIssueTypeLabel = (issueType?: ExchangeOrderIssueTypeEnum) => {
  const opt = getIssueTypeOptions().find(o => o.value === issueType)
  return opt?.label ?? '-'
}

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('svipExchangeOrder.search.orderNo'),
      prop: 'orderNo',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipExchangeOrder.search.placeholders.orderNo'),
        clearable: true
      }
    },
    {
      label: t('svipExchangeOrder.search.userId'),
      prop: 'userId',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipExchangeOrder.search.placeholders.userId'),
        clearable: true
      }
    },
    {
      label: t('svipExchangeOrder.search.itemId'),
      prop: 'itemId',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipExchangeOrder.search.placeholders.itemId'),
        clearable: true
      }
    },
    {
      label: t('svipExchangeOrder.search.issueType'),
      prop: 'issueType',
      valueType: 'select',
      options: getIssueTypeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('svipExchangeOrder.search.status'),
      prop: 'status',
      valueType: 'select',
      options: getOrderStatusOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('svipExchangeOrder.search.time'),
      prop: 'time',
      valueType: 'date-picker',
      colProps: { md: 24, lg: 16 },
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
        startPlaceholder: t('svipExchangeOrder.search.startTime'),
        endPlaceholder: t('svipExchangeOrder.search.endTime')
      }
    }
  ]

  const exchangeOrderTableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 60,
      fixed: 'left'
    },
    {
      label: t('svipExchangeOrder.table.orderNo'),
      prop: 'orderNo',
      minWidth: 180,
      showOverflowTooltip: true
    },
    {
      label: t('svipExchangeOrder.table.displayCode'),
      prop: 'displayCode',
      width: 120
    },
    {
      label: t('svipExchangeOrder.table.userId'),
      prop: 'userId',
      width: 120
    },
    {
      label: t('svipExchangeOrder.table.itemTitle'),
      prop: 'itemTitle',
      minWidth: 160,
      showOverflowTooltip: true
    },
    {
      label: t('svipExchangeOrder.table.quantity'),
      prop: 'quantity',
      width: 80
    },
    {
      label: t('svipExchangeOrder.table.unitPrice'),
      prop: 'unitPrice',
      width: 100
    },
    {
      label: t('svipExchangeOrder.table.cost'),
      prop: 'cost',
      width: 100
    },
    {
      label: t('svipExchangeOrder.table.issueType'),
      prop: 'issueType',
      width: 100,
      formatter: (row: ExchangeOrderRecord) => getIssueTypeLabel(row.issueType)
    },
    {
      label: t('svipExchangeOrder.table.rewardTemplateCode'),
      prop: 'rewardTemplateCode',
      minWidth: 180,
      showOverflowTooltip: true
    },
    {
      label: t('svipExchangeOrder.table.status'),
      prop: 'status',
      width: 110,
      formatter: (row: ExchangeOrderRecord) => getOrderStatusLabel(row.status)
    },
    {
      label: t('svipExchangeOrder.table.fulfillmentStatus'),
      prop: 'fulfillmentStatus',
      width: 120,
      formatter: (row: ExchangeOrderRecord) =>
        getFulfillmentStatusLabel(row.fulfillmentStatus)
    },
    {
      label: t('svipExchangeOrder.table.fulfillmentMessage'),
      prop: 'fulfillmentMessage',
      minWidth: 200,
      showOverflowTooltip: true
    },
    {
      label: t('svipExchangeOrder.table.createTime'),
      prop: 'createTime',
      width: 170
    },
    {
      label: t('svipExchangeOrder.table.finishedAt'),
      prop: 'finishedAt',
      width: 170
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      fixed: 'right',
      width: 220
    }
  ]

  return { searchColumns, exchangeOrderTableColumns }
}
