import { t } from '@/plugins/i18n'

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
      label: t('system.menu.name'),
      prop: 'title',
      valueType: 'input',
      fieldProps: {
        placeholder: t('system.menu.namePlaceholder')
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
      label: t('system.menu.name'),
      prop: 'title',
      headerAlign: 'center',
      align: 'left',
      minWidth: 120,
      slot: 'title'
    },
    {
      label: t('system.menu.type'),
      prop: 'menuType',
      width: 100,
      slot: 'menuType'
    },
    {
      label: t('system.menu.routePath'),
      prop: 'path'
    },
    {
      label: t('system.menu.componentPath'),
      prop: 'component',
      formatter: ({ path, component }) => component || path
    },
    {
      label: t('system.menu.innerAuth'),
      prop: 'auths'
    },
    {
      label: t('field.sorting'),
      prop: 'menuRank',
      width: 100,
      sortable: true
    },
    {
      label: t('system.menu.hide'),
      prop: 'showLink',
      formatter: ({ showLink }) => (showLink ? '否' : '是'),
      width: 100
    },
    {
      label: t('common.operate'),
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
