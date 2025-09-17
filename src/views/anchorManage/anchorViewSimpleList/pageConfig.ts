import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getReviewLevelLabel = level => {
  if (!level) {
    return '-'
  }

  const levelMap = {
    1: 'Normal',
    2: 'Selected',
    3: 'Star',
    6: 'Challenger'
  }

  return levelMap[level] || 'Unknown'
}

export const getPageConfig = () => {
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

  const finalQualityStatusOptions = [
    {
      value: 'NORMAL',
      label: 'Normal'
    },
    {
      value: 'SELECTED',
      label: 'Selected'
    },
    {
      value: 'Star',
      label: 'Star'
    },
    {
      value: 'CHALLENGER',
      label: 'Challenger'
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
      options: finalQualityStatusOptions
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
      formatter: (row, column, cellValue) => getReviewLevelLabel(cellValue)
    },
    {
      label: t('anchorViewSimpleList.finalLevel'),
      prop: 'qualityStatus',
      minWidth: 100,
      slot: 'qualityStatus'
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

  const qualityStatusOption = [
    {
      value: 'NORMAL',
      label: 'Normal'
    },
    {
      value: 'SELECTED',
      label: 'Selected'
    },
    {
      value: 'Star',
      label: 'Star'
    }
  ]

  return {
    searchColumns,
    tableColumns,
    finalQualityStatusOptions,
    qualityStatusOption
  }
}
