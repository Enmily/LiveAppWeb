import { t } from '@/plugins/i18n'

const getFinalReviewLevelLabel = level => {
  if (!level && level !== 0) {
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
  const searchColumns: SearchColumns = [
    {
      label: t('anchorOperationLog.createBy'),
      prop: 'operator'
    },
    {
      label: t('anchorOperationLog.anchorId'),
      prop: 'idNum'
    },
    {
      label: t('anchorOperationLog.createTime'),
      prop: 'operationDate',
      valueType: 'date-picker',
      fieldProps: {
        type: 'date',
        valueFormat: 'YYYY-MM-DD'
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
      label: t('anchorOperationLog.operationType'),
      prop: 'handelType',
      slot: 'handelType',
      minWidth: 120,
      fixed: 'left'
    },
    {
      label: t('anchorOperationLog.operationInfo'),
      prop: 'operationInfo',
      minWidth: 130,
      formatter: row => {
        switch (row.action) {
          case 'final': // 初审
            return `${t('anchorOperationLog.actionFinal')}：${t('anchorOperationLog.anchorId')}：${row.idNum}，${t('anchorOperationLog.level')}：${getFinalReviewLevelLabel(
              row.afterStatus
            )}`
          case 'approved': // 终审
            return `${t('anchorOperationLog.actionApproved')}：${t('anchorOperationLog.anchorId')}：${row.idNum}，${t('anchorOperationLog.level')}：${getFinalReviewLevelLabel(
              row.afterStatus
            )}`
          case 'batchApprove': // 批量调整
            return `${t('anchorOperationLog.actionBatchApprove')}：${t('anchorOperationLog.anchorId')} ${row.idNum} ${t('anchorOperationLog.level')} ${getFinalReviewLevelLabel(
              row.beforeStatus
            )} ${t('anchorOperationLog.changeTo')} ${getFinalReviewLevelLabel(row.afterStatus)}`
          default:
            return ''
        }
      }
    },
    {
      label: t('anchorOperationLog.createTime'),
      prop: 'createTime',
      minWidth: 80
    },
    {
      label: t('anchorOperationLog.createBy'),
      prop: 'createBy',
      minWidth: 100
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
