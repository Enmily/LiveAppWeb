import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getPageConfig = (
  qualityStatusOptions: Array<{ value: string; label: string }> = []
) => {
  const reviewStatusOptions = [
    {
      label: t('anchorViewSimpleList.pendingReview'),
      value: 'preliminary'
    },
    {
      label: t('anchorViewSimpleList.pendingFinalReview'),
      value: 'final'
    },
    {
      label: t('anchorViewSimpleList.approved'),
      value: 'approved'
    }
  ]

  const regionOptions = [
    {
      value: '',
      label: 'All'
    },
    {
      value: 'TR',
      label: t('anchorViewSimpleList.turkey')
    },
    {
      value: 'AR',
      label: t('anchorViewSimpleList.middleEast')
    },
    {
      value: 'RU',
      label: t('anchorViewSimpleList.russia')
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('anchorViewSimpleList.userName'),
      prop: 'nickname'
    },
    {
      label: t('common.userId'),
      prop: 'idNum'
    },
    {
      label: t('anchorViewSimpleList.region'),
      prop: 'regionCode',
      valueType: 'select',
      options: regionOptions
    },
    {
      label: t('anchorViewSimpleList.unionName'),
      prop: 'unionName'
    },
    {
      label: t('anchorViewSimpleList.timeRange'),
      prop: 'time',
      valueType: 'date-picker',
      fieldProps: {
        type: 'daterange',
        valueFormat: 'YYYY-MM-DD'
      }
    },
    {
      label: t('anchorViewSimpleList.reviewStatus'),
      prop: 'reviewStatus',
      valueType: 'select',
      options: reviewStatusOptions
    },
    {
      label: t('anchorViewSimpleList.anchorFinalLevel'),
      prop: 'qualityStatus',
      valueType: 'select',
      options: qualityStatusOptions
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
      label: t('anchorViewSimpleList.anchorName'),
      prop: 'nickname',
      minWidth: 120,
      fixed: 'left'
    },
    {
      label: t('common.anchorId'),
      prop: 'idNum',
      minWidth: 100,
      fixed: 'left'
    },
    {
      label: t('anchorViewSimpleList.agentId'),
      prop: 'unionBossIdNum',
      minWidth: 100
    },
    {
      label: t('anchorViewSimpleList.unionName'),
      prop: 'unionName',
      minWidth: 100
    },
    {
      label: t('anchorViewSimpleList.region'),
      prop: 'regionCode',
      minWidth: 100
    },
    {
      label: t('common.country'),
      prop: 'geoCountry',
      minWidth: 100
    },
    {
      label: t('anchorViewSimpleList.reviewStatus'),
      prop: 'status',
      minWidth: 100,
      formatter: (row, column, cellValue) => {
        const statusMap = optionArrayToMap(reviewStatusOptions)

        return statusMap[cellValue] || '-'
      }
    },
    {
      label: t('anchorViewSimpleList.firstAuditLevel'),
      prop: 'primaryReviewLevel',
      minWidth: 100,
      slot: 'primaryReviewLevelSlot'
    },
    {
      label: t('anchorViewSimpleList.finalLevel'),
      prop: 'qualityStatus',
      minWidth: 100,
      slot: 'qualityStatusSlot'
    },
    {
      label: t('common.remark'),
      prop: 'simpleReviewRemark',
      minWidth: 200
    },
    {
      label: t('anchorViewSimpleList.applyTime'),
      prop: 'createTime',
      minWidth: 100
    },
    {
      label: t('anchorViewSimpleList.finalReviewTime'),
      prop: 'finalReviewTime',
      minWidth: 100
    },
    {
      label: t('common.operate'),
      prop: 'operation',
      slot: 'operation',
      fixed: 'right',
      minWidth: 120
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
