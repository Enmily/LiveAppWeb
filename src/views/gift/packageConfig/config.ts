import type { GiftPackageConfig } from './type'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

// 礼物包裹类型枚举（1=免费，2=付费）
export const enum GiftPackageType {
  FREE = 1,
  PAID = 2
}

// 是否上架状态枚举（0=下架，1=上架）
export const enum GiftPackageStatus {
  OFF = 0,
  ON = 1
}
export const buildGiftPackageTypeOptions = () => [
  {
    label: t('gift.packageConfig.list.types.free'),
    value: GiftPackageType.FREE
  },
  {
    label: t('gift.packageConfig.list.types.paid'),
    value: GiftPackageType.PAID
  }
]

export const buildGiftPackageStatusOptions = () => [
  {
    label: t('gift.packageConfig.list.status.off'),
    value: GiftPackageStatus.OFF
  },
  {
    label: t('gift.packageConfig.list.status.on'),
    value: GiftPackageStatus.ON
  }
]

export const buildColumns = (): TableColumnList => [
  { type: 'index', label: '#', width: 80, fixed: 'left' },
  {
    label: t('gift.packageConfig.list.fields.id'),
    prop: 'id',
    minWidth: 120,
    sortable: true
  },
  {
    label: t('gift.packageConfig.list.fields.type'),
    prop: 'type',
    minWidth: 140,
    formatter: (row: GiftPackageConfig) => {
      const typeMap = optionArrayToMap(buildGiftPackageTypeOptions())

      return typeMap[row.type] || '-'
    }
  },
  {
    label: t('gift.packageConfig.list.fields.name'),
    prop: 'giftName',
    minWidth: 160,
    formatter: (row: GiftPackageConfig) => row.name?.en ?? '-'
  },
  {
    label: t('gift.packageConfig.list.fields.coinValue'),
    prop: 'coinValue',
    minWidth: 120
  },
  {
    label: t('gift.packageConfig.list.fields.scoreValue'),
    prop: 'scoreValue',
    minWidth: 140
  },
  {
    label: t('gift.packageConfig.list.fields.icon'),
    prop: 'icon',
    slot: 'icon',
    minWidth: 160
  },
  {
    label: t('gift.packageConfig.list.fields.status'),
    prop: 'status',
    minWidth: 120,
    formatter: (row: GiftPackageConfig) => {
      const statusMap = optionArrayToMap(buildGiftPackageStatusOptions())

      return statusMap[row.status] || '-'
    }
  },
  {
    label: t('gift.packageConfig.list.fields.remark'),
    prop: 'remark',
    minWidth: 160
  },
  {
    slot: 'action',
    label: t('gift.packageConfig.list.fields.action'),
    fixed: 'right',
    width: 180
  }
]

export const buildSearchColumns = (): SearchColumns => [
  {
    label: t('gift.packageConfig.list.search.id'),
    prop: 'id',
    valueType: 'input',
    fieldProps: {
      placeholder: t('gift.packageConfig.list.search.idPlaceholder')
    }
  },
  {
    label: t('gift.packageConfig.list.search.name'),
    prop: 'name',
    valueType: 'input',
    fieldProps: {
      placeholder: t('gift.packageConfig.list.search.namePlaceholder')
    }
  },
  {
    label: t('gift.packageConfig.list.search.type'),
    prop: 'packageType',
    valueType: 'select',
    options: buildGiftPackageTypeOptions(),
    fieldProps: {
      emptyValues: [undefined, null, ''],
      clearable: true,
      placeholder: t('gift.packageConfig.list.search.typePlaceholder')
    }
  },
  {
    label: t('gift.packageConfig.list.search.status'),
    prop: 'status',
    valueType: 'select',
    options: buildGiftPackageStatusOptions(),
    fieldProps: {
      emptyValues: [undefined, null, ''],
      clearable: true,
      placeholder: t('gift.packageConfig.list.search.statusPlaceholder')
    }
  }
]

export const GOLD_CURRENCY_TYPE = 1 // 固定金币

export const UPLOAD_ACTION = '/kiti-newadmin/api/package/gift/parseZipResource'

export const enum localeEditTypeEnum {
  name = 'name',
  description = 'description'
}
