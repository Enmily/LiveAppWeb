import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const typeOptions = [
    {
      label: t('beautyList.typeOption.filter'),
      value: 0
    },
    {
      label: t('beautyList.typeOption.beauty'),
      value: 1
    },
    {
      label: t('beautyList.typeOption.sticker'),
      value: 2
    },
    {
      label: t('beautyList.typeOption.makeup'),
      value: 4
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('beautyList.beautyListSearch.tagName'),
      prop: 'tagName'
    },
    {
      label: t('beautyList.beautyListSearch.type'),
      prop: 'type',
      valueType: 'select',
      options: typeOptions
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
          prop: 'tagNameEn',
          width: 120
        },
        {
          label: t('beautyList.beautyListColumn.tr'),
          prop: 'tagNameTr',
          width: 100
        },
        {
          label: t('beautyList.beautyListColumn.ar'),
          prop: 'tagNameAr',
          width: 100
        },
        {
          label: t('beautyList.beautyListColumn.ru'),
          prop: 'tagNameRu',
          width: 100
        }
      ]
    },
    {
      label: t('beautyList.beautyListSearch.type'),
      prop: 'type',
      minWidth: 100,
      slot: 'typeSlot'
    },
    {
      label: t('beautyList.beautyListColumn.tabOrder'),
      prop: 'sort',
      width: 90
    },
    {
      label: t('common.remark'),
      prop: 'remark',
      width: 150
    },
    {
      label: t('beautyList.beautyListColumn.updateBy'),
      prop: 'updateBy'
    },
    {
      label: t('beautyList.beautyListColumn.updateTime'),
      prop: 'updateAt'
    },
    {
      label: t('common.operate'),
      prop: 'operation',
      slot: 'operation',
      fixed: 'right',
      minWidth: 80
    }
  ]

  return {
    searchColumns,
    tableColumns,
    typeOptions
  }
}
