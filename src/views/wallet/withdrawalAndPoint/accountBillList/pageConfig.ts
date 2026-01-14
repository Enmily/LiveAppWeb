import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getPageConfig = billTypeList => {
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
      prop: 'nickName'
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
      options:
        billTypeList?.map(item => ({
          label: item.desc,
          value: item.code
        })) || []
    },
    {
      label: t('wallet.accountBillList.fromNickName'),
      prop: 'sourceNickName'
    },
    {
      label: t('wallet.accountBillList.sourceUserId'),
      prop: 'sourceIdNum'
    },
    {
      label: t('wallet.accountBillList.createTime'),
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
      label: t('wallet.accountBillList.operationTitle'),
      prop: 'title',
      minWidth: 100
    },
    {
      label: t('common.userNickname'),
      prop: 'nickName',
      minWidth: 100
    },
    {
      label: t('wallet.accountBillList.fromNickName'),
      prop: 'sourceNickName',
      minWidth: 120
    },
    {
      label: t('wallet.accountBillList.giftUserId'),
      prop: 'sourceIdNum',
      minWidth: 120
    },
    {
      label: t('wallet.accountBillList.beforeMoney'),
      prop: 'beforeBalance',
      width: 120
    },
    {
      label: t('wallet.accountBillList.afterMoney'),
      prop: 'afterBalance',
      width: 120
    },
    {
      label: t('wallet.accountBillList.changeCredits'),
      prop: 'points',
      minWidth: 120
    },
    {
      label: t('wallet.accountBillList.accountBillType'),
      prop: 'billType',
      slot: 'billTypeSlot',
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
