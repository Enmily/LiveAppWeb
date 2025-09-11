import { LevelTypeEnum } from './types'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const levelTypeOptions = () => [
  { label: t('user.levelConfig.wealthLevel'), value: LevelTypeEnum.WEALTH },
  { label: t('user.levelConfig.charmLevel'), value: LevelTypeEnum.CHARM },
  { label: t('user.levelConfig.familyLevel'), value: LevelTypeEnum.FAMILY }
]

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('user.levelConfig.levelType'),
    prop: 'levelType',
    valueType: 'select',
    options: levelTypeOptions
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'index',
    label: '#',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('user.levelConfig.levelType'),
    prop: 'levelType',
    formatter: row => {
      const map = optionArrayToMap(levelTypeOptions())

      return map[row.levelType]
    }
  },
  {
    label: t('user.levelConfig.level'),
    prop: 'levelNum'
  },
  {
    label: t('user.levelConfig.upgradeExperience'),
    prop: 'upgradeExperience'
  },
  {
    label: t('user.levelConfig.rate'),
    prop: 'rate'
  },
  {
    label: t('common.operate'),
    width: 120,
    slot: 'operation'
  }
]
