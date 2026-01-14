import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getOrderStatusList = () => [
  { value: -1, label: 'All' },
  { value: 0, label: t('wallet.withdrawalAudit.pending') },
  { value: 11, label: t('wallet.withdrawalAudit.passedSubmit') },
  { value: 12, label: t('wallet.withdrawalAudit.passedPaying') },
  { value: 13, label: t('wallet.withdrawalAudit.rejected') },
  { value: 1, label: t('wallet.withdrawalAudit.paySuccess') },
  { value: 2, label: t('wallet.withdrawalAudit.payFailed') },
  { value: 3, label: t('wallet.withdrawalAudit.channelPaySuccess') },
  { value: 14, label: t('wallet.withdrawalAudit.userWithdrawn') }
]

export const getSearchColumns = (unionList): SearchColumns => [
  {
    label: t('common.userId'),
    prop: 'idNum'
  },
  {
    label: t('wallet.withdrawalAudit.orderId'),
    prop: 'outTradeNo'
  },
  {
    label: t('common.operator'),
    prop: 'operator'
  },

  {
    label: t('wallet.withdrawalAudit.unionName'),
    prop: 'unionId',
    valueType: 'select',
    options: unionList.map(item => ({
      label: item.name,
      value: item.id
    })),
    fieldProps: {
      filterable: true
    }
  },
  {
    label: t('wallet.withdrawalAudit.firstChannel'),
    prop: 'payType'
  },
  {
    label: t('wallet.withdrawalAudit.secondChannel'),
    prop: 'channelCodes'
  },
  {
    label: t('wallet.withdrawalAudit.withdrawStatus'),
    prop: 'orderStatus',
    valueType: 'select',
    options: getOrderStatusList()
  },
  {
    label: t('wallet.withdrawalAudit.applyTime'),
    prop: 'applyTime',
    valueType: 'date-picker',
    colProps: {
      md: 24,
      lg: 16
    },
    fieldProps: {
      type: 'datetimerange',
      valueFormat: 'YYYY-MM-DD HH:mm:ss'
    }
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'selection',
    reserveSelection: true,
    width: 60,
    selectable: row => row.orderStatus === 0
  },
  {
    label: t('wallet.withdrawalAudit.applyId'),
    prop: 'id',
    width: 100
  },
  {
    label: t('wallet.withdrawalAudit.orderId'),
    prop: 'outTradeNo',
    width: 100
  },
  {
    label: t('common.userId'),
    prop: 'idNum',
    width: 100
  },
  {
    label: t('wallet.withdrawalAudit.userType'),
    prop: 'userType',
    width: 100,
    formatter: row => {
      const userTypeLabels = []

      if (row.isAnchor === 1) {
        userTypeLabels.push(t('wallet.withdrawalAudit.anchor'))
      }
      if (row.isMerchant === 1) {
        userTypeLabels.push(t('wallet.withdrawalAudit.merchant'))
      }
      if (row.isBoss === 1) {
        userTypeLabels.push(t('wallet.withdrawalAudit.boss'))
      }
      return userTypeLabels.join(', ')
    }
  },
  {
    label: t('wallet.withdrawalAudit.nickname'),
    prop: 'nickname',
    width: 90
  },
  {
    label: t('common.country'),
    prop: 'country',
    width: 70
  },
  {
    label: t('common.region'),
    prop: 'regionCode',
    width: 70
  },
  {
    label: t('wallet.withdrawalAudit.unionId'),
    prop: 'unionID',
    width: 90
  },
  {
    label: t('wallet.withdrawalAudit.unionName'),
    prop: 'unionName',
    width: 110
  },
  {
    label: t('wallet.withdrawalAudit.firstChannel'),
    prop: 'payTypeName',
    width: 100
  },
  {
    label: t('wallet.withdrawalAudit.secondChannel'),
    prop: 'channelCode',
    width: 100
  },
  {
    label: t('wallet.withdrawalAudit.withdrawAccount'),
    prop: 'channelAccount',
    width: 130
  },
  {
    label: t('wallet.withdrawalAudit.withdrawIntegral'),
    prop: 'points',
    width: 100
  },
  {
    label: `${t('wallet.withdrawalAudit.applyAmount')}（USD）`,
    prop: 'requestMoney',
    width: 105
  },
  {
    label: `${t('wallet.withdrawalAudit.withdrawFee')}（USD）`,
    prop: 'fee',
    width: 105,
    formatter: (row, column, cellValue) => {
      if (row.orderStatus !== 1) {
        return '-'
      }
      return cellValue
    }
  },
  {
    label: `${t('wallet.withdrawalAudit.actualAmount')}（USD）`,
    prop: 'payMoney',
    width: 120,
    formatter: (row, column, cellValue) => {
      if (row.orderStatus !== 1) {
        return '-'
      }
      return cellValue
    }
  },
  {
    label: t('wallet.withdrawalAudit.localCurrencyFee'),
    prop: 'localCurrencyFee',
    width: 110
  },
  {
    label: t('wallet.withdrawalAudit.applyTime'),
    prop: 'createTime',
    width: 120
  },
  {
    label: t('wallet.withdrawalAudit.auditTime'),
    prop: 'updateTime',
    width: 120,
    formatter: (row, column, cellValue) => {
      if (row.orderStatus !== 12 && row.orderStatus !== 11) {
        return '-'
      }
      return cellValue
    }
  },
  {
    label: t('wallet.withdrawalAudit.withdrawStatus'),
    prop: 'orderStatus',
    width: 100,
    formatter: (row, column, cellValue) =>
      optionArrayToMap(getOrderStatusList())[cellValue] || '-'
  },
  {
    label: t('wallet.withdrawalAudit.beneficiaryCurrency'),
    prop: 'beneficiaryCurrency',
    width: 80
  },
  {
    label: t('wallet.withdrawalAudit.secondAuditReason'),
    prop: 'secondAuditReason',
    width: 80
  },
  {
    label: t('common.operator'),
    prop: 'updateBy',
    width: 80
  },
  {
    label: t('wallet.withdrawalAudit.completeTime'),
    prop: 'updateTime',
    width: 90
  }
]
