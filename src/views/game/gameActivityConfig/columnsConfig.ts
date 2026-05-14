import { GameCategoryCode } from './types'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

import { REGIONS, REGION_CN_OPTION } from '@/constants/common'

const getStatusOptions = () => [
  { label: t('gameActivityConfig.online'), value: 'normal' },
  { label: t('gameActivityConfig.offline'), value: 'removed' },
  { label: t('gameActivityConfig.end'), value: 'end' }
]

export const getActivityAreaOptions = () => [...REGIONS, REGION_CN_OPTION]

export const getGameCategoryOptions = () => {
  // Record 强制 exhaustive：新增/删除 GameCategoryCode 时编译期立即报错
  const labelMap: Record<GameCategoryCode, string> = {
    [GameCategoryCode.Fishing]: t('gameActivityConfig.categoryFishing'),
    [GameCategoryCode.NormalBetting]: t(
      'gameActivityConfig.categoryNormalBetting'
    ),
    [GameCategoryCode.Slot]: t('gameActivityConfig.categorySlot'),
    [GameCategoryCode.Top]: t('gameActivityConfig.categoryTop')
  }

  return (Object.keys(labelMap) as GameCategoryCode[]).map(value => ({
    label: labelMap[value],
    value
  }))
}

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
