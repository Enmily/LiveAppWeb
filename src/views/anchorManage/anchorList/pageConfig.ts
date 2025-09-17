import { t } from '@/plugins/i18n'

export const getPageConfig = unionList => {
  const searchColumns: SearchColumns = [
    {
      label: t('common.userId'),
      prop: 'idNum'
    },
    {
      label: t('common.userNickname'),
      prop: 'nickName'
    },
    {
      label: t('anchorList.unionName'),
      prop: 'unionId',
      valueType: 'select',
      fieldProps: {
        filterable: true
      },
      options: (unionList || []).map(item => ({
        label: item.name,
        value: item.id
      }))
    },
    {
      label: t('anchorList.joinDate'),
      prop: 'time',
      valueType: 'date-picker',
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss'
      }
    },
    {
      label: t('common.region'),
      hasLabel: false,
      prop: 'region'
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
      label: 'UID',
      prop: 'idNum',
      minWidth: 120,
      fixed: 'left'
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname',
      minWidth: 130
    },
    {
      label: t('anchorList.countryCode'),
      prop: 'shortCountryCode',
      minWidth: 80
    },
    {
      label: t('anchorList.unionId'),
      prop: 'unionId',
      minWidth: 190
    },
    {
      label: t('anchorList.unionName'),
      prop: 'unionName',
      minWidth: 130,
      slot: 'unionName'
    },

    {
      label: t('anchorList.publicLeaderUid'),
      prop: 'unionBossIdNum',
      minWidth: 100
    },
    {
      label: t('common.remark'),
      prop: 'remark',
      minWidth: 100
    },
    {
      label: t('common.sex'),
      prop: 'sex',
      minWidth: 80
    },
    {
      label: t('common.avatar'),
      prop: 'avatar',
      slot: 'avatar',
      minWidth: 80
    },
    {
      label: t('anchorList.joinDate'),
      prop: 'createTime',
      minWidth: 180
    },
    {
      label: t('common.status'),
      prop: 'status',
      minWidth: 80,
      formatter: row =>
        row.status === 0 ? t('status.normal') : t('buttons.delete')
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
