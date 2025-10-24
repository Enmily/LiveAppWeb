import dayjs from 'dayjs'
import { t } from '@/plugins/i18n'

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
            return `${t('anchorOperationLog.actionFinal')}：${t('anchorOperationLog.anchorId')}：${row.idNum}，${t('anchorOperationLog.level')}：${
              row.afterStatusStr
            }`
          case 'approved': // 终审
            return `${t('anchorOperationLog.actionApproved')}：${t('anchorOperationLog.anchorId')}：${row.idNum}，${t('anchorOperationLog.level')}：${
              row.afterStatusStr
            }`
          case 'batchApprove': // 批量调整
            return `${t('anchorOperationLog.actionBatchApprove')}：${t('anchorOperationLog.anchorId')} ${row.idNum} ${t('anchorOperationLog.level')} ${
              row.beforeStatusStr
            } ${t('anchorOperationLog.changeTo')} ${row.afterStatusStr}`
          default:
            return ''
        }
      }
    },
    {
      label: t('anchorOperationLog.createTime'),
      prop: 'createTime',
      minWidth: 80,
      formatter: row =>
        row.createTime
          ? dayjs(row.createTime).format('YYYY-MM-DD HH:mm:ss')
          : '-'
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
