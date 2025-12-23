import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const pkTypeOptions = [
    {
      label: t('anchorManage.pkList.1V1PK'),
      value: 0
    },
    {
      label: t('anchorManage.pkList.teamPK'),
      value: 1
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('anchorManage.pkList.pkType'),
      prop: 'type',
      valueType: 'select',
      options: pkTypeOptions,
      fieldProps: {
        allowClear: true,
        placeholder: t('common.all')
      }
    },
    {
      label: t('common.memberID'),
      prop: 'idNum'
    },
    {
      label: t('common.country'),
      prop: 'regionCode',
      hasLabel: false
    },
    {
      label: t('anchorManage.pkList.time'),
      prop: 'time',
      valueType: 'date-picker',
      colProps: {
        md: 24,
        lg: 16
      },
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss'
      }
    },
    {
      label: t('anchorManage.pkList.pointRange'),
      colProps: {
        md: 24,
        lg: 16
      },
      prop: 'chargeNum'
    }
  ]

  const tableColumns: TableColumnList = [
    {
      label: t('anchorManage.pkList.time'),
      prop: 'time',
      minWidth: 90
    },
    {
      label: t('anchorManage.pkList.pkType'),
      prop: 'type',
      minWidth: 80,
      formatter: (row, column, value) => {
        const statusMap = optionArrayToMap(pkTypeOptions)

        return statusMap[value] || '-'
      }
    },
    {
      label: t('anchorManage.pkList.pkOpponent1'),
      slot: 'teamAMembers',
      minWidth: 130
    },
    {
      label: t('anchorManage.pkList.pkOpponent2'),
      slot: 'teamBMembers',
      minWidth: 130
    },
    {
      label: t('common.remark'),
      slot: 'remark',
      minWidth: 120
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
