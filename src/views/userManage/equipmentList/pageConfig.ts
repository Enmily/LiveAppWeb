import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const statusOptions = [
    {
      label: t('equipmentList.normal'),
      value: 0
    },
    {
      label: t('equipmentList.ban'),
      value: 1
    }
  ]
  const searchColumns: SearchColumns = [
    {
      label: t('common.userNickname'),
      prop: 'nickname'
    },
    {
      label: t('common.memberID'),
      prop: 'idNum'
    },
    {
      label: t('equipmentList.deviceNumber'),
      prop: 'loginClient'
    },
    {
      label: t('equipmentList.digitalUnionDeviceId'),
      prop: 'digitalUnionDeviceId'
    },
    {
      label: t('common.status'),
      prop: 'clientStatus',
      valueType: 'select',
      fieldProps: {
        filterable: true
      },
      options: statusOptions.map(item => ({
        label: item.label,
        value: item.value
      }))
    },
    {
      label: t('equipmentList.loginTimeRange'),
      prop: 'time',
      valueType: 'date-picker',
      colProps: {
        md: 24,
        lg: 16
      },
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
        placeholder: t('vipManage.placeholders.registerTime')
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
      label: t('common.memberID'),
      prop: 'idNum'
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname'
    },
    {
      label: t('common.avatar'),
      prop: 'avatar',
      slot: 'avatar'
    },
    {
      label: t('equipmentList.deviceNumber'),
      prop: 'loginClient'
    },
    {
      label: t('equipmentList.digitalUnionDeviceId'),
      prop: 'digitalUnionDeviceId'
    },
    {
      label: t('equipmentList.loginTime'),
      prop: 'createTime'
    },
    {
      label: t('equipmentList.deviceStatus'),
      prop: 'clientStatus',
      formatter: (row, column, cellValue) => {
        const statusMap = optionArrayToMap(statusOptions)

        return statusMap[cellValue] || '-'
      }
    },
    {
      label: t('common.operate'),
      prop: 'operation',
      slot: 'operation',
      fixed: 'right',
      width: 120
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
