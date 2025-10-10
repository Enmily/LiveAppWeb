import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('configList.configName'),
      prop: 'configName'
    },
    {
      label: t('configList.configGroup'),
      prop: 'configGroup'
    },
    {
      label: t('configList.title'),
      prop: 'title'
    }
  ]

  const tableColumns: TableColumnList = [
    {
      type: 'selection',
      reserveSelection: true,
      width: 60
    },
    {
      label: '#',
      type: 'index',
      width: 55
    },
    {
      label: t('configList.configName'),
      prop: 'configName',
      minWidth: 100
    },
    {
      label: t('configList.configGroup'),
      prop: 'configGroup',
      minWidth: 100
    },
    {
      label: t('configList.title'),
      prop: 'title',
      minWidth: 100
    },
    {
      label: t('configList.description'),
      prop: 'description',
      minWidth: 100
    },
    {
      label: t('configList.value'),
      minWidth: 100,
      prop: 'configValue',
      formatter: (row, column, value) => {
        if (value === undefined) {
          return '-'
        }
        if (value.length > 60) {
          value = value.substring(0, 60)
        }
        return value
      }
    },
    {
      label: t('configList.valueEn'),
      minWidth: 100,
      prop: 'configValueEn',
      formatter: (row, column, value) => {
        if (value === undefined) {
          return '-'
        }
        if (value.length > 60) {
          value = value.substring(0, 60)
        }
        return value
      }
    },
    {
      label: t('configList.valueTr'),
      minWidth: 100,
      prop: 'configValueTr',
      formatter: (row, column, value) => {
        if (value === undefined) {
          return '-'
        }
        if (value.length > 60) {
          value = value.substring(0, 60)
        }
        return value
      }
    },

    {
      label: t('common.operate'),
      minWidth: 85,
      slot: 'operation',
      fixed: 'right'
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
