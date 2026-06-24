import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('whiteListCenter.whitelist.search.whitelistId'),
      prop: 'whitelistId',
      valueType: 'input',
      fieldProps: {
        placeholder: t(
          'whiteListCenter.whitelist.search.placeholders.whitelistId'
        ),
        clearable: true
      }
    },
    {
      label: t('whiteListCenter.whitelist.search.whitelistName'),
      prop: 'whitelistName',
      valueType: 'input',
      fieldProps: {
        placeholder: t(
          'whiteListCenter.whitelist.search.placeholders.whitelistName'
        ),
        clearable: true
      }
    },
    {
      label: t('whiteListCenter.whitelist.search.country'),
      prop: 'country',
      valueType: 'input',
      fieldProps: {
        disabled: true
      }
    },
    {
      label: t('whiteListCenter.whitelist.search.status'),
      prop: 'status',
      valueType: 'select',
      fieldProps: {
        clearable: true
      },
      options: [
        {
          label: t('whiteListCenter.whitelist.status.enable'),
          value: 'enable'
        },
        {
          label: t('whiteListCenter.whitelist.status.disable'),
          value: 'disable'
        }
      ]
    }
  ]

  const whitelistTableColumns: TableColumnList = [
    { type: 'selection', fixed: 'left', width: 50 },
    {
      label: t('whiteListCenter.whitelist.table.whitelistId'),
      prop: 'whitelistId',
      minWidth: 100
    },
    {
      label: t('whiteListCenter.whitelist.table.whitelistName'),
      prop: 'whitelistName',
      minWidth: 140
    },
    {
      label: t('whiteListCenter.whitelist.table.country'),
      prop: 'country',
      minWidth: 100
    },
    {
      label: t('whiteListCenter.whitelist.table.status'),
      prop: 'status',
      minWidth: 90
    },
    {
      label: t('whiteListCenter.whitelist.table.operator'),
      prop: 'operator',
      minWidth: 100
    },
    {
      label: t('whiteListCenter.whitelist.table.createTime'),
      prop: 'createTime',
      minWidth: 170
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      fixed: 'right',
      width: 200
    }
  ]

  const memberTableColumns: TableColumnList = [
    { type: 'selection', fixed: 'left', width: 50 },
    {
      label: t('whiteListCenter.whitelist.table.userId'),
      prop: 'userId',
      minWidth: 120
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      fixed: 'right',
      width: 100
    }
  ]

  return { searchColumns, whitelistTableColumns, memberTableColumns }
}
