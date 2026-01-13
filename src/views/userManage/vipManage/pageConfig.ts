import { t } from '@/plugins/i18n'

// SVIP等级枚举
export enum VipLevel {
  SVIP = 1,
  SVIP1 = 2,
  SVIP2 = 3,
  SVIP3 = 4,
  SVIP4 = 5,
  SVIP5 = 6
}

// SVIP等级选项
export const SVP_LEVEL_OPTIONS = [
  { value: VipLevel.SVIP, label: 'SVIP' },
  { value: VipLevel.SVIP1, label: 'SVIP1' },
  { value: VipLevel.SVIP2, label: 'SVIP2' },
  { value: VipLevel.SVIP3, label: 'SVIP3' },
  { value: VipLevel.SVIP4, label: 'SVIP4' },
  { value: VipLevel.SVIP5, label: 'SVIP5' }
]

// 推广类型枚举
export enum PromotionType {
  ALL = -1,
  AUTO = 0,
  MANUAL = 1
}

// 性别枚举
export enum Sex {
  FEMALE = 0,
  MALE = 1
}

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('vipManage.search.idNum'),
      prop: 'idNum',
      valueType: 'copy',
      fieldProps: { placeholder: t('vipManage.placeholders.idNum') }
    },
    {
      label: t('vipManage.search.nickname'),
      prop: 'nickname',
      valueType: 'copy',
      fieldProps: { placeholder: t('vipManage.placeholders.nickname') }
    },
    {
      label: t('vipManage.search.unionId'),
      prop: 'unionId',
      valueType: 'select',
      fieldProps: { placeholder: t('vipManage.placeholders.unionId') },
      options: []
    },
    {
      label: t('vipManage.search.vipLevel'),
      prop: 'vipLevel',
      valueType: 'select',
      fieldProps: { placeholder: t('vipManage.placeholders.vipLevel') },
      options: SVP_LEVEL_OPTIONS
    },
    {
      label: t('vipManage.search.promotionType'),
      prop: 'promotionType',
      valueType: 'select',
      fieldProps: { placeholder: t('vipManage.placeholders.promotionType') },
      options: [
        { value: PromotionType.ALL, label: 'all' },
        { value: PromotionType.AUTO, label: t('vipManage.promotionType.auto') },
        {
          value: PromotionType.MANUAL,
          label: t('vipManage.promotionType.manual')
        }
      ]
    },
    {
      label: t('vipManage.search.country'),
      prop: 'country'
    },
    // {
    //   label: t('vipManage.search.registerTime'),
    //   prop: 'registerTime',
    //   valueType: 'date-picker',
    //   colProps: {
    //     md: 24,
    //     lg: 12
    //   },
    //   fieldProps: {
    //     type: 'datetimerange',
    //     valueFormat: 'YYYY-MM-DD HH:mm:ss',
    //     placeholder: t('vipManage.placeholders.registerTime')
    //   }
    // },
    {
      label: t('vipManage.search.svipEffectiveTime'),
      prop: 'svipStartTime',
      valueType: 'date-picker',
      colProps: {
        md: 16,
        lg: 12
      },
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
        endPlaceholder: t('common.endTime'),
        startPlaceholder: t('common.startTime')
      }
    },
    {
      label: t('vipManage.search.svipEffectiveStatus'),
      prop: 'svipEffectiveStatus',
      valueType: 'select',
      options: [
        { value: true, label: t('common.yes') },
        { value: false, label: t('common.no') }
      ]
    },
    {
      label: t('vipManage.search.whatsapp'),
      prop: 'whatsapp'
    }
  ]

  const tableColumns: TableColumnList = [
    {
      type: 'index',
      label: t('vipManage.table.serialNumber'),
      fixed: 'left',
      width: 100
    },
    {
      label: t('vipManage.table.userId'),
      prop: 'idNum',
      fixed: 'left'
    },
    {
      label: t('vipManage.table.whatsapp'),
      prop: 'latestSvipUserInfo.whatsapp',
      formatter: row => row.latestSvipUserInfo?.whatsapp || '-',
      width: 120
    },
    { label: t('vipManage.table.nickname'), prop: 'nickname' },
    {
      label: t('vipManage.userTable.sex'),
      prop: 'sex',
      formatter: row => {
        if (row.sex === Sex.FEMALE) {
          return t('vipManage.userTable.female')
        }
        if (row.sex === Sex.MALE) {
          return t('vipManage.userTable.male')
        }
        return ''
      }
    },
    { label: t('vipManage.table.country'), prop: 'shortCountryCode' },
    { label: t('vipManage.table.unionName'), prop: 'unionName' },
    {
      label: t('vipManage.table.vipLevel'),
      prop: 'vipLevel',
      formatter: row =>
        SVP_LEVEL_OPTIONS.find(item => item.value === row.vipLevel)?.label
    },
    {
      label: t('vipManage.table.svipPointBalance'),
      prop: 'svipPointBalance',
      formatter: row => row.svipPointBalance?.toFixed(2) || '0'
    },
    {
      label: t('vipManage.table.svipStartTime'),
      minWidth: 120,
      formatter: row => {
        const startTime = row.svipStartTime || ''
        const endTime = row.svipEndTime || ''

        return `${startTime}-${endTime}`
      }
    },
    {
      label: t('vipManage.table.svipEffectiveStatus'),
      prop: 'status',
      formatter: row =>
        row.svipEffectiveStatus ? t('common.yes') : t('common.no')
    },
    {
      label: t('vipManage.table.promotionType'),
      prop: 'promotionType',
      formatter: row => {
        if (row.promotionType === PromotionType.AUTO) {
          return t('vipManage.promotionType.auto')
        }
        if (row.promotionType === PromotionType.MANUAL) {
          return t('vipManage.promotionType.manual')
        }
        return ''
      }
    },
    {
      label: t('vipManage.table.interveneEndTime'),
      prop: 'interveneEndTime',
      formatter: row => {
        const startTime = row.interveneStartTime || ''
        const endTime = row.interveneEndTime || ''

        return `${startTime}-${endTime}`
      }
    },
    {
      label: t('vipManage.table.status'),
      prop: 'status',
      formatter: row => {
        if (row.status === 1) {
          return t('status.effective')
        }
        return t('status.expired')
      }
    },
    {
      label: t('vipManage.table.updateBy'),
      prop: 'updateBy',
      formatter: row =>
        row.updateBy === null || row.promotionType === 0
          ? 'sysmain'
          : row.updateBy
    },
    { label: t('vipManage.table.remake'), prop: 'remake' },
    {
      label: t('vipManage.table.info'),
      prop: 'latestSvipUserInfo.externalIdentity',
      slot: 'info',
      minWidth: 160
    },
    {
      label: t('vipManage.table.screenshots'),
      prop: 'latestSvipUserInfo.screenshots',
      slot: 'screenshots',
      minWidth: 180
    },
    {
      label: t('vipManage.table.operation'),
      fixed: 'right',
      slot: 'operation',
      minWidth: 200
    }
  ]

  const userTableColumns: TableColumnList = [
    { label: '#', type: 'index', width: 60 },
    { label: t('vipManage.userTable.memberId'), prop: 'idNum' },
    { label: t('vipManage.userTable.nickname'), prop: 'nickname' },
    {
      label: t('vipManage.userTable.sex'),
      prop: 'sex',
      formatter: (_row, _col, val) => {
        if (Number(val) === Sex.FEMALE) {
          return t('vipManage.userTable.female')
        }
        if (Number(val) === Sex.MALE) {
          return t('vipManage.userTable.male')
        }
        return ''
      }
    },
    { label: t('vipManage.userTable.mobile'), prop: 'mobile' },
    {
      label: t('vipManage.userTable.avatar'),
      prop: 'avatar',
      slot: 'avatar',
      width: 70
    },
    {
      label: t('vipManage.userTable.birthday'),
      prop: 'birthday',
      formatter: (_row, _col, val) => {
        if (val !== null && val !== '') {
          return val.substring(0, 10)
        }
        return ''
      }
    },
    { label: t('vipManage.userTable.gold'), prop: 'gold' },
    { label: t('vipManage.userTable.goldBean'), prop: 'goldBean' }
  ]

  const userSearchColumns: SearchColumns = [
    {
      label: t('vipManage.userSearch.mobile'),
      prop: 'mobile',
      valueType: 'copy',
      fieldProps: { placeholder: t('vipManage.userSearch.placeholders.mobile') }
    },
    {
      label: t('vipManage.userSearch.nickname'),
      prop: 'nickname',
      valueType: 'copy',
      fieldProps: {
        placeholder: t('vipManage.userSearch.placeholders.nickname')
      }
    },
    {
      label: t('vipManage.userSearch.idNum'),
      prop: 'idNum',
      valueType: 'copy',
      fieldProps: { placeholder: t('vipManage.userSearch.placeholders.idNum') }
    },
    {
      label: t('vipManage.userSearch.sex'),
      prop: 'sex',
      valueType: 'select',
      fieldProps: { placeholder: t('vipManage.userSearch.placeholders.sex') },
      options: [
        { value: '0', label: t('vipManage.userTable.female') },
        { value: '1', label: t('vipManage.userTable.male') }
      ]
    }
  ]

  return {
    searchColumns,
    userSearchColumns,
    tableColumns,
    userTableColumns
  }
}
