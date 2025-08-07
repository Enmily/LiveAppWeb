import { formatNumberWithCommas, optionArrayToMap } from '@/utils/common'
import { getConstants } from './constants'
import { t } from '@/plugins/i18n'

export function getColumns() {
  const { TRANSACTION_STATUS, TRANSACTION_TYPE } = getConstants()
  const searchColumns: SearchColumns = [
    {
      prop: 'hostNickname',
      label: t('common.anchorNickname'),
      valueType: 'input'
    },
    {
      prop: 'hostId',
      label: t('common.anchorId'),
      valueType: 'input'
    },
    {
      prop: 'merchantNickname',
      label: t('common.merchantNickname'),
      valueType: 'input'
    },
    {
      prop: 'merchantId',
      label: t('common.merchantId'),
      valueType: 'input'
    },
    {
      prop: 'transactionType',
      label: t('common.transactionType'),
      valueType: 'select',
      options: TRANSACTION_TYPE,
      fieldProps: {
        emptyValues: [undefined, null]
      }
    },
    {
      prop: 'transactionStatus',
      label: t('common.transactionStatus'),
      valueType: 'select',
      options: TRANSACTION_STATUS,
      fieldProps: {
        emptyValues: [undefined, null]
      }
    },
    {
      prop: 'transactionTime',
      label: t('common.transactionTime'),
      valueType: 'date-picker',
      colProps: {
        md: 16,
        lg: 12,
        xl: 8
      },
      fieldProps: {
        type: 'daterange',
        valueFormat: 'YYYY-MM-DD',
        startPlaceholder: t('common.startTime'),
        endPlaceholder: t('common.endTime')
      }
    }
  ]
  const tableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      fixed: 'left'
    },
    {
      prop: 'hostNickname',
      label: t('common.anchorNickname'),
      minWidth: 120,
      fixed: 'left',
      sortable: true
    },
    {
      prop: 'hostId',
      label: t('common.anchorId'),
      minWidth: 120,
      fixed: 'left',
      sortable: true
    },
    {
      prop: 'merchantNickname',
      label: t('common.merchantNickname'),
      minWidth: 110,
      sortable: true
    },
    {
      prop: 'merchantId',
      label: t('common.merchantId'),
      minWidth: 100,
      sortable: true
    },
    {
      prop: 'transactionType',
      label: t('common.transactionType'),
      minWidth: 110,
      formatter: (row, column, value) =>
        optionArrayToMap(TRANSACTION_TYPE)[value] || value
    },
    {
      prop: 'transactionStatus',
      label: t('common.transactionStatus'),
      minWidth: 110,
      formatter: (row, column, value: number) => {
        const transactionStatus = optionArrayToMap(TRANSACTION_STATUS)

        if (row.transactionType === 0 && value === 0) {
          return transactionStatus[0]
        }

        return transactionStatus[value] || value
      }
    },
    {
      prop: 'transactionPoints',
      label: t('wallet.purchaseTransfer.transactionPoints'),
      minWidth: 110,
      sortable: true,
      formatter: (row, column, value) => formatNumberWithCommas(value)
    },
    {
      prop: 'transactionGold',
      label: t('wallet.purchaseTransfer.transactionGold'),
      minWidth: 110,
      sortable: true,
      formatter: (row, column, value) => formatNumberWithCommas(value)
    },
    {
      prop: 'createTime',
      label: t('common.createTime'),
      minWidth: 120,
      formatter: (row, column, value) => value || '-'
    },
    {
      prop: 'completeTime',
      label: t('common.completeTime'),
      minWidth: 120,
      formatter: (row, column, value) => value || '-'
    },
    {
      prop: 'officialWithdrawTime',
      label: t('wallet.purchaseTransfer.withdrawTime'),
      minWidth: 120,
      formatter: (row, column, value) =>
        row.transactionStatus === 5 ? value : '-'
    },
    {
      prop: 'officialWithdrawOperator',
      label: t('wallet.purchaseTransfer.withdrawOperator'),
      minWidth: 160,
      sortable: true,
      formatter: (row, column, value) =>
        row.transactionStatus === 5 ? value : '-'
    },
    {
      slot: 'action',
      label: t('common.operate'),
      fixed: 'right',
      width: 110
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
