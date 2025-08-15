import { t } from '@/plugins/i18n'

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

export const tableColumns: TableColumnList = [
  {
    type: 'selection',
    reserveSelection: true,
    align: 'left',
    fixed: 'left'
  },
  {
    type: 'index',
    label: '序号',
    width: 60,
    align: 'center',
    fixed: 'left'
  },
  {
    label: '会员 ID',
    prop: 'idNum',
    fixed: 'left'
  },
  {
    label: '用户 ID',
    prop: 'id',
    minWidth: 160
  },
  {
    label: '用户昵称',
    prop: 'nickname',
    width: 90
  },
  {
    label: '性别',
    prop: 'sex',
    formatter: row => (row.sex === 0 ? '女' : '男'),
    width: 60
  },
  {
    label: '头像',
    prop: 'avatar',
    slot: 'avatar',
    width: 70
  },
  {
    label: 'VIP 等级',
    prop: 'roomVipName',
    formatter: row => row.roomVipName || '-',
    width: 80
  },
  {
    label: '注册时间',
    prop: 'registerTime',
    width: 160
  },
  {
    label: '是否在线',
    prop: 'onlineFlag',
    formatter: row => (row.onlineFlag === 0 ? '不在线' : '在线'),
    width: 90
  },
  {
    label: '最后登录时间',
    prop: 'lastLoginTime',
    width: 160
  },
  {
    label: '状态',
    prop: 'status',
    formatter: (row, column, cellValue) => {
      const statusMap: Record<number, string> = {
        0: '正常',
        1: '冻结',
        2: '注销'
      }

      return statusMap[cellValue] ?? '删除'
    }
  },
  {
    label: '操作',
    width: 160,
    fixed: 'right',
    slot: 'operation'
  }
]
