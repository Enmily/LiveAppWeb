import { t } from '@/plugins/i18n'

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
    label: t('common.memberID'),
    prop: 'req.idNum'
  },
  {
    label: t('common.userId'),
    prop: 'req.id'
  },
  {
    label: t('common.email'),
    prop: 'req.email'
  },
  {
    label: t('common.registerDevice'),
    prop: 'req.registerDevice'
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
    label: t('userList.columns.index'),
    width: 60,
    align: 'center',
    fixed: 'left'
  },
  {
    label: t('userList.columns.memberId'),
    prop: 'idNum',
    fixed: 'left'
  },
  {
    label: t('userList.columns.userId'),
    prop: 'id',
    minWidth: 160
  },
  {
    label: t('userList.columns.nickname'),
    prop: 'nickname',
    width: 90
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
    width: 70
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
    label: t('userList.columns.locationCountryCode'),
    prop: 'locationCountryCode'
  },
  {
    label: t('userList.columns.locationRegionCode'),
    prop: 'locationRegionCode'
  },
  {
    label: t('userList.columns.basicCountryCode'),
    prop: 'basicCountryCode'
  },
  {
    label: t('userList.columns.basicRegionCode'),
    prop: 'basicRegionCode'
  },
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
    width: 160
  },
  {
    label: t('common.status'),
    prop: 'status',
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
    width: 160,
    fixed: 'right',
    slot: 'operation'
  }
]
