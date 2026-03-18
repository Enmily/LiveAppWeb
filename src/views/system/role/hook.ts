import { t } from '@/plugins/i18n'
import { useConstants } from '../constants'

export function useRole() {
  // const { STATUS_OPTIONS, regionMap } = useConstants()
  const { regionMap } = useConstants()
  const colProps = {
    sm: 12,
    md: 8,
    lg: 6
  }
  const treeProps = {
    value: 'id',
    label: 'title',
    children: 'children'
  }
  const searchColumns: SearchColumns = [
    {
      label: t('field.roleKey'),
      prop: 'roleKey',
      valueType: 'input'
    },
    {
      label: t('field.roleName'),
      prop: 'roleName',
      valueType: 'input'
    }
    // {
    //   label: t('common.status'),
    //   prop: 'status',
    //   valueType: 'select',
    //   options: STATUS_OPTIONS
    // }
  ]
  const tableColumns: TableColumnList = [
    {
      label: '#',
      type: 'index',
      width: 80
    },
    {
      label: t('field.roleKey'),
      prop: 'roleKey',
      sortable: true
    },
    {
      label: t('field.roleName'),
      prop: 'roleName'
    },
    {
      label: t('system.role.sort'),
      prop: 'roleSort',
      sortable: true
    },
    {
      label: t('common.permissions'),
      prop: 'permissions',
      minWidth: 150,
      slot: 'permissions'
    },
    // {
    //   label: t('common.regions'),
    //   prop: 'regions',
    //   minWidth: 150,
    //   slot: 'regions'
    // },
    // {
    //   label: t('common.status'),
    //   prop: 'status',
    //   minWidth: 90,
    //   slot: 'status'
    // },
    // {
    //   label: '创建时间',
    //   prop: 'createTime',
    //   minWidth: 160,
    //   formatter: ({ createTime }) =>
    //     dayjs(createTime).format('YYYY-MM-DD HH:mm:ss')
    // },
    {
      label: t('common.operate'),
      fixed: 'right',
      width: 240,
      slot: 'operation'
    }
  ]

  return {
    colProps,
    treeProps,
    searchColumns,
    tableColumns,
    regionMap
  }
}
