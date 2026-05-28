import { REGIONS, regionMap } from '@/constants/common'
import type { ProtectRankRow } from './types'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export function useProtection() {
  const statusOptions = [
    {
      label: t('status.effective'),
      value: 1
    },
    {
      label: t('status.expired'),
      value: 0
    }
  ]
  const searchColumns: SearchColumns = [
    {
      prop: 'anchorIdNum',
      label: t('common.anchorId'),
      valueType: 'input'
    },
    {
      prop: 'region',
      label: t('common.regions'),
      valueType: 'select',
      options: REGIONS
    },
    {
      prop: 'protectType',
      label: t('common.protectType'),
      valueType: 'select',
      options: [
        { label: 'Prime', value: 'prime' },
        { label: 'Star', value: 'star' }
      ]
    },
    {
      prop: 'status',
      label: t('common.status'),
      valueType: 'select',
      options: statusOptions
    }
  ]

  const tableColumns: TableColumnList = [
    {
      prop: 'anchorIdNum',
      label: t('common.anchorId')
    },
    {
      prop: 'anchorNickname',
      label: t('common.anchorNickname')
    },
    {
      prop: 'region',
      label: t('common.regions'),
      formatter: (row: ProtectRankRow) => regionMap[row.region] || '-'
    },
    {
      prop: 'protectType',
      label: t('common.protectType'),
      formatter: (row: ProtectRankRow) => row.protectType || '-'
    },
    {
      prop: 'status',
      label: t('common.status'),
      formatter: (row: ProtectRankRow) =>
        optionArrayToMap(statusOptions)[row.status] || '-'
    },
    {
      prop: 'expirationTime',
      label: t('common.effectivePeriod')
    },
    {
      prop: 'operationTime',
      label: t('common.operationTime')
    },
    {
      prop: 'createBy',
      label: t('common.operator'),
      formatter: (row: ProtectRankRow) => row.createBy || '-'
    },
    {
      prop: 'action',
      label: t('common.operate'),
      slot: 'action'
    }
  ]

  return {
    statusOptions,
    searchColumns,
    tableColumns
  }
}
