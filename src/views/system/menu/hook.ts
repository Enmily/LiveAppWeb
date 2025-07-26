export function useMenu() {
  const colProps = {
    xs: 24,
    sm: 12,
    md: 8,
    lg: 6,
    xl: 4
  }

  const searchColumns: SearchColumns = [
    {
      label: '菜单名称',
      prop: 'title',
      valueType: 'input',
      fieldProps: {
        placeholder: '请输入菜单名称'
      }
    }
  ]

  const getMenuType = (type: number, text = false) => {
    switch (type) {
      case 0:
        return text ? '菜单' : 'primary'
      case 1:
        return text ? '页面内' : 'info'
    }
  }
  const handleMenuType = (type: number) =>
    getMenuType(type) as 'primary' | 'info'

  const tableColumns: TableColumnList = [
    {
      label: '菜单名称',
      prop: 'title',
      headerAlign: 'center',
      align: 'left',
      minWidth: 120,
      slot: 'title'
    },
    {
      label: '菜单类型',
      prop: 'menuType',
      width: 100,
      slot: 'menuType'
    },
    {
      label: '路由路径',
      prop: 'path'
    },
    {
      label: '组件路径',
      prop: 'component',
      formatter: ({ path, component }) => component || path
    },
    {
      label: '页面内权限',
      prop: 'auths'
    },
    {
      label: '排序',
      prop: 'menuRank',
      width: 100,
      sortable: true
    },
    {
      label: '隐藏',
      prop: 'showLink',
      formatter: ({ showLink }) => (showLink ? '否' : '是'),
      width: 100
    },
    {
      label: '操作',
      fixed: 'right',
      width: 210,
      slot: 'operation'
    }
  ]

  return {
    colProps,
    searchColumns,
    tableColumns,
    getMenuType,
    handleMenuType
  }
}
