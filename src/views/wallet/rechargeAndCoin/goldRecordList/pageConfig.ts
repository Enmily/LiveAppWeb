import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

const getGoldTypeOptions = () => [
  {
    label: t('goldRecordList.goldTypeLabel.gift'),
    value: 1
  },
  {
    label: t('goldRecordList.goldTypeLabel.recharge'),
    value: 5
  },
  {
    label: t('goldRecordList.goldTypeLabel.background'),
    value: 18
  },
  {
    label: t('goldRecordList.goldTypeLabel.game'),
    value: 19
  },
  {
    label: t('goldRecordList.goldTypeLabel.rebate'),
    value: 21
  },
  {
    label: t('goldRecordList.goldTypeLabel.rechargeRefund'),
    value: 22
  },
  {
    label: t('goldRecordList.goldTypeLabel.activity'),
    value: 23
  },
  {
    label: t('goldRecordList.goldTypeLabel.voiceRoomGift'),
    value: 30
  },
  {
    label: t('goldRecordList.goldTypeLabel.voiceRoomGiftReturn'),
    value: 31
  },
  {
    label: t('goldRecordList.goldTypeLabel.integralToGold'),
    value: 90
  }
]

const getSignOptions = () => [
  {
    label: t('common.increase'),
    value: '+'
  },
  {
    label: t('common.decrease'),
    value: '-'
  }
]

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('goldRecordList.nickname'),
    prop: 'nickName'
  },
  {
    label: t('goldRecordList.userName'),
    prop: 'realName'
  },
  {
    label: t('common.mobile'),
    prop: 'mobile'
  },
  {
    label: t('common.memberID'),
    prop: 'idNum'
  },
  {
    label: t('goldRecordList.goldType'),
    prop: 'sign',
    valueType: 'select',
    fieldProps: {
      placeholder: t('common.all')
    },
    options: getSignOptions()
  },
  {
    label: t('goldRecordList.timeRange'),
    prop: 'time',
    valueType: 'date-picker',
    colProps: {
      md: 24,
      lg: 16
    },
    fieldProps: {
      type: 'datetimerange',
      valueFormat: 'YYYY-MM-DD HH:mm:ss'
    }
  },
  {
    label: t('goldRecordList.type'),
    prop: 'getType',
    valueType: 'select',
    options: getGoldTypeOptions()
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'index',
    label: '#',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('common.memberID'),
    prop: 'idNum',
    minWidth: 100
  },
  {
    label: t('goldRecordList.nickname'),
    prop: 'nickName',
    minWidth: 100
  },
  {
    label: t('common.mobile'),
    prop: 'mobile',
    minWidth: 100
  },
  {
    label: t('goldRecordList.operationTitle'),
    prop: 'title',
    minWidth: 100
  },
  {
    label: t('goldRecordList.receiveGiftIdNum'),
    prop: 'receiveGiftIdNum',
    minWidth: 120
  },
  {
    label: t('goldRecordList.type'),
    prop: 'getType',
    minWidth: 120,
    formatter: row => {
      const typeMap = optionArrayToMap(getGoldTypeOptions())

      return typeMap[row.getType] || '-'
    }
  },
  {
    label: t('goldRecordList.sign'),
    prop: 'sign',
    minWidth: 80,
    formatter: row => {
      const signMap = optionArrayToMap(getSignOptions())

      return signMap[row.sign] || '-'
    }
  },
  {
    label: t('goldRecordList.goldNum'),
    prop: 'gold',
    minWidth: 100
  },
  {
    label: t('goldRecordList.goldBalance'),
    prop: 'goldBalance',
    minWidth: 100
  },
  {
    label: t('goldRecordList.createTime'),
    prop: 'createTime',
    width: 120
  }
]
