export const searchColumns: SearchColumns = [
  {
    label: '手机号',
    prop: 'mobile',
    valueType: 'copy',
    fieldProps: {
      placeholder: '请输入手机号'
    }
  },
  {
    label: '用户昵称',
    prop: 'nickname',
    valueType: 'copy',
    fieldProps: {
      placeholder: '请输入用户昵称'
    }
  },
  {
    label: '会员 ID',
    prop: 'idNum',
    valueType: 'copy',
    fieldProps: {
      placeholder: '请输入会员 ID'
    }
  },
  {
    label: '用户 ID',
    prop: 'id',
    valueType: 'copy',
    fieldProps: {
      placeholder: '请输入用户 ID'
    }
  },
  {
    label: '性别',
    prop: 'sex',
    valueType: 'select',
    fieldProps: {
      placeholder: '请选择性别'
    },
    options: [
      {
        label: '女',
        value: '0',
        color: 'red'
      },
      {
        label: '男',
        value: '1',
        color: 'blue'
      }
    ]
  },
  {
    label: '注册时间',
    prop: 'endTime',
    valueType: 'date-picker',
    fieldProps: {
      type: 'daterange',
      startPlaceholder: '注册开始时间',
      endPlaceholder: '注册结束时间',
      valueFormat: 'YYYY-MM-DD'
    }
  },
  {
    label: '状态',
    prop: 'status',
    valueType: 'select',
    fieldProps: {
      placeholder: '请选择状态'
    },
    options: [
      {
        label: '正常',
        value: '0'
      },
      {
        label: '冻结',
        value: '1'
      },
      {
        label: '注销',
        value: '2'
      }
    ]
  },
  {
    label: '年龄区间',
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
    align: 'center'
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
