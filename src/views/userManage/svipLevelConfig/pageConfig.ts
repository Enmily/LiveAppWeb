import { REGIONS, REGION_OTHER_OPTION, RegionEnum } from '@/constants/common'
import type { SvipLevel } from './types'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const ALL_REGION_CODE = 'GLOBAL'

export const SVIP_LEVELS: SvipLevel[] = [1, 2, 3, 4, 5, 6]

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
      label: t('svipLevelConfig.table.sortOrder'),
      prop: 'sortOrder',
      width: 80,
      fixed: 'left'
    },
    {
      label: t('svipLevelConfig.table.region'),
      prop: 'regionCode',
      width: 140,
      formatter: row => getRegionLabel(row.regionCode)
    },
    {
      label: t('svipLevelConfig.table.sourceRegion'),
      prop: 'sourceRegionCode',
      width: 140,
      formatter: row => getRegionLabel(row.sourceRegionCode ?? row.regionCode)
    },
    {
      label: t('svipLevelConfig.table.level'),
      prop: 'level',
      width: 120,
      formatter: row => getLevelLabel(row.level as SvipLevel) ?? row.level
    },
    {
      label: t('svipLevelConfig.table.thresholdAmount'),
      prop: 'thresholdAmount',
      minWidth: 140,
      formatter: row =>
        row.thresholdAmount !== null
          ? Number(row.thresholdAmount).toLocaleString()
          : '-'
    },
    {
      label: t('svipLevelConfig.table.effectiveMonth'),
      prop: 'effectiveMonth',
      width: 120,
      formatter: row => row.effectiveMonth ?? '-'
    },
    {
      label: t('svipLevelConfig.table.viewMonth'),
      prop: 'viewMonth',
      width: 120,
      formatter: row => row.viewMonth ?? '-'
    },
    {
      label: t('svipLevelConfig.table.isFallback'),
      prop: 'isFallback',
      width: 100,
      formatter: row =>
        row.isFallback === null || row.isFallback === undefined
          ? '-'
          : row.isFallback
            ? t('common.yes')
            : t('common.no')
    },
    {
      label: t('svipLevelConfig.table.effectiveTime'),
      prop: 'effectiveTimeDetail',
      minWidth: 180,
      formatter: row => row.effectiveTimeDetail ?? '-'
    },
    {
      label: t('svipLevelConfig.table.operateTime'),
      prop: 'operateTime',
      minWidth: 180,
      formatter: row => row.operateTime ?? '-'
    },
    {
      label: t('svipLevelConfig.table.operatorName'),
      prop: 'operatorName',
      width: 140,
      formatter: row => row.operatorName ?? '-'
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
