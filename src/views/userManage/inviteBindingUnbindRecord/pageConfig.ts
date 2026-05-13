import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('inviteBindingUnbindRecord.search.inviterIdNum'),
      prop: 'inviterIdNum',
      valueType: 'input',
      fieldProps: {
        clearable: true,
        placeholder: t(
          'inviteBindingUnbindRecord.search.placeholder.inviterIdNum'
        )
      }
    },
    {
      label: t('inviteBindingUnbindRecord.search.inviteeIdNum'),
      prop: 'inviteeIdNum',
      valueType: 'input',
      fieldProps: {
        clearable: true,
        placeholder: t(
          'inviteBindingUnbindRecord.search.placeholder.inviteeIdNum'
        )
      }
    },
    {
      label: t('common.operator'),
      prop: 'operatorName',
      valueType: 'input',
      fieldProps: {
        clearable: true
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
      label: t('inviteBindingUnbindRecord.table.inviter'),
      prop: 'inviterIdNum',
      minWidth: 120
    },
    {
      label: t('inviteBindingUnbindRecord.table.invitee'),
      prop: 'inviteeIdNum',
      minWidth: 120
    },
    {
      label: t('common.operator'),
      prop: 'operatorName',
      minWidth: 160,
      showOverflowTooltip: true
    },
    {
      label: t('common.operationTime'),
      prop: 'deleteTime',
      minWidth: 180
    }
  ]

  return { searchColumns, tableColumns }
}
