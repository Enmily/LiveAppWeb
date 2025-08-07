import { optionArrayToMap } from '@/utils/common'
import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const signOptions = [
    {
      label: t('wallet.accountBillList.income'),
      value: '+'
    },
    {
      label: t('wallet.accountBillList.outcome'),
      value: '-'
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('common.memberID'),
      prop: 'idNum'
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname'
    },
    {
      label: t('wallet.accountBillList.transactionType'),
      prop: 'sign',
      valueType: 'select',
      options: signOptions
    },
    {
      label: t('wallet.accountBillList.accountBillType'),
      prop: 'billType',
      valueType: 'select',
      // ToDo 枚举更新 后端们还没给值
      options: [
        {
          label: t('wallet.accountBillList.chatObtainCredits'),
          value: 1
        },
        {
          label: t('wallet.accountBillList.distributionObtainCredits'),
          value: 2
        },
        {
          label: t('wallet.accountBillList.taskObtainCredits'),
          value: 3
        },
        {
          label: t('wallet.accountBillList.withdrawApplyDeduction'),
          value: 4
        },
        {
          label: t('wallet.accountBillList.withdrawRefund'),
          value: 5
        },
        {
          label: t('wallet.accountBillList.exchangeGold'),
          value: 6
        },
        {
          label: t('wallet.accountBillList.recharge'),
          value: 7
        },
        {
          label: t('wallet.accountBillList.firstLevelConsumptionObtainCredits'),
          value: 15
        },
        {
          label: t(
            'wallet.accountBillList.secondLevelConsumptionObtainCredits'
          ),
          value: 16
        },
        {
          label: t('wallet.accountBillList.profitGiftObtainCredits'),
          value: 20
        },
        {
          label: t('wallet.accountBillList.firstLevelProfitObtainCredits'),
          value: 23
        },
        {
          label: t('wallet.accountBillList.secondLevelProfitObtainCredits'),
          value: 24
        },
        {
          label: t(
            'wallet.accountBillList.giftFirstLevelConsumptionObtainCredits'
          ),
          value: 21
        },
        {
          label: t(
            'wallet.accountBillList.giftSecondLevelConsumptionObtainCredits'
          ),
          value: 22
        },
        {
          label: t('wallet.accountBillList.giftFirstLevelProfitObtainCredits'),
          value: 25
        },
        {
          label: t('wallet.accountBillList.giftSecondLevelProfitObtainCredits'),
          value: 26
        },
        {
          label: t('wallet.accountBillList.backgroundOperation'),
          value: 28
        }
      ]
    },
    {
      label: t('wallet.accountBillList.fromNickName'),
      prop: 'fromNickName'
    },
    {
      label: t('wallet.accountBillList.createTime'),
      prop: 'time',
      valueType: 'date-picker',
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss'
      }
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
      minWidth: 100
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname',
      minWidth: 100
    },
    {
      label: t('wallet.accountBillList.fromNickName'),
      prop: 'fromNickName',
      minWidth: 120
    },
    {
      label: t('common.gold'),
      prop: 'gold',
      minWidth: 120
    },
    {
      label: t('wallet.accountBillList.beforeMoney'),
      prop: 'beforeMoney',
      width: 120
    },
    {
      label: t('wallet.accountBillList.afterMoney'),
      prop: 'afterMoney',
      width: 120
    },
    {
      label: t('wallet.accountBillList.changeCredits'),
      prop: 'changeGoldBean',
      minWidth: 120
    },
    {
      label: t('wallet.accountBillList.accountBillType'),
      prop: 'billText',
      minWidth: 120
    },
    {
      label: t('wallet.accountBillList.transactionType'),
      prop: 'sign',
      minWidth: 120,
      formatter: (row, column, cellValue) => {
        const statusMap = optionArrayToMap(signOptions)

        return statusMap[cellValue] || '-'
      }
    },
    {
      label: t('wallet.accountBillList.createTime'),
      prop: 'createTime',
      width: 120
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
