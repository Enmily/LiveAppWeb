import {
  FilterConditionRelation,
  FilterRefreshMode,
  FilterStatus
} from './types'
import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('whiteListCenter.filter.search.filterId'),
      prop: 'filterId',
      valueType: 'input',
      fieldProps: {
        placeholder: t('whiteListCenter.filter.search.placeholders.filterId'),
        clearable: true
      }
    },
    {
      label: t('whiteListCenter.filter.search.filterName'),
      prop: 'filterName',
      valueType: 'input',
      fieldProps: {
        placeholder: t('whiteListCenter.filter.search.placeholders.filterName'),
        clearable: true
      }
    }
  ]

  const filterTableColumns: TableColumnList = [
    {
      label: t('whiteListCenter.filter.table.filterId'),
      prop: 'filterId',
      minWidth: 100
    },
    {
      label: t('whiteListCenter.filter.table.filterName'),
      prop: 'filterName',
      minWidth: 140
    },
    {
      label: t('whiteListCenter.filter.table.platform'),
      prop: 'platform',
      minWidth: 120,
      formatter: ({ platform }) => {
        if (!platform) {
          return t('whiteListCenter.filter.platform.ALL')
        }
        if (platform === 'IOS') {
          return t('whiteListCenter.filter.platform.IOS')
        }
        if (platform === 'ANDROID') {
          return t('whiteListCenter.filter.platform.ANDROID')
        }
        return platform
      }
    },
    {
      label: t('whiteListCenter.filter.table.countryCode'),
      prop: 'countryCode',
      minWidth: 120,
      formatter: ({ countryCode }) => countryCode || '-'
    },
    {
      label: t('whiteListCenter.filter.table.conditionRelation'),
      prop: 'conditionRelation',
      minWidth: 130,
      formatter: ({ conditionRelation }) =>
        conditionRelation === FilterConditionRelation.ANY
          ? t('whiteListCenter.filter.conditionRelation.ANY')
          : t('whiteListCenter.filter.conditionRelation.ALL')
    },
    {
      label: t('whiteListCenter.filter.table.refreshMode'),
      prop: 'refreshMode',
      minWidth: 110,
      formatter: ({ refreshMode }) => {
        if (refreshMode === FilterRefreshMode.MONTHLY) {
          return t('whiteListCenter.filter.refreshMode.MONTHLY')
        }
        return t('whiteListCenter.filter.refreshMode.DAILY')
      }
    },
    {
      label: t('whiteListCenter.filter.table.status'),
      prop: 'status',
      minWidth: 90,
      slot: 'status'
    },
    {
      label: t('whiteListCenter.filter.table.operator'),
      prop: 'operator',
      minWidth: 100
    },
    {
      label: t('whiteListCenter.filter.table.createTime'),
      prop: 'createTime',
      minWidth: 170
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      fixed: 'right',
      width: 160
    }
  ]

  return { searchColumns, filterTableColumns }
}
