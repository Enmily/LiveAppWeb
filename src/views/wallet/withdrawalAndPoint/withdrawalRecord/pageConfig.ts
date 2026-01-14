import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getOrderStatusList = () => [
  { value: 0, label: t('wallet.withdrawalRecord.pending') },
  { value: 1, label: t('wallet.withdrawalRecord.withdrawSuccess') },
  { value: 2, label: t('wallet.withdrawalRecord.agentRejected') },
  { value: 3, label: t('wallet.withdrawalRecord.userWithdrawn') },
  { value: 4, label: t('wallet.withdrawalRecord.officialWithdraw') },
  { value: 5, label: t('wallet.withdrawalRecord.systemCancelled') }
]

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('common.userId'),
    prop: 'idNum'
  },
  {
    label: t('wallet.withdrawalRecord.orderId'),
    prop: 'orderId'
  },
  {
    label: t('wallet.withdrawalRecord.unionName'),
    prop: 'unionName'
  },
  {
    label: t('wallet.withdrawalRecord.bossId'),
    prop: 'unionBossIdNum'
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    label: t('wallet.withdrawalRecord.orderId'),
    prop: 'orderId'
  },
  {
    label: t('common.userId'),
    prop: 'userIdNum'
  },
  {
    label: t('wallet.withdrawalRecord.nickname'),
    prop: 'userNickname'
  },
  {
    label: t('wallet.withdrawalRecord.applyTime'),
    prop: 'applyTime'
  },
  {
    label: t('wallet.withdrawalRecord.unionId'),
    prop: 'unionId'
  },
  {
    label: t('wallet.withdrawalRecord.unionName'),
    prop: 'unionName'
  },
  {
    label: t('wallet.withdrawalRecord.bossId'),
    prop: 'unionBossIdNum'
  },
  {
    label: t('wallet.withdrawalRecord.bossNickname'),
    prop: 'unionBossNickname'
  },
  {
    label: t('wallet.withdrawalRecord.applyIntegral'),
    prop: 'applyPoints'
  },
  {
    label: t('wallet.withdrawalRecord.orderStatus'),
    prop: 'status',
    formatter: (row, column, cellValue) =>
      optionArrayToMap(getOrderStatusList())[cellValue] || '-'
  },
  {
    label: t('wallet.withdrawalRecord.agentOperateTime'),
    prop: 'agentOperateTime'
  },
  {
    label: t('common.operate'),
    fixed: 'right',
    width: 140,
    slot: 'operation'
  }
]
