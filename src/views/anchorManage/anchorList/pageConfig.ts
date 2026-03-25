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
      label: t('anchorList.isPublic'),
      prop: 'unionFlag',
      valueType: 'select',
      options: [
        {
          label: t('anchorList.hasUnion'),
          value: 1
        },
        {
          label: t('anchorList.noUnion'),
          value: 0
        }
      ]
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
      label: t('anchorList.createTime'),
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
      label: t('common.region'),
      hasLabel: false,
      prop: 'region'
    }
  ]

  const tableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 50,
      fixed: 'left'
    },
    {
      label: t('common.userId'),
      prop: 'idNum',
      minWidth: 80,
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
      prop: 'unionId'
    },
    {
      label: t('anchorList.unionName'),
      prop: 'unionName',
      slot: 'unionName'
    },

    {
      label: t('anchorList.publicLeaderUid'),
      prop: 'unionBossIdNum'
    },
    {
      label: t('common.remark'),
      prop: 'remark'
    },
    {
      label: t('common.sex'),
      prop: 'sex'
    },
    {
      label: t('common.avatar'),
      prop: 'avatar',
      slot: 'avatar'
    },
    {
      label: t('anchorList.createTime'),
      prop: 'createTime'
    },
    {
      label: t('anchorList.joinUnionDate'),
      prop: 'joinUnionDate'
    },
    {
      label: t('common.status'),
      prop: 'status',
      formatter: row =>
        row.status === 0 ? t('status.normal') : t('buttons.delete')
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
