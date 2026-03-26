import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const statusOptions = [
    {
      label: t('common.all'),
      value: ''
    },
    {
      label: t('status.disabled'),
      value: 0
    },
    {
      label: t('status.enabled'),
      value: 1
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('beautyLicenseList.name'),
      prop: 'name'
    },
    {
      label: t('beautyLicenseList.isEnabled'),
      prop: 'useFlag',
      valueType: 'select',
      options: statusOptions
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
      label: t('beautyLicenseList.name'),
      prop: 'name',
      minWidth: 120,
      fixed: 'left'
    },
    {
      label: t('beautyLicenseList.isEnabled'),
      prop: 'useFlag',
      minWidth: 130,
      formatter: row =>
        row.useFlag === 0 ? t('status.disabled') : t('status.enabled')
    },
    {
      label: t('common.remark'),
      prop: 'remark',
      minWidth: 80
    },
    {
      label: t('beautyLicenseList.licenseFile'),
      prop: 'fileUrl',
      slot: 'fileUrl',
      minWidth: 130
    },
    {
      label: t('beautyLicenseList.updateInfo'),
      children: [
        {
          label: t('beautyLicenseList.updateTime'),
          prop: 'updateAt',
          width: 170
        },
        {
          label: t('beautyLicenseList.operator'),
          prop: 'updateBy',
          width: 130
        }
      ]
    },
    {
      label: t('common.operate'),
      prop: 'operation',
      slot: 'operation',
      fixed: 'right',
      minWidth: 90
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
