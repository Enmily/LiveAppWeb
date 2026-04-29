import {
  BizTypeEnum,
  ExchangeStatusEnum,
  ExchangeTypeEnum,
  IncomeTypeEnum
} from './types'
import { t } from '@/plugins/i18n'

const getBizTypeOptions = () => [
  {
    label: t('svipPointLog.bizType.exchange'),
    value: BizTypeEnum.EXCHANGE
  },
  {
    label: t('svipPointLog.bizType.levelPromotion'),
    value: BizTypeEnum.LEVEL_PROMOTION
  },
  {
    label: t('svipPointLog.bizType.levelPromotionDeduct'),
    value: BizTypeEnum.LEVEL_PROMOTION_DEDUCT
  },
  {
    label: t('svipPointLog.bizType.renewal'),
    value: BizTypeEnum.RENEWAL
  },
  {
    label: t('svipPointLog.bizType.lostVip'),
    value: BizTypeEnum.LOST_VIP
  }
]

const getIncomeTypeOptions = () => [
  { label: t('svipPointLog.incomeType.in'), value: IncomeTypeEnum.IN },
  { label: t('svipPointLog.incomeType.out'), value: IncomeTypeEnum.OUT }
]

const getExchangeTypeOptions = () => [
  {
    label: t('svipPointLog.exchangeType.dressUp'),
    value: ExchangeTypeEnum.DRESS_UP
  },
  {
    label: t('svipPointLog.exchangeType.other'),
    value: ExchangeTypeEnum.OTHER
  }
]

const getExchangeStatusOptions = () => [
  {
    label: t('svipPointLog.exchangeStatus.none'),
    value: ExchangeStatusEnum.NONE
  },
  {
    label: t('svipPointLog.exchangeStatus.pending'),
    value: ExchangeStatusEnum.PENDING
  },
  {
    label: t('svipPointLog.exchangeStatus.completed'),
    value: ExchangeStatusEnum.COMPLETED
  }
]

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('svipPointLog.search.idNum'),
      prop: 'idNum',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.idNum'),
        clearable: true
      }
    },
    {
      label: t('common.country'),
      prop: 'country',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.country'),
        clearable: true
      }
    },
    {
      label: t('svipPointLog.search.bizType'),
      prop: 'bizType',
      valueType: 'select',
      options: getBizTypeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('svipPointLog.search.incomeType'),
      prop: 'incomeType',
      valueType: 'select',
      options: getIncomeTypeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('svipPointLog.search.exchangeNo'),
      prop: 'exchangeNo',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.exchangeNo'),
        clearable: true
      }
    },
    {
      label: t('svipPointLog.search.exchangeProduct'),
      prop: 'exchangeProduct',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.exchangeProduct'),
        clearable: true
      }
    },
    {
      label: t('svipPointLog.search.exchangeType'),
      prop: 'exchangeType',
      valueType: 'select',
      options: getExchangeTypeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('svipPointLog.search.timeRange'),
      prop: 'time',
      valueType: 'date-picker',
      colProps: { md: 24, lg: 16 },
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss'
      }
    },
    {
      label: t('svipPointLog.search.exchangeStatus'),
      prop: 'exchangeStatuses',
      valueType: 'select',
      options: getExchangeStatusOptions(),
      fieldProps: { clearable: true, multiple: true }
    }
  ]

  const pointLogTableColumns: TableColumnList = [
    {
      type: 'index',
      label: t('svipPointLog.table.index'),
      width: 60,
      fixed: 'left'
    },
    { label: t('svipPointLog.table.idNum'), prop: 'idNum', width: 100 },
    { label: t('common.country'), prop: 'country', width: 80 },
    {
      label: t('svipPointLog.table.nickname'),
      prop: 'nickname',
      width: 120,
      showOverflowTooltip: true
    },
    { label: t('svipPointLog.table.mobile'), prop: 'mobile', width: 120 },
    {
      label: t('svipPointLog.table.bizType'),
      prop: 'bizTypeDesc',
      width: 140
    },
    {
      label: t('svipPointLog.table.incomeType'),
      prop: 'incomeTypeDesc',
      width: 80
    },
    {
      label: t('svipPointLog.table.exchangeNo'),
      prop: 'exchangeNo',
      width: 140,
      showOverflowTooltip: true
    },
    {
      label: t('svipPointLog.table.exchangeType'),
      prop: 'exchangeTypeDesc',
      width: 100
    },
    {
      label: t('svipPointLog.table.exchangeProduct'),
      prop: 'exchangeProduct',
      width: 140,
      showOverflowTooltip: true
    },
    { label: t('svipPointLog.table.unitPrice'), prop: 'unitPrice', width: 80 },
    { label: t('svipPointLog.table.quantity'), prop: 'quantity', width: 80 },
    { label: t('svipPointLog.table.amount'), prop: 'amount', width: 100 },
    { label: t('svipPointLog.table.balance'), prop: 'balance', width: 120 },
    { label: t('svipPointLog.table.time'), prop: 'createdAt', width: 180 },
    {
      label: t('svipPointLog.table.exchangeStatus'),
      prop: 'exchangeStatus',
      slot: 'exchangeStatus',
      width: 110,
      fixed: 'right'
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      width: 200,
      fixed: 'right'
    }
  ]

  return { searchColumns, pointLogTableColumns }
}
