import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const typeOptions = [
    {
      label: t('common.all'),
      value: ''
    },
    {
      label: t('beautyList.typeOption.filter'),
      value: '0'
    },
    {
      label: t('beautyList.typeOption.beauty'),
      value: '1'
    },
    {
      label: t('beautyList.typeOption.sticker'),
      value: '2'
    },
    {
      label: t('beautyList.typeOption.makeup'),
      value: '4'
    }
  ]

  const useFlagOptions = [
    {
      label: t('common.all'),
      value: ''
    },
    {
      label: t('beautyList.useFlagOption.use'),
      value: 1
    },
    {
      label: t('beautyList.useFlagOption.notUse'),
      value: 0
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('beautyList.beautyListSearch.tagName'),
      prop: 'tagName'
    },
    {
      label: t('beautyList.beautyListSearch.resourceName'),
      prop: 'resourceName'
    },
    {
      label: t('beautyList.beautyListSearch.type'),
      prop: 'type',
      valueType: 'select',
      options: typeOptions
    },
    {
      label: t('beautyList.beautyListSearch.useFlag'),
      prop: 'useFlag',
      valueType: 'select',
      options: useFlagOptions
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
      label: t('beautyList.beautyListColumn.tabName'),
      children: [
        {
          label: t('beautyList.beautyListColumn.en'),
          prop: 'tabEn',
          minWidth: 120
        },
        {
          label: t('beautyList.beautyListColumn.tr'),
          prop: 'tabTr',
          minWidth: 100
        },
        {
          label: t('beautyList.beautyListColumn.ar'),
          prop: 'tabAr',
          minWidth: 100
        },
        {
          label: t('beautyList.beautyListColumn.ru'),
          prop: 'tabRu',
          minWidth: 100
        }
      ]
    },
    {
      label: t('beautyList.beautyListColumn.resourceName'),
      children: [
        {
          label: t('beautyList.beautyListColumn.en'),
          prop: 'resourceEn',
          minWidth: 120
        },
        {
          label: t('beautyList.beautyListColumn.tr'),
          prop: 'resourceTr',
          minWidth: 100
        },
        {
          label: t('beautyList.beautyListColumn.ar'),
          prop: 'resourceAr',
          minWidth: 100
        },
        {
          label: t('beautyList.beautyListColumn.ru'),
          prop: 'resourceRu',
          minWidth: 100
        }
      ]
    },
    {
      label: t('beautyList.beautyListColumn.type'),
      prop: 'type',
      minWidth: 120,
      slot: 'typeSlot'
    },
    {
      label: t('beautyList.beautyListColumn.showOrder'),
      children: [
        {
          label: t('beautyList.beautyListColumn.tabOrder'),
          prop: 'sort',
          minWidth: 90
        },
        {
          label: t('beautyList.beautyListColumn.resourceOrder'),
          prop: 'resourceSort',
          minWidth: 90
        }
      ]
    },
    {
      label: t('beautyList.beautyListColumn.materialFile'),
      children: [
        {
          label: t('beautyList.beautyListColumn.materialPackage'),
          prop: 'fileUrl',
          minWidth: 120,
          slot: 'fileUrlSlot'
        },
        {
          label: t('beautyList.beautyListColumn.icon'),
          prop: 'fileIconUrl',
          minWidth: 120,
          slot: 'fileIconUrlSlot'
        }
      ]
    },
    {
      label: t('beautyList.beautyListColumn.useStatus'),
      prop: 'useFlag',
      width: 90,
      slot: 'useFlagSlot'
    },
    {
      label: t('common.remark'),
      prop: 'remark',
      minWidth: 150
    },
    {
      label: t('beautyList.beautyListColumn.updateInfo'),
      children: [
        {
          label: t('beautyList.beautyListColumn.updateTime'),
          prop: 'updateAt',
          width: 150
        },
        {
          label: t('beautyList.beautyListColumn.operator'),
          prop: 'updateBy',
          width: 100
        }
      ]
    },
    {
      label: t('common.operate'),
      prop: 'operation',
      slot: 'operation',
      fixed: 'right',
      width: 80
    }
  ]

  return {
    searchColumns,
    tableColumns,
    typeOptions
  }
}
