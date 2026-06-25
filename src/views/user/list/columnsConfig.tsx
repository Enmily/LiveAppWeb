import type {
  AppSource,
  BindableAppSource,
  NewUserListTableRow
} from '@/views/user/list/types'
import { ElTag } from 'element-plus'
import { t } from '@/plugins/i18n'

export const APP_SOURCE_OPTIONS: { label: string; value: AppSource }[] = [
  { label: 'CAVA', value: 'CAVA' },
  { label: 'KITI', value: 'KITI' },
  { label: 'FAB_AIR', value: 'FAB_AIR' },
  { label: 'SPARK_AIR', value: 'SPARK_AIR' }
]

const BINDABLE_APP_SOURCE_OPTIONS: BindableAppSource[] = [
  'CAVA',
  'FAB_AIR',
  'SPARK_AIR'
]

export const isBindableAppSource = (
  appSource?: AppSource | null
): appSource is BindableAppSource =>
  Boolean(
    appSource &&
      BINDABLE_APP_SOURCE_OPTIONS.includes(appSource as BindableAppSource)
  )

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('common.mobile'),
    prop: 'req.mobile'
  },
  {
    label: t('common.userNickname'),
    prop: 'req.nickname'
  },
  {
    label: t('common.userId'),
    prop: 'req.idNum'
  },
  {
    label: t('common.longUserId'),
    prop: 'req.id'
  },
  {
    label: t('common.email'),
    prop: 'req.email'
  },
  {
    label: t('common.registerDevice'),
    prop: 'req.registerDevice'
  },
  {
    label: t('userList.bindAccount.appSource'),
    prop: 'req.appSource',
    valueType: 'select',
    options: APP_SOURCE_OPTIONS
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'selection',
    reserveSelection: true,
    align: 'left',
    fixed: 'left'
  },
  {
    type: 'index',
    label: '#',
    width: 60,
    align: 'center'
  },
  {
    label: t('common.userId'),
    prop: 'idNum',
    width: 110
  },
  {
    label: t('common.longUserId'),
    prop: 'id',
    width: 175
  },
  {
    label: t('userList.columns.nickname'),
    prop: 'nickname',
    minWidth: 150
  },
  // {
  //   label: '性别',
  //   prop: 'sex',
  //   formatter: row => (row.sex === 0 ? '女' : '男'),
  //   width: 60
  // },
  {
    label: t('userList.columns.avatar'),
    prop: 'avatar',
    slot: 'avatar',
    width: 80
  },
  // {
  //   label: t('userList.columns.region'),
  //   prop: 'regionCode'
  // },
  // {
  //   label: t('userList.columns.country'),
  //   prop: 'countryCode'
  // },
  {
    label: `${t('common.country')}/${t('common.region')}`,
    prop: 'countryCode',
    width: 200,
    formatter: (row: NewUserListTableRow) => {
      const list = [
        `${t('userList.columns.locationCountryCode')}: ${row.locationCountryCode || '-'}`,
        `${t('userList.columns.locationRegionCode')}: ${row.locationRegionCode || '-'}`,
        `${t('userList.columns.basicCountryCode')}: ${row.basicCountryCode || '-'}`,
        `${t('userList.columns.basicRegionCode')}: ${row.basicRegionCode || '-'}`
      ]

      return (
        <div>
          {list.map(item => (
            <ElTag
              type="primary"
              size="small"
            >
              {item}
            </ElTag>
          ))}
        </div>
      )
    }
  },
  // {
  //   label: t('userList.columns.locationCountryCode'),
  //   prop: 'locationCountryCode'
  // },
  // {
  //   label: t('userList.columns.locationRegionCode'),
  //   prop: 'locationRegionCode'
  // },
  // {
  //   label: t('userList.columns.basicCountryCode'),
  //   prop: 'basicCountryCode'
  // },
  // {
  //   label: t('userList.columns.basicRegionCode'),
  //   prop: 'basicRegionCode'
  // },
  // {
  //   label: 'VIP 等级',
  //   prop: 'roomVipName',
  //   formatter: row => row.roomVipName || '-',
  //   width: 80
  // },
  // {
  //   label: '注册时间',
  //   prop: 'registerTime',
  //   width: 160
  // },
  // {
  //   label: '是否在线',
  //   prop: 'onlineFlag',
  //   formatter: row => (row.onlineFlag === 0 ? '不在线' : '在线'),
  //   width: 90
  // },
  {
    label: t('userList.columns.lastLoginTime'),
    prop: 'lastLoginTime',
    minWidth: 160
  },
  {
    label: t('common.status'),
    prop: 'status',
    width: 130,
    formatter: (row, column, cellValue) => {
      const statusMap: Record<number, string> = {
        0: t('status.normal'),
        1: t('status.freeze'),
        2: t('status.logout')
      }

      return statusMap[cellValue] ?? t('buttons.delete')
    }
  },
  {
    label: t('common.operate'),
    minWidth: 200,
    fixed: 'right',
    slot: 'operation'
  }
]
