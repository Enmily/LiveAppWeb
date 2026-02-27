import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

const getStatusOptions = () => [
  { label: t('gameActivityConfig.online'), value: 'normal' },
  { label: t('gameActivityConfig.offline'), value: 'removed' },
  { label: t('gameActivityConfig.end'), value: 'end' }
]

export const getActivityAreaOptions = () => [
  {
    label: t('gameActivityConfig.tr'),
    value: 'TR'
  },
  {
    label: t('gameActivityConfig.me'),
    value: 'AR'
  },
  {
    label: t('gameActivityConfig.ru'),
    value: 'RU'
  },
  {
    label: 'CN',
    value: 'CN'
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
    label: t('gameActivityConfig.activityPeriod'),
    prop: 'id',
    minWidth: 100
  },
  {
    label: t('gameActivityConfig.activityArea'),
    prop: 'region',
    minWidth: 100
  },
  {
    label: t('gameActivityConfig.activityStatus'),
    prop: 'status',
    width: 110,
    formatter: row => {
      const statusMap = optionArrayToMap(getStatusOptions())

      return statusMap[row.status]
    }
  },
  {
    label: t('common.createTime'),
    prop: 'createTime',
    minWidth: 110
  },
  {
    label: t('common.operate'),
    slot: 'operation',
    width: 120,
    fixed: 'right'
  }
]
