import { optionArrayToMap } from '@/utils/common'
import { t } from '@/plugins/i18n'

const getGoldTypeOptions = () => [
  {
    label: t('common.gold'),
    value: 1
  },
  {
    label: t('common.credits'),
    value: 2
  }
]

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('wallet.goldRecord.taskId'),
    prop: 'taskId'
  },
  {
    label: t('common.userId'),
    prop: 'userId'
  },
  {
    label: t('wallet.goldRecord.goldType'),
    prop: 'sign',
    valueType: 'select',
    fieldProps: {
      placeholder: t('common.all')
    },
    options: [
      {
        label: t('common.increase'),
        value: '+'
      },
      {
        label: t('common.decrease'),
        value: '-'
      }
    ]
  },
  {
    label: t('wallet.goldRecord.goldTypeLabel'),
    prop: 'type',
    valueType: 'select',
    options: getGoldTypeOptions()
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    label: t('wallet.goldRecord.taskId'),
    prop: 'taskId',
    minWidth: 180
  },
  {
    label: 'UID',
    prop: 'userId',
    minWidth: 120
  },
  {
    label: t('common.userNickname'),
    prop: 'nickname',
    minWidth: 120
  },
  {
    label: t('wallet.goldRecord.goldType'),
    prop: 'sign',
    minWidth: 90
  },
  {
    label: t('wallet.goldRecord.num'),
    prop: 'num',
    minWidth: 100
  },
  {
    label: t('wallet.goldRecord.type'),
    prop: 'type',
    formatter: row => {
      const typeMap = optionArrayToMap(getGoldTypeOptions())

      return typeMap[row.type] || '-'
    },
    minWidth: 60
  },
  {
    label: t('common.title'),
    prop: 'title',
    minWidth: 120
  },
  {
    label: t('wallet.goldRecord.operateTime'),
    prop: 'createTime',
    minWidth: 180
  },
  {
    label: t('common.status'),
    prop: 'status',
    formatter: row =>
      ({
        '0': t('wallet.goldRecord.notStarted'),
        '1': t('wallet.goldRecord.started'),
        '2': t('wallet.goldRecord.finished'),
        '3': t('wallet.goldRecord.interrupted'),
        '4': t('wallet.goldRecord.balanceNotEnough')
      })[row.status] || '',
    minWidth: 100
  },
  {
    label: t('common.operate'),
    width: 80,
    fixed: 'right',
    slot: 'operation'
  }
]
