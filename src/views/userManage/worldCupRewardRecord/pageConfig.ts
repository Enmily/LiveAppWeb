import {
  WorldCupRewardGrantModeEnum,
  type WorldCupRewardRecord,
  WorldCupRewardStatusEnum,
  WorldCupRewardTypeEnum
} from './types'
import { t } from '@/plugins/i18n'

export const getRewardTypeOptions = () => [
  {
    label: t('worldCupRewardRecord.rewardType.gameCoin'),
    value: WorldCupRewardTypeEnum.GAME_COIN
  },
  {
    label: t('worldCupRewardRecord.rewardType.medal'),
    value: WorldCupRewardTypeEnum.MEDAL
  },
  {
    label: t('worldCupRewardRecord.rewardType.avatarFrame'),
    value: WorldCupRewardTypeEnum.AVATAR_FRAME
  },
  {
    label: t('worldCupRewardRecord.rewardType.gift'),
    value: WorldCupRewardTypeEnum.GIFT
  },
  {
    label: t('worldCupRewardRecord.rewardType.splash'),
    value: WorldCupRewardTypeEnum.SPLASH
  }
]

export const getGrantModeOptions = () => [
  {
    label: t('worldCupRewardRecord.grantMode.auto'),
    value: WorldCupRewardGrantModeEnum.AUTO
  },
  {
    label: t('worldCupRewardRecord.grantMode.manual'),
    value: WorldCupRewardGrantModeEnum.MANUAL
  }
]

export const getStatusOptions = () => [
  {
    label: t('worldCupRewardRecord.status.init'),
    value: WorldCupRewardStatusEnum.INIT
  },
  {
    label: t('worldCupRewardRecord.status.granting'),
    value: WorldCupRewardStatusEnum.GRANTING
  },
  {
    label: t('worldCupRewardRecord.status.success'),
    value: WorldCupRewardStatusEnum.SUCCESS
  },
  {
    label: t('worldCupRewardRecord.status.failed'),
    value: WorldCupRewardStatusEnum.FAILED
  },
  {
    label: t('worldCupRewardRecord.status.manualPending'),
    value: WorldCupRewardStatusEnum.MANUAL_PENDING
  },
  {
    label: t('worldCupRewardRecord.status.manualSuccess'),
    value: WorldCupRewardStatusEnum.MANUAL_SUCCESS
  }
]

export const getRewardTypeLabel = (type?: WorldCupRewardTypeEnum | string) =>
  getRewardTypeOptions().find(item => item.value === type)?.label ?? type ?? '-'

export const getGrantModeLabel = (
  mode?: WorldCupRewardGrantModeEnum | string
) =>
  getGrantModeOptions().find(item => item.value === mode)?.label ?? mode ?? '-'

export const getStatusLabel = (status?: WorldCupRewardStatusEnum | string) =>
  getStatusOptions().find(item => item.value === status)?.label ?? status ?? '-'

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('worldCupRewardRecord.search.businessId'),
      prop: 'businessId',
      valueType: 'input',
      fieldProps: {
        clearable: true,
        placeholder: t('worldCupRewardRecord.search.placeholders.businessId')
      }
    },
    {
      label: t('worldCupRewardRecord.search.periodId'),
      prop: 'periodId',
      valueType: 'input',
      fieldProps: {
        clearable: true,
        placeholder: t('worldCupRewardRecord.search.placeholders.periodId')
      }
    },
    {
      label: t('worldCupRewardRecord.search.countryId'),
      prop: 'countryId',
      valueType: 'input',
      fieldProps: {
        clearable: true,
        placeholder: t('worldCupRewardRecord.search.placeholders.countryId')
      }
    },
    {
      label: t('worldCupRewardRecord.search.userId'),
      prop: 'userId',
      valueType: 'input',
      fieldProps: {
        clearable: true,
        placeholder: t('worldCupRewardRecord.search.placeholders.userId')
      }
    },
    {
      label: t('worldCupRewardRecord.search.rewardType'),
      prop: 'rewardType',
      valueType: 'select',
      options: getRewardTypeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('worldCupRewardRecord.search.grantMode'),
      prop: 'grantMode',
      valueType: 'select',
      options: getGrantModeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('worldCupRewardRecord.search.status'),
      prop: 'status',
      valueType: 'select',
      options: getStatusOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('worldCupRewardRecord.search.redeemCode'),
      prop: 'redeemCode',
      valueType: 'input',
      fieldProps: {
        clearable: true,
        placeholder: t('worldCupRewardRecord.search.placeholders.redeemCode')
      }
    },
    {
      label: t('worldCupRewardRecord.search.manualOnly'),
      prop: 'manualOnly',
      valueType: 'select',
      options: [
        { label: t('worldCupRewardRecord.manualOnly.yes'), value: true },
        { label: t('worldCupRewardRecord.manualOnly.no'), value: false }
      ],
      fieldProps: { clearable: true }
    },
    {
      label: t('worldCupRewardRecord.search.rankStart'),
      prop: 'rankStart',
      valueType: 'input',
      fieldProps: {
        clearable: true,
        placeholder: t('worldCupRewardRecord.search.placeholders.rankStart')
      }
    },
    {
      label: t('worldCupRewardRecord.search.rankEnd'),
      prop: 'rankEnd',
      valueType: 'input',
      fieldProps: {
        clearable: true,
        placeholder: t('worldCupRewardRecord.search.placeholders.rankEnd')
      }
    },
    {
      label: t('worldCupRewardRecord.search.time'),
      prop: 'time',
      valueType: 'date-picker',
      colProps: { md: 24, lg: 16 },
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
        startPlaceholder: t('worldCupRewardRecord.search.startTime'),
        endPlaceholder: t('worldCupRewardRecord.search.endTime')
      }
    }
  ]

  const tableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 60,
      fixed: 'left'
    },
    {
      label: t('worldCupRewardRecord.table.redeemCode'),
      prop: 'redeemCode',
      width: 170,
      showOverflowTooltip: true,
      fixed: 'left',
      formatter: (row: WorldCupRewardRecord) => row.redeemCode || '-'
    },
    {
      label: t('worldCupRewardRecord.table.periodId'),
      prop: 'periodId',
      width: 120
    },
    {
      label: t('worldCupRewardRecord.table.countryId'),
      prop: 'countryId',
      width: 100
    },
    {
      label: t('worldCupRewardRecord.table.userId'),
      prop: 'userId',
      width: 140,
      showOverflowTooltip: true
    },
    {
      label: t('worldCupRewardRecord.table.rankIndex'),
      prop: 'rankIndex',
      width: 90
    },
    {
      label: t('worldCupRewardRecord.table.rewardType'),
      prop: 'rewardType',
      width: 130,
      formatter: (row: WorldCupRewardRecord) =>
        getRewardTypeLabel(row.rewardType)
    },
    {
      label: t('worldCupRewardRecord.table.rewardRef'),
      prop: 'rewardRef',
      width: 130,
      formatter: (row: WorldCupRewardRecord) => row.rewardRef || '-'
    },
    {
      label: t('worldCupRewardRecord.table.amount'),
      prop: 'amount',
      width: 120,
      formatter: (row: WorldCupRewardRecord) =>
        row.amount !== void 0 && row.amount !== null ? String(row.amount) : '-'
    },
    {
      label: t('worldCupRewardRecord.table.effectiveDays'),
      prop: 'effectiveDays',
      width: 100,
      formatter: (row: WorldCupRewardRecord) =>
        row.effectiveDays !== void 0 && row.effectiveDays !== null
          ? String(row.effectiveDays)
          : '-'
    },
    {
      label: t('worldCupRewardRecord.table.grantMode'),
      prop: 'grantMode',
      width: 110,
      formatter: (row: WorldCupRewardRecord) => getGrantModeLabel(row.grantMode)
    },
    {
      label: t('worldCupRewardRecord.table.status'),
      prop: 'status',
      width: 120,
      formatter: (row: WorldCupRewardRecord) => getStatusLabel(row.status)
    },
    {
      label: t('worldCupRewardRecord.table.retryCount'),
      prop: 'retryCount',
      width: 100
    },
    {
      label: t('worldCupRewardRecord.table.manualOperator'),
      prop: 'manualOperator',
      width: 130,
      showOverflowTooltip: true,
      formatter: (row: WorldCupRewardRecord) => row.manualOperator || '-'
    },
    {
      label: t('worldCupRewardRecord.table.createdAt'),
      prop: 'createdAt',
      width: 170
    },
    {
      label: t('worldCupRewardRecord.table.manualCompletedAt'),
      prop: 'manualCompletedAt',
      width: 170,
      formatter: (row: WorldCupRewardRecord) => row.manualCompletedAt || '-'
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      fixed: 'right',
      width: 180
    }
  ]

  return { searchColumns, tableColumns }
}
