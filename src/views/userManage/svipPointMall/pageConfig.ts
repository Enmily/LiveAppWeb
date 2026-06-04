import {
  type I18nMap,
  MallItemMinLevelEnum,
  MallProductTypeEnum,
  MallRewardTemplateEnum,
  MallStockConfigTypeEnum,
  MallUserLimitTypeEnum,
  MallValidityTypeEnum
} from './types'
import { getRegionBoardOptions } from './regionSort.pageConfig'
import { t } from '@/plugins/i18n'

export const getProductTypeOptions = () => [
  {
    label: t('svipPointMall.productType.dressUp'),
    value: MallProductTypeEnum.DRESS_UP
  },
  {
    label: t('svipPointMall.productType.other'),
    value: MallProductTypeEnum.OTHER
  }
]

/**
 * 按商品类型筛选可选的「权益模板」。
 * 装扮（DRESS_UP）：仅 DRESS_DELIVERY；
 * 其他（OTHER）：HIDE_HOME_PAGE_POINTS / MANUAL_DELIVERY 二选一，由运营显式选择，避免后端推断错配。
 */
export const getRewardTemplateOptions = (type?: MallProductTypeEnum) => {
  if (type === MallProductTypeEnum.DRESS_UP) {
    return [
      {
        label: t('svipPointMall.rewardTemplate.DRESS_DELIVERY'),
        value: MallRewardTemplateEnum.DRESS_DELIVERY
      }
    ]
  }
  if (type === MallProductTypeEnum.OTHER) {
    return [
      {
        label: t('svipPointMall.rewardTemplate.HIDE_HOME_PAGE_POINTS'),
        value: MallRewardTemplateEnum.HIDE_HOME_PAGE_POINTS
      },
      {
        label: t('svipPointMall.rewardTemplate.MANUAL_DELIVERY'),
        value: MallRewardTemplateEnum.MANUAL_DELIVERY
      }
    ]
  }
  return []
}

/**
 * 给定 type 返回该类型下的默认权益模板：
 *  - DRESS_UP → DRESS_DELIVERY（唯一选项）
 *  - OTHER    → 不预选，强制运营手动选择，避免误把人工模板配成自动履约
 */
export const getDefaultRewardTemplate = (
  type?: MallProductTypeEnum
): MallRewardTemplateEnum | undefined => {
  if (type === MallProductTypeEnum.DRESS_UP) {
    return MallRewardTemplateEnum.DRESS_DELIVERY
  }
  return void 0
}

export const getValidityTypeOptions = () => [
  {
    label: t('svipPointMall.validityType.permanent'),
    value: MallValidityTypeEnum.PERMANENT
  },
  {
    label: t('svipPointMall.validityType.limited'),
    value: MallValidityTypeEnum.LIMITED
  }
]

export const getStockConfigTypeOptions = () => [
  {
    label: t('svipPointMall.stockConfigType.unlimited'),
    value: MallStockConfigTypeEnum.UNLIMITED
  },
  {
    label: t('svipPointMall.stockConfigType.monthly'),
    value: MallStockConfigTypeEnum.MONTHLY
  }
]

export const getUserLimitTypeOptions = () => [
  {
    label: t('svipPointMall.userLimitType.unlimited'),
    value: MallUserLimitTypeEnum.UNLIMITED
  },
  {
    label: t('svipPointMall.userLimitType.monthly'),
    value: MallUserLimitTypeEnum.MONTHLY
  }
]

export function pickLocaleText(
  map: I18nMap | null | undefined,
  locale: string
): string {
  if (!map || typeof map !== 'object') {
    return ''
  }

  const prefer = locale.startsWith('zh')
    ? ['zh-CN', 'zh', 'cn', 'zh_CN']
    : ['en', 'en-US', 'en_US']

  for (const key of prefer) {
    if (map[key]) {
      return map[key]
    }
  }

  return Object.values(map).find(Boolean) ?? ''
}

const MALL_ITEM_MIN_LEVEL_TIER_VALUES = [
  MallItemMinLevelEnum.SVIP,
  MallItemMinLevelEnum.SVIP1,
  MallItemMinLevelEnum.SVIP2,
  MallItemMinLevelEnum.SVIP3,
  MallItemMinLevelEnum.SVIP4,
  MallItemMinLevelEnum.SVIP5
] as const

export const getMinLevelOptions = () => [
  {
    label: t('svipPointMall.editModal.level.unlimited'),
    value: MallItemMinLevelEnum.UNLIMITED
  },
  ...MALL_ITEM_MIN_LEVEL_TIER_VALUES.map((value, i) => ({
    label: `SVIP${i === 0 ? '' : i}${t('svipPointMall.editModal.level.andAbove')}`,
    value
  }))
]

/** 列表 / 回显：将 `minLevel` 转为与编辑下拉一致的文案 */
export const formatMallItemMinLevel = (
  minLevel: number | null | undefined
): string => {
  if (minLevel === null || minLevel === undefined) {
    return '-'
  }
  const map = Object.fromEntries(
    getMinLevelOptions().map(o => [o.value, o.label])
  ) as Record<number, string>

  return map[minLevel] ?? '-'
}

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('svipPointMall.search.productId'),
      prop: 'id',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointMall.search.productIdPlaceholder'),
        clearable: true
      }
    },
    {
      label: t('svipPointMall.search.name'),
      prop: 'name',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointMall.search.namePlaceholder'),
        clearable: true
      }
    },
    {
      label: t('svipPointMall.search.type'),
      prop: 'type',
      valueType: 'select',
      options: getProductTypeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('common.region'),
      prop: 'regionCodes',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointMall.regionSorting.regionPlaceholder'),
        clearable: true
      }
    }
  ]

  const mallItemTableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 60,
      fixed: 'left'
    },
    {
      label: t('svipPointMall.table.productType'),
      prop: 'type',
      width: 100,
      formatter: row => {
        const map = Object.fromEntries(
          getProductTypeOptions().map(o => [o.value, o.label])
        )

        return map[row.type] ?? '-'
      }
    },
    { label: t('svipPointMall.table.productId'), prop: 'id', width: 100 },
    {
      label: t('svipPointMall.table.itemId'),
      prop: 'refAssetId',
      width: 100,
      formatter: row => row.refAssetId ?? '-'
    },
    {
      label: t('svipPointMall.table.name'),
      prop: 'nameI18n',
      slot: 'name',
      minWidth: 140,
      showOverflowTooltip: true
    },
    { label: t('svipPointMall.table.price'), prop: 'price', width: 100 },
    {
      label: t('svipPointMall.table.configuredRegionCount'),
      prop: 'configuredRegionCount',
      width: 120,
      formatter: row => row.configuredRegionCount ?? '-'
    },
    {
      label: t('svipPointMall.table.onShelfRegionCount'),
      prop: 'onShelfRegionCount',
      width: 120,
      formatter: row => row.onShelfRegionCount ?? '-'
    },
    {
      label: t('svipPointMall.table.regionCodes'),
      prop: 'regionCodes',
      slot: 'regions',
      minWidth: 160,
      showOverflowTooltip: true
    },
    {
      label: t('svipPointMall.table.cover'),
      prop: 'coverUrlI18n',
      slot: 'cover',
      width: 96
    },
    {
      label: t('svipPointMall.table.detail'),
      prop: 'descI18n',
      slot: 'detail',
      minWidth: 160,
      showOverflowTooltip: true
    },
    {
      label: t('svipPointMall.table.exchangeGuide'),
      prop: 'exchangeGuideI18n',
      slot: 'exchangeGuide',
      minWidth: 160,
      showOverflowTooltip: true
    },
    {
      label: t('svipPointMall.table.stock'),
      prop: 'currentStock',
      width: 100,
      formatter: row =>
        row.stockConfigType === MallStockConfigTypeEnum.UNLIMITED
          ? t('svipPointMall.stock.unlimited')
          : (row.currentStock ?? '-')
    },
    {
      label: t('svipPointMall.table.shelfLimit'),
      prop: 'stockLimitPerMonth',
      width: 110,
      formatter: row =>
        row.stockConfigType === MallStockConfigTypeEnum.UNLIMITED
          ? t('svipPointMall.stock.unlimited')
          : (row.stockLimitPerMonth ?? '-')
    },
    {
      label: t('svipPointMall.table.validity'),
      prop: 'validityType',
      minWidth: 120,
      formatter: row => {
        if (row.validityType === MallValidityTypeEnum.PERMANENT) {
          return t('svipPointMall.validity.permanent')
        }
        if (row.validityType === MallValidityTypeEnum.LIMITED) {
          return t('svipPointMall.validity.limitedDays', {
            days: row.validityDays ?? ''
          })
        }
        return '-'
      }
    },
    {
      label: t('svipPointMall.table.userMonthlyLimit'),
      prop: 'userLimitPerMonth',
      width: 120,
      formatter: row =>
        row.userLimitType === MallUserLimitTypeEnum.UNLIMITED
          ? t('svipPointMall.userLimit.unlimited')
          : (row.userLimitPerMonth ?? '-')
    },
    {
      label: t('svipPointMall.table.levelLimit'),
      prop: 'minLevel',
      minWidth: 140,
      formatter: row => formatMallItemMinLevel(row.minLevel)
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      minWidth: 180,
      fixed: 'right'
    }
  ]

  return {
    searchColumns,
    mallItemTableColumns,
    regionOptions: getRegionBoardOptions()
  }
}
