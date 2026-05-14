import { BigRWhitelistStatus } from './types'
import { ElTag } from 'element-plus'
import dayjs from 'dayjs'
import { h } from 'vue'
import { t } from '@/plugins/i18n'

const formatTime = (val: string | null | undefined) =>
  val ? dayjs(val).format('YYYY-MM-DD HH:mm:ss') : '—'

export const getPageConfig = () => {
  const bigRWhitelistTableColumns: TableColumnList = [
    { label: '#', type: 'index', fixed: 'left', width: 60 },
    {
      label: t('bigRWhitelist.table.id'),
      prop: 'id',
      minWidth: 90
    },
    // {
    //   label: t('bigRWhitelist.table.userId'),
    //   prop: 'userId',
    //   minWidth: 160
    // },
    {
      label: t('bigRWhitelist.table.idNum'),
      prop: 'idNum',
      minWidth: 100
    },
    {
      label: t('bigRWhitelist.table.status'),
      prop: 'status',
      minWidth: 100,
      cellRenderer: ({ row }) => {
        const status = row.status as string
        const type =
          status === BigRWhitelistStatus.ACTIVE
            ? 'success'
            : status === BigRWhitelistStatus.CONSUMED
              ? 'info'
              : 'danger'
        const labelKey = `bigRWhitelist.status.${status}`
        const label = t(labelKey as 'bigRWhitelist.status.ACTIVE')

        return h(ElTag, { type, size: 'small' }, () =>
          label === labelKey ? status : label
        )
      }
    },
    {
      label: t('bigRWhitelist.table.source'),
      prop: 'source',
      minWidth: 100,
      cellRenderer: ({ row }) => {
        const key = `bigRWhitelist.source.${row.source}` as const
        const label = t(key)

        return label === key ? String(row.source) : label
      }
    },
    // {
    //   label: t('bigRWhitelist.table.rewardAmount'),
    //   prop: 'rewardAmount',
    //   minWidth: 130,
    //   cellRenderer: ({ row }) =>
    //     row.rewardAmount === null ? '—' : String(row.rewardAmount)
    // },
    {
      label: t('bigRWhitelist.table.rewardExpireDays'),
      prop: 'rewardExpireDays',
      minWidth: 110,
      cellRenderer: ({ row }) =>
        row.rewardExpireDays === null ? '—' : String(row.rewardExpireDays)
    },
    {
      label: t('bigRWhitelist.table.lastPopupTime'),
      prop: 'lastPopupTime',
      minWidth: 170,
      cellRenderer: ({ row }) => formatTime(row.lastPopupTime)
    },
    {
      label: t('bigRWhitelist.table.consumedTime'),
      prop: 'consumedTime',
      minWidth: 170,
      cellRenderer: ({ row }) => formatTime(row.consumedTime)
    },
    {
      label: t('bigRWhitelist.table.consumedOrderId'),
      prop: 'consumedOrderId',
      minWidth: 140,
      cellRenderer: ({ row }) => row.consumedOrderId ?? '—'
    },
    {
      label: t('bigRWhitelist.table.remark'),
      prop: 'remark',
      minWidth: 120,
      cellRenderer: ({ row }) => row.remark ?? '—'
    },
    {
      label: t('bigRWhitelist.table.createUser'),
      prop: 'createUser',
      minWidth: 100
    },
    {
      label: t('bigRWhitelist.table.createTime'),
      prop: 'createTime',
      minWidth: 170,
      cellRenderer: ({ row }) => formatTime(row.createTime)
    }
    // {
    //   label: t('bigRWhitelist.table.updateUser'),
    //   prop: 'updateUser',
    //   minWidth: 100
    // },
    // {
    //   label: t('bigRWhitelist.table.updateTime'),
    //   prop: 'updateTime',
    //   minWidth: 170,
    //   cellRenderer: ({ row }) => formatTime(row.updateTime)
    // }
  ]

  return { bigRWhitelistTableColumns }
}
