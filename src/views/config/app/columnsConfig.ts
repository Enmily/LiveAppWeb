export const searchColumns: SearchColumns = [
  {
    label: '配置名',
    prop: 'configName',
    valueType: 'copy',
    fieldProps: {
      placeholder: '请输入配置名'
    }
  },
  {
    label: '配置描述',
    prop: 'configDesc',
    valueType: 'copy',
    fieldProps: {
      placeholder: '请输入描述'
    }
  },
  {
    label: '值',
    prop: 'configValue',
    valueType: 'copy',
    fieldProps: {
      placeholder: '请输入值'
    }
  }
]

export const tableColumns: TableColumnList = [
  {
    label: '#',
    type: 'index',
    width: 100
  },
  {
    label: '配置名',
    prop: 'configName',
    sortable: true
  },
  {
    label: '描述',
    prop: 'description'
  },
  {
    label: '值',
    prop: 'value',
    width: 500,
    showOverflowTooltip: true,
    slot: 'value'
  },
  // {
  //   label: '值（TR）',
  //   prop: 'valueTr',
  //   width: 150,
  //   showOverflowTooltip: true
  // },
  // {
  //   label: '值（AR）',
  //   prop: 'valueAr',
  //   width: 150,
  //   showOverflowTooltip: true
  // },
  {
    label: '操作',
    prop: 'operation',
    slot: 'operation',
    width: 200,
    fixed: 'right'
  }
]
