import {
  REGIONS,
  REGION_CN_OPTION,
  REGION_OTHER_OPTION
} from '@/constants/common'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getRegionBoardOptions = () => [
  ...REGIONS,
  REGION_CN_OPTION,
  REGION_OTHER_OPTION
]

export const getRegionBoardLabel = (regionCode?: string) => {
  if (!regionCode) {
    return '-'
  }
  const regionMap = optionArrayToMap(getRegionBoardOptions())

  return regionMap[regionCode] ?? regionCode
}

export const getRegionSortColumns = (): TableColumnList => [
  {
    label: t('svipPointMall.regionSorting.table.drag'),
    slot: 'dragHandle',
    width: 70,
    fixed: 'left'
  },
  {
    label: t('svipPointMall.regionSorting.table.position'),
    prop: 'sortOrder',
    width: 90,
    formatter: row => row.sortOrder ?? '-'
  },
  {
    label: t('svipPointMall.regionSorting.table.productId'),
    prop: 'itemId',
    width: 100
  },
  {
    label: t('svipPointMall.regionSorting.table.itemId'),
    prop: 'refAssetId',
    width: 100,
    formatter: row => row.refAssetId ?? '-'
  },
  {
    label: t('svipPointMall.regionSorting.table.cover'),
    prop: 'coverUrlI18n',
    slot: 'cover',
    width: 96
  },
  {
    label: t('svipPointMall.regionSorting.table.name'),
    prop: 'nameI18n',
    slot: 'name',
    minWidth: 180,
    showOverflowTooltip: true
  },
  {
    label: t('svipPointMall.regionSorting.table.price'),
    prop: 'price',
    width: 100,
    formatter: row => row.price ?? '-'
  },
  {
    label: t('svipPointMall.regionSorting.table.status'),
    prop: 'status',
    slot: 'status',
    width: 130
  },
  {
    label: t('svipPointMall.regionSorting.table.pinned'),
    prop: 'isPinned',
    slot: 'pinned',
    width: 120
  }
]
