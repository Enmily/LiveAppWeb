import dayjs from 'dayjs'

import { getPlatformName } from '@/utils/platform'
import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('payChannelManage.search.mainChannelName'),
      prop: 'channelName',
      valueType: 'select'
    },
    {
      label: t('payChannelManage.search.subChannel'),
      prop: 'subChannelName',
      valueType: 'select',
      options: []
    },
    {
      label: t('payChannelManage.search.country'),
      prop: 'countryList'
    }
  ]

  const tableColumns: TableColumnList = [
    {
      label: t('payChannelManage.table.channelId'),
      prop: 'id',
      minWidth: 80
    },
    {
      label: t('payChannelManage.table.appId'),
      prop: 'appId',
      minWidth: 100
    },
    {
      label: t('payChannelManage.table.channelName'),
      prop: 'name',
      minWidth: 150
    },
    {
      label: t('payChannelManage.table.channelImage'),
      prop: 'previewUrl',
      slot: 'channelImage',
      minWidth: 80
    },
    {
      label: t('payChannelManage.table.displayCountry'),
      prop: 'countryList',
      minWidth: 150,
      formatter: row => {
        if (row.countryList && Array.isArray(row.countryList)) {
          return row.countryList.map((item: any) => item.country).join(', ')
        }
        return ''
      }
    },
    {
      label: t('payChannelManage.table.versionLimit'),
      prop: 'versionList',
      minWidth: 120,
      formatter: row => {
        if (row.versionList && Array.isArray(row.versionList)) {
          return row.versionList
            .map((item: any) => `${item.relation}${item.version}`)
            .join(', ')
        }
        return ''
      }
    },
    {
      label: t('payChannelManage.table.channelStatus'),
      prop: 'status',
      minWidth: 80,
      formatter: row =>
        row.status === 1
          ? t('payChannelManage.status.online')
          : t('payChannelManage.status.offline')
    },
    {
      label: t('payChannelManage.table.displayPlatform'),
      prop: 'platform',
      minWidth: 150,
      formatter: row => getPlatformName(row.platform)
    },
    {
      label: t('payChannelManage.table.remark'),
      prop: 'remark',
      minWidth: 200,
      formatter: row => row.remark || '/'
    },
    {
      label: t('payChannelManage.table.operateTime'),
      prop: 'updateTime',
      minWidth: 180,
      formatter: row => {
        const formattedTime = row.updateTime
          ? dayjs(row.updateTime).format('YYYY-MM-DD HH:mm:ss')
          : ''

        return `${row.updateUser}-${formattedTime}`
      }
    },
    {
      label: t('common.operate'),
      fixed: 'right',
      slot: 'operation',
      width: 200
    }
  ]
  const subChannelTableColumns: TableColumnList = [
    {
      prop: 'name',
      label: t('payChannelManage.viewSubChannelModal.table.subChannelName'),
      align: 'center'
    },
    {
      prop: 'countryList',
      label: t('payChannelManage.viewSubChannelModal.table.onlineCountry'),
      align: 'center',
      formatter: row => {
        if (row.countryList && Array.isArray(row.countryList)) {
          return row.countryList.map((item: any) => item.country).join(', ')
        }
        return ''
      }
    },
    {
      prop: 'code',
      label: t('payChannelManage.subChannelModal.form.subChannelCode'),
      align: 'center'
    },
    {
      prop: 'previewUrl',
      label: t('payChannelManage.table.channelImage'),
      align: 'center',
      slot: 'channelImage'
    },
    {
      prop: 'status',
      label: t('payChannelManage.table.channelStatus'),
      align: 'center',
      formatter: row =>
        row.status === 1
          ? t('payChannelManage.status.online')
          : t('payChannelManage.status.offline')
    },
    {
      prop: 'operation',
      label: t('common.operate'),
      align: 'center',
      slot: 'operation'
    }
  ]

  return {
    searchColumns,
    tableColumns,
    subChannelTableColumns
  }
}
