import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getAreaOptions = () => [
  {
    label: t('common.all'),
    value: ''
  },
  {
    label: 'TR',
    value: 'TR'
  },
  {
    label: 'AR',
    value: 'AR'
  },
  {
    label: 'RU',
    value: 'RU'
  }
]

export const getPageConfig = () => {
  const statusOptions = [
    {
      label: t('common.all'),
      value: ''
    },
    {
      label: t('anchorSpecialPolicy.active'),
      value: 1
    },
    {
      label: t('anchorSpecialPolicy.inactive'),
      value: 0
    }
  ]
  const searchColumns: SearchColumns = [
    {
      label: t('common.anchorId'),
      prop: 'anchorIdNum'
    },
    {
      label: t('common.regions'),
      prop: 'areaCode',
      valueType: 'select',
      options: getAreaOptions()
    },
    {
      label: t('anchorSpecialPolicy.specialPolicy'),
      prop: 'productId'
    },
    {
      label: t('common.status'),
      prop: 'status',
      valueType: 'select',
      options: statusOptions
    }
  ]

  const tableColumns: TableColumnList = [
    {
      label: t('common.anchorId'),
      prop: 'anchorIdNum',
      minWidth: 120
    },
    {
      label: t('common.anchorNickname'),
      prop: 'anchorNickname',
      minWidth: 130
    },
    {
      label: t('anchorSpecialPolicy.areaCode'),
      prop: 'areaCode',
      minWidth: 80
    },
    {
      label: t('anchorSpecialPolicy.nowAreaCode'),
      prop: 'nowAreaCode',
      minWidth: 80
    },
    {
      label: t('anchorSpecialPolicy.specialPolicy'),
      prop: 'productName',
      minWidth: 190
    },
    {
      label: t('common.status'),
      prop: 'status',
      minWidth: 80,
      formatter: row => {
        const statusMap = optionArrayToMap(statusOptions)

        return statusMap[row.status] || '-'
      }
    },
    {
      label: t('anchorSpecialPolicy.operationDate'),
      prop: 'createTime',
      minWidth: 100
    },
    {
      label: t('anchorSpecialPolicy.expireDate'),
      prop: 'expireTime',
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
