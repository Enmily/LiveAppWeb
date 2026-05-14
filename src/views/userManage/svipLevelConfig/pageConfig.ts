import { REGIONS, REGION_OTHER_OPTION, RegionEnum } from '@/constants/common'
import { SVIP_LEVELS, type SvipLevel } from './types'

import { formatThresholdAmount } from './utils'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const ALL_REGION_CODE = 'GLOBAL'

export const getLevelLabel = (level: SvipLevel) =>
  t(`svipLevelConfig.levelLabels.${level}`)

export const getRegionOptions = () => [
  ...REGIONS,
  REGION_OTHER_OPTION,
  {
    label: t('svipLevelConfig.regionOptions.all'),
    value: ALL_REGION_CODE
  }
]

export const getRegionLabel = (code: string) => {
  if (!code) {
    return '-'
  }
  const map = optionArrayToMap(getRegionOptions())

  return map[code] ?? code
}

export const getLevelOptions = () =>
  SVIP_LEVELS.map(level => ({
    label: getLevelLabel(level),
    value: level
  }))

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('svipLevelConfig.search.region'),
      prop: 'regionCode',
      valueType: 'select',
      options: getRegionOptions(),
      fieldProps: {
        placeholder: t('svipLevelConfig.search.regionPlaceholder'),
        clearable: true
      }
    },
    {
      label: t('svipLevelConfig.search.level'),
      prop: 'level',
      valueType: 'select',
      options: getLevelOptions(),
      fieldProps: {
        placeholder: t('svipLevelConfig.search.levelPlaceholder'),
        clearable: true
      }
    },
    {
      label: t('svipLevelConfig.search.operatorName'),
      prop: 'operatorName',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipLevelConfig.search.operatorNamePlaceholder'),
        clearable: true
      }
    }
  ]

  const svipLevelConfigTableColumns: TableColumnList = [
    {
      label: t('svipLevelConfig.table.region'),
      prop: 'regionCode',
      minWidth: 140,
      formatter: row => getRegionLabel(row.regionCode)
    },
    {
      label: t('svipLevelConfig.table.level'),
      prop: 'level',
      minWidth: 120,
      formatter: row => getLevelLabel(row.level as SvipLevel) ?? row.level
    },
    {
      label: t('svipLevelConfig.table.currentThresholdAmount'),
      prop: 'currentThresholdAmount',
      minWidth: 140,
      formatter: row => formatThresholdAmount(row.currentThresholdAmount)
    },
    {
      label: t('svipLevelConfig.table.nextThresholdAmount'),
      prop: 'nextThresholdAmount',
      minWidth: 140,
      formatter: row => formatThresholdAmount(row.nextThresholdAmount)
    },
    {
      label: t('svipLevelConfig.table.nextEffectiveTime'),
      prop: 'nextEffectiveTimeDetail',
      minWidth: 180,
      formatter: row => row.nextEffectiveTimeDetail || '-'
    },
    {
      label: t('svipLevelConfig.table.operateTime'),
      prop: 'displayOperateTime',
      minWidth: 180,
      formatter: row => row.displayOperateTime || '-'
    },
    {
      label: t('svipLevelConfig.table.operatorName'),
      prop: 'displayOperatorName',
      minWidth: 140,
      formatter: row => row.displayOperatorName || '-'
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      width: 100,
      fixed: 'right'
    }
  ]

  return { searchColumns, svipLevelConfigTableColumns }
}

export { RegionEnum }
