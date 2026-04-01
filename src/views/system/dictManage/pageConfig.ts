import type { DictItemSearchParams, DictSearchParams } from './types'
import { ConfigStatus } from '@/constants/common'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

/** 字典列表搜索参数 */
export const dictSearchParams = ref<DictSearchParams>({})

/** 字典项列表搜索参数 */
export const dictItemSearchParams = ref<DictItemSearchParams>({})

/** 字典列表 */
export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('dictManage.userSearch.dictName'),
      prop: 'dictName',
      fieldProps: {
        placeholder: t('placeholder.dictName')
      }
    },
    {
      label: t('dictManage.userSearch.dictCode'),
      prop: 'dictCode',
      fieldProps: {
        placeholder: t('placeholder.dictCode')
      }
    }
  ]

  const tableColumns: TableColumnList = [
    {
      label: '#',
      type: 'index',
      width: 55
    },
    {
      label: t('dictManage.table.id'),
      prop: 'id',
      minWidth: 80
    },
    {
      label: t('dictManage.table.dictName'),
      prop: 'dictName',
      minWidth: 150
    },
    {
      label: t('dictManage.table.dictCode'),
      prop: 'dictCode',
      minWidth: 150
    },
    {
      label: t('dictManage.table.description'),
      prop: 'description',
      minWidth: 200
    },
    {
      label: t('common.operate'),
      width: 220,
      slot: 'operation',
      fixed: 'right'
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}

/** 字典项列表 */
export const getDictItemPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('dictManage.userSearch.itemText'),
      prop: 'itemText',
      fieldProps: {
        placeholder: t('placeholder.name')
      }
    },
    {
      label: t('dictManage.userSearch.itemTextEn'),
      prop: 'itemTextEn',
      fieldProps: {
        placeholder: t('placeholder.nameEn')
      }
    },
    {
      label: t('dictManage.userSearch.itemTextTr'),
      prop: 'itemTextTr',
      fieldProps: {
        placeholder: t('placeholder.nameTr')
      }
    },
    {
      label: t('common.status'),
      prop: 'status',
      fieldProps: {
        placeholder: t('placeholder.status')
      },
      valueType: 'select',
      options: [
        {
          label: t('status.enabled'),
          value: ConfigStatus.ON
        },
        {
          label: t('status.disabled'),
          value: ConfigStatus.OFF
        }
      ]
    }
  ]

  const tableColumns: TableColumnList = [
    {
      label: t('dictManage.table.itemText'),
      prop: 'itemText',
      minWidth: 120
    },
    {
      label: t('dictManage.table.itemTextEn'),
      prop: 'itemTextEn',
      minWidth: 120
    },
    {
      label: t('dictManage.table.itemTextTr'),
      prop: 'itemTextTr',
      minWidth: 120
    },
    {
      label: t('dictManage.table.itemValue'),
      prop: 'itemValue',
      minWidth: 300
    },
    {
      label: t('common.operate'),
      width: 220,
      slot: 'operation',
      fixed: 'right'
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}

/** 字典回收站列表 */
export const getDictRecycleBinPageConfig = () => {
  const tableColumns: TableColumnList = [
    {
      label: '#',
      type: 'index',
      width: 55
    },
    {
      label: t('dictManage.table.dictName'),
      prop: 'dictName',
      minWidth: 150
    },
    {
      label: t('dictManage.table.dictCode'),
      prop: 'dictCode',
      minWidth: 150
    },
    {
      label: t('dictManage.table.description'),
      prop: 'description',
      minWidth: 200
    },
    {
      label: t('common.operate'),
      width: 200,
      slot: 'operation',
      fixed: 'right'
    }
  ]

  return {
    tableColumns
  }
}
