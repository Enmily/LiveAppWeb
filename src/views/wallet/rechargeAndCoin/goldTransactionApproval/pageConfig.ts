import { formatNumberWithCommas, optionArrayToMap } from '@kiti/utils'
import { hasAuth } from '@/router/utils'
import { t } from '@/plugins/i18n'

export const getStatusOptions = () => [
  {
    label: t('goldTransactionApproval.pending'),
    value: 1
  },
  {
    label: t('goldTransactionApproval.cancel'),
    value: 3
  },
  {
    label: t('goldTransactionApproval.issue'),
    value: 2
  },
  {
    label: t('goldTransactionApproval.pendingApproval'),
    value: 0
  },
  {
    label: t('goldTransactionApproval.reject'),
    value: 4
  },
  {
    label: t('goldTransactionApproval.withdraw'),
    value: 5
  },
  {
    label: t('goldTransactionApproval.fail'),
    value: 6
  }
]

export const getGoldTypeOptions = () => {
  if (hasAuth('content:normalGoldTypeOption:goldTransactionApproval')) {
    return [
      {
        label: t('goldTransactionApproval.goldType.gold'),
        value: 1
      },
      {
        label: t('goldTransactionApproval.goldType.integral'),
        value: 2
      },
      {
        label: t('goldTransactionApproval.goldType.coin'),
        value: 3
      },
      {
        label: t('goldTransactionApproval.goldType.gameCoin'),
        value: 4
      }
    ]
  }
  if (hasAuth('content:financeGoldTypeOption:goldTransactionApproval')) {
    return [
      {
        label: t('goldTransactionApproval.goldType.integral'),
        value: 2
      }
    ]
  }
  return []
}

export const getGoldOperationType = () => [
  {
    label: t('common.increase'),
    value: 1
  },
  {
    label: t('common.decrease'),
    value: 2
  }
]

// 根据货币类型和操作类型动态返回操作原因选项
export const getOperationReasonOptions = (
  currencyType?: number,
  operationType?: number
) => {
  if (hasAuth('content:normalReasonOption:goldTransactionApproval')) {
    if (currencyType === 1 && operationType === 1) {
      // 如果货币类型是金币(1)并且操作类型是增加(1)
      return [
        {
          label: t('goldTransactionApproval.activityReward'),
          value: 'GOLD_INC_ACTIVITY_REWARD'
        },
        {
          label: t('goldTransactionApproval.userCompensation'),
          value: 'GOLD_INC_USER_COMPENSATION'
        },
        {
          label: t('goldTransactionApproval.officialRecharge'),
          value: 'GOLD_INC_OFFICIAL_RECHARGE'
        },
        {
          label: t('goldTransactionApproval.balanceModification'),
          value: 'GOLD_INC_BALANCE_ADJUST'
        },
        {
          label: t('goldTransactionApproval.test'),
          value: 'GOLD_INC_TEST'
        },
        {
          label: t('goldTransactionApproval.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是金币(1)并且操作类型是减少(2)
    if (currencyType === 1 && operationType === 2) {
      return [
        {
          label: t('goldTransactionApproval.badReturnAdd'),
          value: 'GOLD_DEC_CHARGE_BACK'
        },
        {
          label: t('goldTransactionApproval.misIssueDeduction'),
          value: 'GOLD_DEC_WRONG_GRANT'
        },
        {
          label: t('goldTransactionApproval.officialRefund'),
          value: 'GOLD_DEC_OFFICIAL_REFUND'
        },
        {
          label: t('goldTransactionApproval.testDeduction'),
          value: 'GOLD_DEC_TEST'
        },
        {
          label: t('goldTransactionApproval.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是积分(2)并且操作类型是增加(1)
    if (currencyType === 2 && operationType === 1) {
      return [
        {
          label: t('goldTransactionApproval.salary'),
          value: 'POINT_INC_SALARY'
        },
        {
          label: t('goldTransactionApproval.activityReward'),
          value: 'POINT_INC_ACTIVITY_REWARD'
        },
        {
          label: t('goldTransactionApproval.userCompensation'),
          value: 'POINT_INC_USER_COMPENSATION'
        },
        {
          label: t('goldTransactionApproval.coinWithdrawal'),
          value: 'POINT_INC_MARKET_WITHDRAW'
        },
        {
          label: t('goldTransactionApproval.test'),
          value: 'POINT_INC_TEST'
        },
        {
          label: t('goldTransactionApproval.consultationFee'),
          value: 'POINT_INC_CONSULTING_FEE'
        },
        {
          label: t('goldTransactionApproval.custom'),
          value: 'custom'
        }
      ]
    }
    // 如果货币类型是金币(2)并且操作类型是减少(2)
    if (currencyType === 2 && operationType === 2) {
      return [
        {
          label: t('goldTransactionApproval.badReturnAdd'),
          value: 'POINT_DEC_CHARGE_BACK'
        },
        {
          label: t('goldTransactionApproval.misIssueDeduction'),
          value: 'POINT_DEC_WRONG_GRANT'
        },
        {
          label: t('goldTransactionApproval.coinWithdrawalDeduction'),
          value: 'POINT_DEC_MERCHANT_WITHDRAW_DEDUCT'
        },
        {
          label: t('goldTransactionApproval.testDeduction'),
          value: 'POINT_DEC_TEST'
        },
        {
          label: t('goldTransactionApproval.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是币商金币(3)并且操作类型是增加(1)
    if (currencyType === 3 && operationType === 1) {
      return [
        {
          label: t('goldTransactionApproval.officialIssue'),
          value: 'MERCHANT_GOLD_INC_OFFICIAL_GRANT'
        }
      ]
    }

    if (currencyType === 3 && operationType === 2) {
      return [
        {
          label: t('goldTransactionApproval.backgroundDeduction'),
          value: 'MERCHANT_GOLD_DEC_BACKOFFICE_DEDUCT'
        }
      ]
    }

    if (currencyType === 4 && operationType === 1) {
      // 如果货币类型是游戏币并且操作类型是增加(1)
      return [
        {
          label: t('goldTransactionApproval.userIncentive'),
          value: 'GAME_COIN_INC_USER_INCENTIVES'
        },
        {
          label: t('goldTransactionApproval.userCompensation'),
          value: 'GAME_COIN_INC_USER_COMPENSATION'
        },
        {
          label: t('goldTransactionApproval.officialRecharge'),
          value: 'GAME_COIN_INC_OFFICIAL_RECHARGE'
        },
        {
          label: t('goldTransactionApproval.balanceModification'),
          value: 'GAME_COIN_INC_CHANGE_BALANCE'
        },
        {
          label: t('goldTransactionApproval.test'),
          value: 'GAME_COIN_INC_TEST'
        },
        {
          label: t('goldTransactionApproval.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是游戏币并且操作类型是减少(2)
    if (currencyType === 4 && operationType === 2) {
      return [
        {
          label: t('goldTransactionApproval.badReturnAdd'),
          value: 'GAME_COIN_DEC_CHARGE_BACK'
        },
        {
          label: t('goldTransactionApproval.misIssueDeduction'),
          value: 'GAME_COIN_DEC_WRONG_GRANT'
        },
        {
          label: t('goldTransactionApproval.officialRefund'),
          value: 'GAME_COIN_DEC_OFFICIAL_REFUND'
        },
        {
          label: t('goldTransactionApproval.testDeduction'),
          value: 'GAME_COIN_DEC_TEST'
        },
        {
          label: t('goldTransactionApproval.custom'),
          value: 'custom'
        }
      ]
    }

    return []
  }
  if (hasAuth('content:financePersonReasonOption:goldTransactionApproval')) {
    if (operationType === 2) {
      return [
        {
          label: t('goldTransactionApproval.misIssueDeduction'),
          value: 'POINT_DEC_WRONG_GRANT'
        }
      ]
    }
    if (operationType === 1) {
      return [
        {
          label: t('goldTransactionApproval.consultationFee'),
          value: 'POINT_INC_CONSULTING_FEE'
        }
      ]
    }
    return []
  }

  return []
}

// 买入渠道
export const getPayTypeOperation = operationType => {
  if (operationType === 1) {
    return [
      {
        label: t('goldTransactionApproval.userRecharge'),
        value: 'MG_INC_CHANNEL_U_RECHARGE'
      },
      {
        label: t('goldTransactionApproval.officialWithdraw'),
        value: 'MG_INC_CHANNEL_CUSTOMER_WITHDRAW'
      },
      {
        label: t('goldTransactionApproval.activity'),
        value: 'MG_INC_CHANNEL_ACTIVITY'
      },
      {
        label: t('goldTransactionApproval.bankAccountRecharge'),
        value: 'MG_INC_CHANNEL_BANK_ACCOUNT_RECHARGE'
      },
      {
        label: t('goldTransactionApproval.agentCommissionRecharge'),
        value: 'MG_INC_CHANNEL_AGENT_COMMISSION_RECHARGE'
      },
      {
        label: t('goldTransactionApproval.test'),
        value: 'MG_INC_CHANNEL_TEST'
      },
      {
        label: t('goldTransactionApproval.custom'),
        value: 'custom'
      }
    ]
  }
  if (operationType === 2) {
    return [
      {
        label: t('goldTransactionApproval.bankAccountRechargeDeduction'),
        value: 'MG_DEC_CHANNEL_BANK_ACCOUNT_RECHARGE_DEDUCT'
      },
      {
        label: t('goldTransactionApproval.agentCommissionRechargeDeduction'),
        value: 'MG_DEC_CHANNEL_AGENT_COMMISSION_RECHARGE_DEDUCT'
      },
      {
        label: t('goldTransactionApproval.testDeduction'),
        value: 'MG_DEC_CHANNEL_TEST'
      },
      {
        label: t('goldTransactionApproval.custom'),
        value: 'custom'
      }
    ]
  }
  return []
}

export const getSearchColumns = (
  formData: any,
  operationReasonOptions,
  payTypeOptions
): SearchColumns => [
  {
    label: t('goldTransactionApproval.taskId'),
    prop: 'taskId'
  },
  {
    label: t('goldTransactionApproval.userId'),
    prop: 'targetUserIdNum'
  },
  {
    label: t('goldTransactionApproval.currencyType'),
    prop: 'currencyType',
    valueType: 'select',
    options: getGoldTypeOptions()
  },
  {
    label: t('goldTransactionApproval.operationType'),
    prop: 'operationType',
    valueType: 'select',
    options: getGoldOperationType()
  },
  {
    label: t('goldTransactionApproval.operationReason'),
    prop: 'operationReason',
    valueType: 'select',
    options: operationReasonOptions,
    fieldProps: {
      disabled: !(formData?.currencyType && formData?.operationType)
    }
  },
  {
    label: t('goldTransactionApproval.buyChannel'),
    prop: 'payType',
    valueType: 'select',
    options: payTypeOptions,
    fieldProps: {
      disabled: !(formData?.currencyType === 3 && formData?.operationType)
    }
  },
  {
    label: t('goldTransactionApproval.timeRange'),
    prop: 'timeRange',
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
    label: t('common.status'),
    prop: 'status',
    valueType: 'select',
    options: getStatusOptions(),
    minWidth: 120
  },
  {
    label: t('common.country'),
    prop: 'countryCodeList',
    hasLabel: false
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'index',
    label: t('goldTransactionApproval.serialNumber'),
    width: 60
  },
  {
    label: t('goldTransactionApproval.taskId'),
    prop: 'taskId',
    minWidth: 180
  },
  {
    label: t('goldTransactionApproval.objectId'),
    prop: 'targetUserIdNum',
    minWidth: 120
  },
  {
    label: t('common.userNickname'),
    prop: 'targetUserName',
    minWidth: 120
  },
  {
    label: t('common.mobile'),
    prop: 'targetUserPhone',
    minWidth: 120
  },
  {
    label: t('goldTransactionApproval.currencyType'),
    prop: 'currencyType',
    minWidth: 90,
    formatter: (row: any) => {
      const typeMap = optionArrayToMap(getGoldTypeOptions())

      return typeMap[row.currencyType] || '-'
    }
  },
  {
    label: t('goldTransactionApproval.operationType'),
    prop: 'operationTypeDesc',
    minWidth: 120,
    formatter: (row: any) => {
      const typeMap = optionArrayToMap(getGoldOperationType())

      return typeMap[row.operationType] || '-'
    }
  },
  {
    label: t('goldTransactionApproval.amount'),
    prop: 'amount',
    slot: 'amountSlot',
    minWidth: 120
  },
  {
    label: t('goldTransactionApproval.availableBalance'),
    prop: 'withdrawablePointsBalance',
    minWidth: 90,
    formatter: row =>
      formatNumberWithCommas(
        (row.currencyType === 4
          ? row?.unLockGameCoinBalance
          : row?.withdrawablePointsBalance) || ''
      )
  },
  {
    label: t('goldTransactionApproval.delayedChangeAmount'),
    prop: 'delayedPointsBalance',
    minWidth: 90,
    formatter: row =>
      formatNumberWithCommas(
        (row.currencyType === 4
          ? row?.lockGameCoinBalance
          : row.delayedPointsBalance) || ''
      )
  },
  {
    label: t('goldTransactionApproval.allCount'),
    slot: 'allCountSlot',
    minWidth: 90
  },
  {
    label: t('goldTransactionApproval.operationReason'),
    prop: 'operationReason',
    minWidth: 120
  },
  {
    label: t('goldTransactionApproval.buyChannel'),
    prop: 'operationChannelLabel',
    minWidth: 90
  },
  {
    label: t('goldTransactionApproval.operationTitle'),
    prop: 'operationTitle',
    minWidth: 120
  },
  {
    label: t('goldTransactionApproval.validPeriod'),
    slot: 'validPeriodSlot',
    minWidth: 120
  },
  {
    label: t('goldTransactionApproval.isPopup'),
    prop: 'showPopup',
    slot: 'showPopupSlot',
    minWidth: 100
  },
  {
    label: t('goldTransactionApproval.time'),
    prop: 'createdAt',
    minWidth: 180
  },
  {
    label: t('goldTransactionApproval.submitterName'),
    prop: 'submitterName',
    minWidth: 120
  },
  {
    label: t('goldTransactionApproval.countryCode'),
    prop: 'countryCode',
    minWidth: 120
  },
  {
    label: t('common.status'),
    prop: 'statusDesc',
    minWidth: 110,
    slot: 'statusSlot'
  },
  {
    label: t('common.operate'),
    width: 120,
    fixed: 'right',
    slot: 'operation'
  }
]

export const CUSTOM_OPERATION_REASON_MAP: Record<string, string> = {
  '1-1': 'GOLD_INC_CUSTOM',
  '1-2': 'GOLD_DEC_CUSTOM',
  '2-1': 'POINT_INC_CUSTOM',
  '2-2': 'POINT_DEC_CUSTOM',
  '4-1': 'GAME_COIN_INC_CUSTOM',
  '4-2': 'GAME_COIN_DEC_CUSTOM'
}

export const CUSTOM_CHANNEL_MAP: Record<string, string> = {
  '3-1': 'MG_INC_CHANNEL_CUSTOM',
  '3-2': 'MG_DEC_CHANNEL_CUSTOM'
}
