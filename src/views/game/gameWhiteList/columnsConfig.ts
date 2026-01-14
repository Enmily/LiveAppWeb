import { t } from '@/plugins/i18n'

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('common.userId'),
    prop: 'id'
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    label: '#',
    type: 'index',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('common.userId'),
    prop: 'idNum',
    minWidth: 100
  },
  {
    label: t('gameWhiteList.creator'),
    prop: 'createUser',
    minWidth: 100
  },
  {
    label: t('common.createTime'),
    prop: 'createTime',
    minWidth: 110
  },
  {
    label: t('common.remark'),
    prop: 'remark',
    minWidth: 100
  },
  {
    label: t('common.operate'),
    slot: 'operation',
    width: 120,
    fixed: 'right'
  }
]
