import type { SalarySettlementRecordRow } from './types'
import { h } from 'vue'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getBatchStatusOptions = () => [
  { label: t('salarySettlementRecord.batchStatus.init'), value: 'INIT' },
  {
    label: t('salarySettlementRecord.batchStatus.calculated'),
    value: 'CALCULATED'
  },
  {
    label: t('salarySettlementRecord.batchStatus.adjusting'),
    value: 'ADJUSTING'
  },
  {
    label: t('salarySettlementRecord.batchStatus.confirmed'),
    value: 'CONFIRMED'
  },
  { label: t('salarySettlementRecord.batchStatus.applied'), value: 'APPLIED' },
  { label: t('salarySettlementRecord.batchStatus.canceled'), value: 'CANCELED' }
]

export const getBatchStatusLabel = (status?: string) =>
  optionArrayToMap(getBatchStatusOptions())[status || ''] || status || '-'

export const getStatusOptions = () => [
  {
    label: t('salarySettlementRecord.status.calculated'),
    value: 'CALCULATED'
  },
  {
    label: t('salarySettlementRecord.status.adjusted'),
    value: 'ADJUSTED'
  }
]

export const getOnlyAdjustedOptions = () => [
  {
    label: t('salarySettlementRecord.onlyAdjustedYes'),
    value: true
  },
  {
    label: t('salarySettlementRecord.onlyAdjustedNo'),
    value: false
  }
]

const formatNumber = (value: number | null | undefined) => {
  if (value === null || value === undefined) {
    return '0'
  }
  return String(value)
}

const normalizeNumber = (value: number | null | undefined) =>
  value === null || value === undefined ? 0 : value

export const renderOriginCurrent = (
  origin: number | null | undefined,
  current: number | null | undefined
) => {
  const originText = formatNumber(origin)
  const currentText = formatNumber(current)
  const adjusted = normalizeNumber(origin) !== normalizeNumber(current)

  return h('span', { class: 'inline-flex items-center gap-1 whitespace-nowrap' }, [
    h('span', { class: 'text-gray-500' }, originText),
    h('span', '→'),
    h(
      'span',
      { class: adjusted ? 'font-medium text-orange-500' : '' },
      currentText
    )
  ])
}

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('salarySettlementRecord.region'),
    prop: 'region',
    hasLabel: false,
    colProps: {
      xs: 24,
      sm: 12,
      md: 10,
      lg: 8
    }
  },
  {
    label: t('salarySettlementRecord.settleStartTime'),
    prop: 'settleStartTime',
    colProps: {
      xs: 24,
      sm: 12,
      md: 8,
      lg: 6
    },
    valueType: 'date-picker',
    fieldProps: {
      type: 'date',
      valueFormat: 'YYYY-MM-DD',
      placeholder: t('common.select'),
      style: { width: '160px' }
    }
  },
  {
    label: t('salarySettlementRecord.anchorIdNum'),
    prop: 'anchorIdNum'
  },
  {
    label: t('salarySettlementRecord.agentIdNum'),
    prop: 'agentIdNum'
  },
  {
    label: t('common.status'),
    prop: 'status',
    valueType: 'select',
    fieldProps: {
      placeholder: t('common.all'),
      clearable: true
    },
    options: getStatusOptions()
  },
  {
    label: t('salarySettlementRecord.onlyAdjusted'),
    prop: 'onlyAdjusted',
    valueType: 'select',
    fieldProps: {
      placeholder: t('common.all'),
      clearable: true
    },
    options: getOnlyAdjustedOptions()
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'index',
    label: '#',
    width: 60
  },
  {
    label: t('salarySettlementRecord.anchorIdNum'),
    prop: 'anchorIdNum',
    minWidth: 110
  },
  {
    label: t('salarySettlementRecord.agentIdNum'),
    prop: 'agentIdNum',
    minWidth: 110
  },
  {
    label: t('salarySettlementRecord.region'),
    prop: 'region',
    minWidth: 80
  },
  {
    label: t('salarySettlementRecord.liveTime'),
    prop: 'liveTime',
    minWidth: 100,
    formatter: (_row, _column, cellValue) => formatNumber(cellValue)
  },
  {
    label: t('salarySettlementRecord.anchorLevel'),
    prop: 'anchorLevelCurrent',
    minWidth: 120,
    showOverflowTooltip: true,
    cellRenderer: ({ row }: { row: SalarySettlementRecordRow }) =>
      renderOriginCurrent(row.anchorLevelOrigin, row.anchorLevelCurrent)
  },
  {
    label: t('salarySettlementRecord.anchorHourCommission'),
    prop: 'anchorHourCommissionCurrent',
    minWidth: 160,
    showOverflowTooltip: true,
    cellRenderer: ({ row }: { row: SalarySettlementRecordRow }) =>
      renderOriginCurrent(
        row.anchorHourCommissionOrigin,
        row.anchorHourCommissionCurrent
      )
  },
  {
    label: t('salarySettlementRecord.agentHourCommission'),
    prop: 'agentHourCommissionCurrent',
    minWidth: 160,
    showOverflowTooltip: true,
    cellRenderer: ({ row }: { row: SalarySettlementRecordRow }) =>
      renderOriginCurrent(
        row.agentHourCommissionOrigin,
        row.agentHourCommissionCurrent
      )
  },
  {
    label: t('salarySettlementRecord.anchorReceivedPoints'),
    prop: 'anchorReceivedPoints',
    minWidth: 110,
    formatter: (_row, _column, cellValue) => formatNumber(cellValue)
  },
  {
    label: t('salarySettlementRecord.subsidyPoints'),
    prop: 'subsidyPointsCurrent',
    minWidth: 200,
    showOverflowTooltip: true,
    cellRenderer: ({ row }: { row: SalarySettlementRecordRow }) =>
      renderOriginCurrent(row.subsidyPointsOrigin, row.subsidyPointsCurrent)
  },
  {
    label: t('salarySettlementRecord.productName'),
    prop: 'productName',
    minWidth: 140
  },
  {
    label: t('common.status'),
    prop: 'status',
    minWidth: 100,
    formatter: (_row, _column, cellValue) =>
      optionArrayToMap(getStatusOptions())[cellValue] || cellValue || '-'
  },
  {
    label: t('salarySettlementRecord.lastAdjust'),
    prop: 'lastAdjustTime',
    minWidth: 180,
    cellRenderer: ({ row }: { row: SalarySettlementRecordRow }) => {
      if (!row.lastAdjustTime && !row.lastOperator) {
        return h('span', '-')
      }
      return h('div', { class: 'text-left leading-5' }, [
        row.lastOperator ? h('div', `${row.lastOperator}`) : null,
        row.lastAdjustTime ? h('div', row.lastAdjustTime) : null
      ])
    }
  },
  {
    label: t('common.operate'),
    fixed: 'right',
    width: 280,
    slot: 'operation'
  }
]
