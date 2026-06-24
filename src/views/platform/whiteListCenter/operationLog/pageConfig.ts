import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('whiteListCenter.operationLog.search.operator'),
      prop: 'operator',
      valueType: 'input',
      fieldProps: {
        placeholder: t(
          'whiteListCenter.operationLog.search.placeholders.operator'
        ),
        clearable: true
      }
    },
    {
      label: t('whiteListCenter.operationLog.search.operationTime'),
      prop: 'operationTime',
      valueType: 'date-picker',
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
        startPlaceholder: t('common.startTime'),
        endPlaceholder: t('common.endTime')
      }
    }
  ]

  const operationLogTableColumns: TableColumnList = [
    {
      label: t('whiteListCenter.operationLog.table.logId'),
      prop: 'logId',
      minWidth: 100
    },
    {
      label: t('whiteListCenter.operationLog.table.operator'),
      prop: 'operator',
      minWidth: 120
    },
    {
      label: t('whiteListCenter.operationLog.table.operationType'),
      prop: 'operationType',
      minWidth: 120
    },
    {
      label: t('whiteListCenter.operationLog.table.operationContent'),
      prop: 'operationContent',
      minWidth: 200,
      showOverflowTooltip: true
    },
    {
      label: t('whiteListCenter.operationLog.table.ipAddress'),
      prop: 'ipAddress',
      minWidth: 140
    },
    {
      label: t('whiteListCenter.operationLog.table.operationTime'),
      prop: 'operationTime',
      minWidth: 170
    }
  ]

  return { searchColumns, operationLogTableColumns }
}
