import dayjs from 'dayjs'
import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('payChannelManage.sorting.search.channelName'),
      prop: 'channelName',
      valueType: 'select',
      slot: 'channelName'
    },
    {
      label: t('payChannelManage.sorting.search.country'),
      prop: 'countryList'
    }
  ]

  const tableColumns: TableColumnList = [
    {
      label: t('payChannelManage.sorting.table.country'),
      prop: 'country'
    },
    {
      label: t('payChannelManage.sorting.table.operator'),
      prop: 'updateUser'
    },
    {
      label: t('payChannelManage.sorting.table.operateTime'),
      prop: 'updateTime',
      formatter: row => {
        if (!row.updateTime) {
          return ''
        }
        return dayjs(row.updateTime).format('YYYY-MM-DD HH:mm:ss')
      }
    },
    {
      label: t('payChannelManage.sorting.table.sortingDetails'),
      prop: 'sortList',
      width: 300,
      slot: 'sortingDetails'
    },
    {
      label: t('payChannelManage.sorting.table.operation'),
      fixed: 'right',
      slot: 'operation',
      width: 100
    }
  ]

  // 排序列表表格列配置
  const sortingListColumns: TableColumnList = [
    {
      prop: 'sort',
      label: t('payChannelManage.sorting.sortingList.order'),
      width: 80,
      align: 'center'
    },
    {
      prop: 'payChannelId',
      label: t('payChannelManage.sorting.sortingList.channelName'),
      align: 'center',
      slot: 'channelName'
    }
  ]

  return {
    searchColumns,
    tableColumns,
    sortingListColumns
  }
}
