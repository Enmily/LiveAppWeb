import dayjs from 'dayjs'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

const getStatusOptions = () => [
  { label: t('status.normal'), value: 0 },
  { label: t('status.freeze'), value: 1 },
  { label: t('status.logout'), value: 2 }
]

export const getUserColumns = () => {
  const userTableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 60,
      fixed: 'left'
    },
    {
      label: t('common.memberID'),
      prop: 'idNum',
      fixed: 'left',
      width: 120
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname',
      minWidth: 160
    },
    {
      label: t('common.sex'),
      prop: 'sex',
      formatter: row => (row.sex === 0 ? t('common.female') : t('common.male')),
      width: 60
    },
    {
      label: 'Whatsapp',
      prop: 'mobile',
      width: 140
    },
    {
      label: t('common.avatar'),
      prop: 'avatar',
      slot: 'avatar',
      width: 70
    },
    {
      label: t('common.birthday'),
      prop: 'birthday',
      width: 120,
      formatter: row => {
        if (row.birthday) {
          return dayjs(row.birthday).format('YYYY-MM-DD')
        }
        return '-'
      }
    },
    {
      label: t('common.gold'),
      prop: 'gold',
      width: 100
    },
    {
      label: t('common.credits'),
      prop: 'goldBean',
      width: 100
    },
    {
      label: t('common.status'),
      prop: 'status',
      formatter: (row, column, cellValue) => {
        const statusMap = optionArrayToMap(getStatusOptions())

        return statusMap[cellValue] ?? t('wallet.goldMerchantManageList.delete')
      },
      width: 80
    }
  ]

  return userTableColumns
}

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('common.mobile'),
    prop: 'mobile',
    valueType: 'copy'
  },
  {
    label: t('common.userNickname'),
    prop: 'nickname',
    valueType: 'copy'
  },
  {
    label: t('common.memberID'),
    prop: 'idNum',
    valueType: 'copy'
  },
  {
    label: t('common.userId'),
    prop: 'id',
    valueType: 'copy'
  },
  {
    label: t('common.sex'),
    prop: 'sex',
    valueType: 'select',
    fieldProps: {
      placeholder: '请选择性别'
    },
    options: [
      {
        label: t('common.female'),
        value: '0',
        color: 'red'
      },
      {
        label: t('common.male'),
        value: '1',
        color: 'blue'
      }
    ]
  },
  {
    label: t('common.registerTime'),
    prop: 'endTime',
    valueType: 'date-picker',
    fieldProps: {
      type: 'daterange',
      valueFormat: 'YYYY-MM-DD'
    }
  },
  {
    label: t('common.status'),
    prop: 'status',
    valueType: 'select',
    options: [
      {
        label: t('status.normal'),
        value: '0'
      },
      {
        label: t('status.freeze'),
        value: '1'
      },
      {
        label: t('status.logout'),
        value: '2'
      }
    ]
  },
  {
    label: t('common.ageRange'),
    prop: 'ageRange'
  }
]
