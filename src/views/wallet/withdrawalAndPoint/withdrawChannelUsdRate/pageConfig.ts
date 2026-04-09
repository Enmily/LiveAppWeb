import { t } from '@/plugins/i18n'
import { WITHDRAW_CHANNEL_PAY_TYPE_LABEL } from './constants'

export const getPayTypeLabel = (code: number): string =>
  WITHDRAW_CHANNEL_PAY_TYPE_LABEL[code as keyof typeof WITHDRAW_CHANNEL_PAY_TYPE_LABEL] ??
  String(code)

export type PayTypeSearchOption = { label: string; value: number | '' }

export const getSearchColumns = (
  payTypeOptions: PayTypeSearchOption[]
): SearchColumns => [
  {
    label: t('wallet.withdrawChannelUsdRate.payType'),
    prop: 'payType',
    valueType: 'select',
    options: payTypeOptions
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    label: t('wallet.withdrawChannelUsdRate.payType'),
    prop: 'payType',
    minWidth: 120,
    cellRenderer: ({ row }) => getPayTypeLabel(row.payType)
  },
  {
    label: t('wallet.withdrawChannelUsdRate.targetCurrency'),
    prop: 'targetCurrency',
    minWidth: 120
  },
  {
    label: t('wallet.withdrawChannelUsdRate.rate'),
    prop: 'rate',
    minWidth: 160,
    cellRenderer: ({ row }) => String(row.rate ?? '')
  },
  {
    label: t('common.operate'),
    prop: 'operation',
    fixed: 'right',
    width: 180,
    slot: 'operation'
  }
]
