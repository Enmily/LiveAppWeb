import { PAY_TYPE_OPTION } from '@/constants/wallet'
import { optionArrayToMap } from '@/utils/common'
import { t } from '@/plugins/i18n'

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('common.rechargeNum'),
    prop: 'gold'
  },
  {
    label: t('common.giveNum'),
    prop: 'sendGold'
  },
  {
    label: t('common.channel'),
    prop: 'payType',
    valueType: 'select',
    options: PAY_TYPE_OPTION
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'index',
    label: '#',
    width: 60
  },
  {
    label: t('common.rechargeNum'),
    prop: 'gold',
    minWidth: 150,
    formatter: row => `${row.gold} ${t('common.count')}` || '-'
  },
  {
    label: t('common.giveNum'),
    prop: 'sendGold',
    minWidth: 100,
    formatter: row => `${row.sendGold} ${t('common.count')}` || '-'
  },
  {
    label: t('common.price'),
    prop: 'price',
    minWidth: 90,
    formatter: row => `${row.price} ${t('common.usd')}` || '-'
  },
  {
    label: t('wallet.goldManage.isFirstCharge'),
    prop: 'firstFlag',
    minWidth: 90,
    formatter: row => (row.firstFlag === 1 ? t('common.yes') : t('common.no'))
  },
  {
    label: t('wallet.goldManage.firstChargeGiveNum'),
    prop: 'firstSendGold',
    formatter: row => `${row.firstSendGold}  ${t('common.count')}` || '-',
    minWidth: 120
  },
  {
    label: t('common.channel'),
    prop: 'payType',
    minWidth: 60,
    formatter: row => {
      const payTypeMap = optionArrayToMap(PAY_TYPE_OPTION)

      return payTypeMap[row.payType] || '-'
    }
  },
  {
    label: t('wallet.goldManage.inAppPurchaseID'),
    prop: 'productId',
    minWidth: 180
  },
  {
    label: t('common.operate'),
    width: 100,
    fixed: 'right',
    slot: 'operation'
  }
]
