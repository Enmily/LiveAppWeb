import { MerchantTypeEnum } from './types'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

const statusOptions = () => [
  { label: t('status.normal'), value: 0 },
  { label: t('status.freeze'), value: 1 }
]

const merchantTypeOptions = () => [
  {
    label: t('wallet.goldMerchantManageList.level1Merchant'),
    value: MerchantTypeEnum.FIRST
  },
  {
    label: t('wallet.goldMerchantManageList.level2Merchant'),
    value: MerchantTypeEnum.SECOND
  }
]

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('common.certificationTime'),
    prop: 'endTime',
    valueType: 'date-picker',
    fieldProps: {
      type: 'daterange',
      valueFormat: 'YYYY-MM-DD HH:mm:ss'
    }
  },
  {
    label: t('common.merchantId'),
    prop: 'idNum'
  },
  {
    label: t('common.userNickname'),
    prop: 'nickName'
  },
  {
    label: t('common.merchantType'),
    prop: 'merchantType',
    valueType: 'select',
    options: merchantTypeOptions()
  },
  {
    label: t('common.status'),
    prop: 'status',
    valueType: 'select',
    options: statusOptions()
  },
  {
    label: t('common.shortCountryCode'),
    prop: 'sellingCountryCodes'
  },
  {
    label: t('wallet.goldMerchantManageList.removeTestAccount'),
    prop: 'forTest',
    valueType: 'switch',
    fieldProps: {
      activeText: t('common.yes'),
      inactiveText: t('common.no'),
      inlinePrompt: true,
      activeValue: 0,
      inactiveValue: 1
    }
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'index',
    label: '#',
    fixed: 'left',
    width: 60,
    align: 'center'
  },
  {
    label: t('common.merchantId'),
    prop: 'idNum',
    fixed: 'left',
    width: 120
  },
  {
    label: t('common.userNickname'),
    prop: 'nickname',
    minWidth: 120
  },
  {
    label: t('common.shortCountryCode'),
    prop: 'sellingCountryCodes',
    minWidth: 100
  },
  {
    label: t('common.merchantType'),
    prop: 'merchantType',
    formatter: row => {
      const typeMap = optionArrayToMap(merchantTypeOptions())

      return typeMap[row.merchantType] || '-'
    },
    minWidth: 100
  },
  {
    label: t('common.parentMerchant'),
    prop: 'parentNickname',
    minWidth: 120
  },
  {
    label: t('wallet.goldMerchantManageList.parentMerchantId'),
    prop: 'parentIdNum',
    minWidth: 120
  },
  {
    label: t('wallet.goldMerchantManageList.maxChildNum'),
    prop: 'maxChildNum',
    minWidth: 140
  },
  {
    label: 'Whatsapp',
    prop: 'whatsapp',
    width: 140
  },
  {
    label: t('common.avatar'),
    prop: 'avatar',
    slot: 'avatar',
    width: 70
  },
  {
    label: t('common.goldBalance'),
    prop: 'gold',
    minWidth: 100
  },
  {
    label: t('common.certificationTime'),
    prop: 'createTime',
    width: 160
  },
  {
    label: t('common.orderNum'),
    prop: 'orderNum',
    minWidth: 80
  },
  {
    label: t('common.status'),
    prop: 'status',
    formatter: (row, column, cellValue) => {
      const statusMap = optionArrayToMap(statusOptions())

      return statusMap[cellValue] ?? '-'
    },
    width: 80
  },
  {
    label: t('common.operate'),
    width: 160,
    fixed: 'right',
    slot: 'operation'
  }
]
