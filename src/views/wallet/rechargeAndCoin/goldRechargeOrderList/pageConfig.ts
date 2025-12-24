import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const orderStatusOptions = [
    {
      label: t('wallet.goldRechargeOrderList.notPay'),
      value: 1
    },
    {
      label: t('wallet.goldRechargeOrderList.paySuccess'),
      value: 2
    },
    {
      label: t('wallet.goldRechargeOrderList.refundSuccess'),
      value: 3
    }
  ]

  const payTypeOptions = [
    {
      label: t('common.coinSeller'),
      value: 99
    },
    {
      label: t('common.apple'),
      value: 3
    },
    {
      label: t('common.google'),
      value: 4
    },
    {
      label: 'HaiPay',
      value: 6
    },
    {
      label: t('wallet.goldRechargeOrderList.officialRecharge'),
      value: 7
    },
    {
      label: 'payermax',
      value: 8
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('common.userNickname'),
      prop: 'nickname'
    },
    {
      label: t('common.memberID'),
      prop: 'idNum'
    },
    {
      label: t('common.payType'),
      prop: 'payType',
      valueType: 'select',
      options: payTypeOptions
    },
    {
      label: t('wallet.goldRechargeOrderList.orderStatus'),
      prop: 'orderStatus',
      valueType: 'select',
      options: orderStatusOptions
    },
    {
      label: t('wallet.goldRechargeOrderList.rechargeTimeRange'),
      prop: 'chargeTime',
      valueType: 'date-picker',
      fieldProps: {
        type: 'daterange',
        valueFormat: 'YYYY-MM-DD'
      }
    },
    {
      label: t('wallet.goldRechargeOrderList.rechargeAmountRange'),
      prop: 'chargeNum'
    }
  ]

  const tableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 60,
      fixed: 'left'
    },
    {
      label: t('common.memberID'),
      prop: 'idNum',
      minWidth: 120
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname',
      minWidth: 120
    },
    {
      label: t('common.mobile'),
      prop: 'mobile',
      minWidth: 120
    },
    {
      label: t('wallet.goldRechargeOrderList.balance'),
      prop: 'balance',
      minWidth: 100
    },
    {
      label: t('wallet.goldRechargeOrderList.payNo'),
      prop: 'paymentNo',
      minWidth: 180
    },
    {
      label: t('wallet.goldRechargeOrderList.payStatus'),
      prop: 'orderStatus',
      width: 120,
      formatter: (row, column, cellValue) => {
        const statusMap = optionArrayToMap(orderStatusOptions)

        return statusMap[cellValue] || '-'
      }
    },
    {
      label: t('common.payType'),
      prop: 'payType',
      slot: 'payType',
      minWidth: 100
    },
    {
      label: t('wallet.goldRechargeOrderList.payMoney'),
      prop: 'payMoney',
      minWidth: 100
    },
    {
      label: t('common.rechargeNum'),
      prop: 'rechargeNum',
      minWidth: 100
    },
    {
      label: t('common.giveNum'),
      prop: 'giveNum',
      width: 130
    },
    {
      label: t('wallet.goldRechargeOrderList.subChannel'),
      prop: 'channelCode',
      width: 130
    },
    {
      label: t('common.country'),
      prop: 'country',
      width: 140
    },
    {
      label: t('wallet.goldRechargeOrderList.payTime'),
      prop: 'payTime',
      width: 160
    }
  ]

  return {
    payTypeOptions,
    searchColumns,
    tableColumns
  }
}
