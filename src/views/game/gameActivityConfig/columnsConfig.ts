import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

const getStatusOptions = () => [
  { label: t('gameActivityConfig.online'), value: 'normal' },
  { label: t('gameActivityConfig.offline'), value: 'removed' },
  { label: t('gameActivityConfig.end'), value: 'end' }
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
    label: t('gameActivityConfig.activityTime'),
    prop: 'time',
    minWidth: 120,
    formatter: row => `${row.activityStartDate} - ${row.activityEndDate}`
  },
  {
    label: t('gameActivityConfig.activityArea'),
    prop: 'region',
    minWidth: 100
  },
  {
    label: t('gameActivityConfig.teamTotalNum'),
    prop: 'teamCnt',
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
    label: t('common.operate'),
    slot: 'operation',
    width: 120,
    fixed: 'right'
  }
]
