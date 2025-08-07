import { PayTypeEnum } from './types'
import { t } from '@/plugins/i18n'

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('common.rechargeNum'),
    prop: 'gold'
  },
  {
    label: t('common.giveNum'),
    prop: 'sendGold'
  }
]

const getPayTypeMap = () => ({
  [PayTypeEnum.GoldMerchant]: t('common.coinSeller')
})

export const getTableColumns = (): TableColumnList => [
  {
    label: '#',
    type: 'index',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('common.rechargeNum'),
    prop: 'gold',
    minWidth: 150,
    cellRenderer: data => `${data.row.gold} ${t('common.count')}`
  },
  {
    label: t('common.price'),
    prop: 'price',
    minWidth: 150,
    cellRenderer: data => `$${data.row.price}`
  },
  {
    label: t('common.channel'),
    prop: 'payType',
    width: 100,
    cellRenderer: data => `${getPayTypeMap()[data.row.payType]}`
  },
  {
    label: t('common.operate'),
    slot: 'operation',
    minWidth: 120,
    fixed: 'right'
  }
]
