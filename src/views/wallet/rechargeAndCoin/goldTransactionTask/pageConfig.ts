import {
  CurrencyType,
  OperationType,
  WalletOperationChannel,
  WalletOperationReason
} from './types'
import { formatNumberWithCommas, optionArrayToMap } from '@kiti/utils'
import { hasAuth } from '@/router/utils'
import { t } from '@/plugins/i18n'

export const sendTimeTypeOptions = [
  {
    label: 'utc+3',
    value: 'UTC+3'
  },
  {
    label: 'utc+8',
    value: 'UTC+8'
  }
]

export const getIdTypeOptions = () => [
  {
    label: t('goldTransactionTask.personalIssue'),
    value: 1
  },
  {
    label: t('goldTransactionTask.teamIssue'),
    value: 2
  }
]

export const getStatusOptions = () => [
  {
    label: t('goldTransactionTask.pending'),
    value: 1
  },
  {
    label: t('goldTransactionTask.cancel'),
    value: 3
  },
  {
    label: t('goldTransactionTask.issue'),
    value: 2
  },
  {
    label: t('goldTransactionTask.pendingApproval'),
    value: 0
  },
  {
    label: t('goldTransactionTask.reject'),
    value: 4
  },
  {
    label: t('goldTransactionTask.withdraw'),
    value: 5
  },
  {
    label: t('goldTransactionTask.fail'),
    value: 6
  }
]

export const getDefaultGoldTypeMap = () => ({
  [CurrencyType.GOLD]: t('goldTransactionTask.goldType.gold'),
  [CurrencyType.POINT]: t('goldTransactionTask.goldType.integral'),
  [CurrencyType.MERCHANT_GOLD]: t('goldTransactionTask.goldType.coin'),
  [CurrencyType.GAME_COIN]: t('goldTransactionTask.goldType.gameCoin'),
  [CurrencyType.SVIP_POINT]: t('goldTransactionTask.goldType.svipPoint')
})

export const getDefaultGoldTypeOptions = () => [
  {
    label: t('goldTransactionTask.goldType.gold'),
    value: CurrencyType.GOLD
  },
  {
    label: t('goldTransactionTask.goldType.integral'),
    value: CurrencyType.POINT
  },
  {
    label: t('goldTransactionTask.goldType.coin'),
    value: CurrencyType.MERCHANT_GOLD
  },
  {
    label: t('goldTransactionTask.goldType.gameCoin'),
    value: CurrencyType.GAME_COIN
  },
  {
    label: t('goldTransactionTask.goldType.svipPoint'),
    value: CurrencyType.SVIP_POINT
  }
]

// 获取货币类型选项
export const getGoldTypeOptions = (validationResult?) => {
  // 根据 validationResult 动态生成选项
  if (validationResult && Array.isArray(validationResult)) {
    const goldTypeMap = getDefaultGoldTypeMap()

    return validationResult
      .map(value => ({
        label: goldTypeMap[value],
        value: value
      }))
      .filter(option => option.label) // 过滤掉未定义的类型
  }
}

// 操作类型
export const getGoldOperationType = () => [
  {
    label: t('common.increase'),
    value: OperationType.INCREASE
  },
  {
    label: t('common.decrease'),
    value: OperationType.DECREASE
  }
]

// 根据货币类型和操作类型动态返回操作原因选项
export const getOperationReasonOptions = (
  currencyType?: number,
  operationType?: number,
  idType?: number,
  type?: string
) => {
  if (hasAuth('content:normalReasonOption:goldTransactionTask')) {
    // 如果货币类型是金币(1)并且操作类型是增加(1)
    if (
      currencyType === CurrencyType.GOLD &&
      operationType === OperationType.INCREASE
    ) {
      return [
        {
          label: t('goldTransactionTask.activityReward'),
          value: WalletOperationReason.GOLD_INC_ACTIVITY_REWARD
        },
        {
          label: t('goldTransactionTask.userCompensation'),
          value: WalletOperationReason.GOLD_INC_USER_COMPENSATION
        },
        {
          label: t('goldTransactionTask.officialRecharge'),
          value: WalletOperationReason.GOLD_INC_OFFICIAL_RECHARGE
        },
        {
          label: t('goldTransactionTask.balanceModification'),
          value: WalletOperationReason.GOLD_INC_BALANCE_ADJUST
        },
        {
          label: t('goldTransactionTask.test'),
          value: WalletOperationReason.GOLD_INC_TEST
        },
        {
          label: t('goldTransactionTask.gameActivityReward'),
          value: WalletOperationReason.GOLD_INC_GAME_ACTIVITY_REWARD
        },
        ...(type === 'issue' && idType === 2
          ? [
              {
                label: t('goldTransactionTask.teamVault'),
                value: WalletOperationReason.GOLD_INC_GROUP
              }
            ]
          : []),
        {
          label: t('goldTransactionTask.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是金币(1)并且操作类型是减少(2)
    if (
      currencyType === CurrencyType.GOLD &&
      operationType === OperationType.DECREASE
    ) {
      return [
        {
          label: t('goldTransactionTask.badReturnAdd'),
          value: WalletOperationReason.GOLD_DEC_CHARGE_BACK
        },
        {
          label: t('goldTransactionTask.misIssueDeduction'),
          value: WalletOperationReason.GOLD_DEC_WRONG_GRANT
        },
        {
          label: t('goldTransactionTask.officialRefund'),
          value: WalletOperationReason.GOLD_DEC_OFFICIAL_REFUND
        },
        {
          label: t('goldTransactionTask.testDeduction'),
          value: WalletOperationReason.GOLD_DEC_TEST
        },
        {
          label: t('goldTransactionTask.gameActivityDeduction'),
          value: WalletOperationReason.GOLD_DEC_GAME_ACTIVITY_REWARD
        },
        ...(type === 'issue' && idType === 2
          ? [
              {
                label: t('goldTransactionTask.teamVault'),
                value: WalletOperationReason.GOLD_DEC_GROUP
              }
            ]
          : []),
        {
          label: t('goldTransactionTask.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是积分(2)并且操作类型是增加(1)
    if (
      currencyType === CurrencyType.POINT &&
      operationType === OperationType.INCREASE
    ) {
      return [
        {
          label: t('goldTransactionTask.salary'),
          value: WalletOperationReason.POINT_INC_SALARY
        },
        {
          label: t('goldTransactionTask.activityReward'),
          value: WalletOperationReason.POINT_INC_ACTIVITY_REWARD
        },
        {
          label: t('goldTransactionTask.userCompensation'),
          value: WalletOperationReason.POINT_INC_USER_COMPENSATION
        },
        {
          label: t('goldTransactionTask.coinWithdrawal'),
          value: WalletOperationReason.POINT_INC_MARKET_WITHDRAW
        },
        {
          label: t('goldTransactionTask.test'),
          value: WalletOperationReason.POINT_INC_TEST
        },
        {
          label: t('goldTransactionTask.gameActivityReward'),
          value: WalletOperationReason.POINT_INC_GAME_ACTIVITY_REWARD
        },
        {
          label: t('goldTransactionTask.consultationFee'),
          value: WalletOperationReason.POINT_INC_CONSULTING_FEE
        },
        {
          label: t('goldTransactionTask.custom'),
          value: 'custom'
        }
      ]
    }
    // 如果货币类型是金币(2)并且操作类型是减少(2)
    if (
      currencyType === CurrencyType.POINT &&
      operationType === OperationType.DECREASE
    ) {
      return [
        {
          label: t('goldTransactionTask.badReturnAdd'),
          value: WalletOperationReason.POINT_DEC_CHARGE_BACK
        },
        {
          label: t('goldTransactionTask.misIssueDeduction'),
          value: WalletOperationReason.POINT_DEC_WRONG_GRANT
        },
        {
          label: t('goldTransactionTask.coinWithdrawalDeduction'),
          value: WalletOperationReason.POINT_DEC_MERCHANT_WITHDRAW_DEDUCT
        },
        {
          label: t('goldTransactionTask.testDeduction'),
          value: WalletOperationReason.POINT_DEC_TEST
        },
        {
          label: t('goldTransactionTask.gameActivityDeduction'),
          value: WalletOperationReason.POINT_DEC_GAME_ACTIVITY_REWARD
        },
        {
          label: t('goldTransactionTask.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是币商金币(3)并且操作类型是增加(1)
    if (
      currencyType === CurrencyType.MERCHANT_GOLD &&
      operationType === OperationType.INCREASE
    ) {
      return [
        {
          label: t('goldTransactionTask.officialIssue'),
          value: WalletOperationReason.MERCHANT_GOLD_INC_OFFICIAL_GRANT
        }
      ]
    }

    if (
      currencyType === CurrencyType.MERCHANT_GOLD &&
      operationType === OperationType.DECREASE
    ) {
      return [
        {
          label: t('goldTransactionTask.backgroundDeduction'),
          value: WalletOperationReason.MERCHANT_GOLD_DEC_BACKOFFICE_DEDUCT
        }
      ]
    }

    if (
      currencyType === CurrencyType.GAME_COIN &&
      operationType === OperationType.INCREASE
    ) {
      // 如果货币类型是游戏币并且操作类型是增加(1)
      return [
        {
          label: t('goldTransactionTask.userIncentive'),
          value: WalletOperationReason.GAME_COIN_INC_USER_INCENTIVES
        },
        {
          label: t('goldTransactionTask.userCompensation'),
          value: WalletOperationReason.GAME_COIN_INC_USER_COMPENSATION
        },
        {
          label: t('goldTransactionTask.officialRecharge'),
          value: WalletOperationReason.GAME_COIN_INC_OFFICIAL_RECHARGE
        },
        {
          label: t('goldTransactionTask.balanceModification'),
          value: WalletOperationReason.GAME_COIN_INC_CHANGE_BALANCE
        },
        {
          label: t('goldTransactionTask.test'),
          value: WalletOperationReason.GAME_COIN_INC_TEST
        },
        {
          label: t('goldTransactionTask.gameActivityReward'),
          value: WalletOperationReason.GAME_COIN_INC_GAME_ACTIVITY_REWARD
        },
        ...(type === 'issue' && idType === 2
          ? [
              {
                label: t('goldTransactionTask.teamVault'),
                value: WalletOperationReason.GAME_COIN_INC_GROUP
              }
            ]
          : []),
        {
          label: t('goldTransactionTask.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是游戏币并且操作类型是减少(2)
    if (
      currencyType === CurrencyType.GAME_COIN &&
      operationType === OperationType.DECREASE
    ) {
      return [
        {
          label: t('goldTransactionTask.badReturnAdd'),
          value: WalletOperationReason.GAME_COIN_DEC_CHARGE_BACK
        },
        {
          label: t('goldTransactionTask.misIssueDeduction'),
          value: WalletOperationReason.GAME_COIN_DEC_WRONG_GRANT
        },
        {
          label: t('goldTransactionTask.officialRefund'),
          value: WalletOperationReason.GAME_COIN_DEC_OFFICIAL_REFUND
        },
        {
          label: t('goldTransactionTask.testDeduction'),
          value: WalletOperationReason.GAME_COIN_DEC_TEST
        },
        {
          label: t('goldTransactionTask.gameActivityDeduction'),
          value: WalletOperationReason.GAME_COIN_DEC_GAME_ACTIVITY_REWARD
        },
        ...(type === 'issue' && idType === 2
          ? [
              {
                label: t('goldTransactionTask.teamVault'),
                value: WalletOperationReason.GAME_COIN_DEC_GROUP
              }
            ]
          : []),
        {
          label: t('goldTransactionTask.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是SVIP积分(5)并且操作类型是增加(1)
    if (
      currencyType === CurrencyType.SVIP_POINT &&
      operationType === OperationType.INCREASE
    ) {
      return [
        {
          label: t('goldTransactionTask.activityReward'),
          value: WalletOperationReason.SVIP_POINT_INC_ACTIVITY_REWARD
        },
        {
          label: t('goldTransactionTask.userCompensation'),
          value: WalletOperationReason.SVIP_POINT_INC_USER_COMPENSATION
        },
        {
          label: t('goldTransactionTask.test'),
          value: WalletOperationReason.SVIP_POINT_INC_TEST
        },
        {
          label: t('goldTransactionTask.custom'),
          value: 'custom'
        }
      ]
    }

    // 如果货币类型是SVIP积分(5)并且操作类型是减少(2)
    if (
      currencyType === CurrencyType.SVIP_POINT &&
      operationType === OperationType.DECREASE
    ) {
      return [
        {
          label: t('goldTransactionTask.misIssueDeduction'),
          value: WalletOperationReason.SVIP_POINT_DEC_WRONG_GRANT
        },
        {
          label: t('goldTransactionTask.test'),
          value: WalletOperationReason.SVIP_POINT_DEC_TEST
        },
        {
          label: t('goldTransactionTask.custom'),
          value: 'custom'
        }
      ]
    }

    return []
  }
  if (hasAuth('content:hrPersonReasonOption:goldTransactionTask')) {
    if (operationType === 2) {
      return [
        {
          label: t('goldTransactionTask.misIssueDeduction'),
          value: 'POINT_DEC_WRONG_GRANT'
        }
      ]
    }
    if (operationType === 1) {
      return [
        {
          label: t('goldTransactionTask.consultationFee'),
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
  if (operationType === OperationType.INCREASE) {
    return [
      {
        label: t('goldTransactionTask.userRecharge'),
        value: WalletOperationChannel.MG_INC_CHANNEL_U_RECHARGE
      },
      {
        label: t('goldTransactionTask.officialWithdraw'),
        value: WalletOperationChannel.MG_INC_CHANNEL_CUSTOMER_WITHDRAW
      },
      {
        label: t('goldTransactionTask.activity'),
        value: WalletOperationChannel.MG_INC_CHANNEL_ACTIVITY
      },
      {
        label: t('goldTransactionTask.bankAccountRecharge'),
        value: WalletOperationChannel.MG_INC_CHANNEL_BANK_ACCOUNT_RECHARGE
      },
      {
        label: t('goldTransactionTask.agentCommissionRecharge'),
        value: WalletOperationChannel.MG_INC_CHANNEL_AGENT_COMMISSION_RECHARGE
      },
      {
        label: t('goldTransactionTask.test'),
        value: WalletOperationChannel.MG_INC_CHANNEL_TEST
      },
      {
        label: t('goldTransactionTask.gameActivityReward'),
        value: WalletOperationChannel.MG_INC_CHANNEL_GAME_ACTIVITY_REWARD
      },
      {
        label: t('goldTransactionTask.custom'),
        value: 'custom'
      }
    ]
  }
  if (operationType === OperationType.DECREASE) {
    return [
      {
        label: t('goldTransactionTask.bankAccountRechargeDeduction'),
        value:
          WalletOperationChannel.MG_DEC_CHANNEL_BANK_ACCOUNT_RECHARGE_DEDUCT
      },
      {
        label: t('goldTransactionTask.agentCommissionRechargeDeduction'),
        value:
          WalletOperationChannel.MG_DEC_CHANNEL_AGENT_COMMISSION_RECHARGE_DEDUCT
      },
      {
        label: t('goldTransactionTask.test'),
        value: WalletOperationChannel.MG_DEC_CHANNEL_TEST
      },
      {
        label: t('goldTransactionTask.gameActivityDeduction'),
        value: WalletOperationChannel.MG_DEC_CHANNEL_GAME_ACTIVITY_REWARD
      },
      {
        label: t('goldTransactionTask.custom'),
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
    label: t('goldTransactionTask.taskId'),
    prop: 'taskId'
  },
  {
    label: t('goldTransactionTask.userId'),
    prop: 'targetUserIdNum'
  },
  {
    label: t('goldTransactionTask.currencyType'),
    prop: 'currencyType',
    valueType: 'select',
    options: getDefaultGoldTypeOptions()
  },
  {
    label: t('goldTransactionTask.operationType'),
    prop: 'operationType',
    valueType: 'select',
    options: getGoldOperationType()
  },
  {
    label: t('goldTransactionTask.operationReason'),
    prop: 'operationReasonCode',
    valueType: 'select',
    options: operationReasonOptions,
    fieldProps: {
      disabled: !(formData?.currencyType && formData?.operationType)
    }
  },
  {
    label: t('goldTransactionTask.payType'),
    prop: 'operationChannelCode',
    valueType: 'select',
    options: payTypeOptions,
    fieldProps: {
      disabled: !(formData?.currencyType === 3 && formData?.operationType)
    }
  },
  {
    label: t('goldTransactionTask.timeRange'),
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
    label: t('goldTransactionTask.operator'),
    prop: 'createdBy',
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
    label: t('goldTransactionTask.serialNumber'),
    width: 60
  },
  {
    label: t('goldTransactionTask.taskId'),
    prop: 'taskId',
    minWidth: 180
  },
  {
    label: t('goldTransactionTask.objectId'),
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
    label: t('goldTransactionTask.currencyType'),
    prop: 'currencyType',
    minWidth: 90,
    formatter: (row: any) => {
      const typeMap = optionArrayToMap(getDefaultGoldTypeOptions())

      return typeMap[row.currencyType] || '-'
    }
  },
  {
    label: t('goldTransactionTask.operationType'),
    prop: 'operationTypeDesc',
    minWidth: 120,
    formatter: (row: any) => {
      const typeMap = optionArrayToMap(getGoldOperationType())

      return typeMap[row.operationType] || '-'
    }
  },
  {
    label: t('goldTransactionTask.amount'),
    prop: 'amount',
    slot: 'amountSlot',
    minWidth: 120
  },
  {
    label: t('goldTransactionTask.availableBalance'),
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
    label: t('goldTransactionTask.frozenBalance'),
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
    label: t('goldTransactionTask.totalBalance'),
    minWidth: 90,
    slot: 'allCountSlot'
  },
  {
    label: t('goldTransactionTask.operationReason'),
    prop: 'operationReason',
    minWidth: 120
  },
  {
    label: t('goldTransactionTask.payType'),
    prop: 'operationChannelLabel',
    minWidth: 90
  },
  {
    label: t('goldTransactionTask.operationTitle'),
    prop: 'operationTitle',
    minWidth: 120
  },
  {
    label: t('goldTransactionTask.validPeriod'),
    slot: 'validPeriodSlot',
    minWidth: 120
  },
  {
    label: t('goldTransactionTask.isPopup'),
    prop: 'showPopup',
    slot: 'showPopupSlot',
    minWidth: 100
  },
  {
    label: t('goldTransactionTask.timedIssue'),
    prop: 'scheduled',
    minWidth: 90,
    formatter: (row: any) => (row.scheduled ? row.utc8SendTime : t('common.no'))
  },
  {
    label: t('goldTransactionTask.time'),
    prop: 'createdAt',
    minWidth: 180
  },
  {
    label: t('goldTransactionTask.submitterName'),
    prop: 'submitterName',
    minWidth: 120
  },
  {
    label: t('goldTransactionTask.operator'),
    prop: 'operatorName',
    minWidth: 120
  },
  {
    label: t('goldTransactionTask.regionCode'),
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
    width: 80,
    fixed: 'right',
    slot: 'operation'
  }
]

export const CUSTOM_OPERATION_REASON_MAP: Record<string, string> = {
  [`${CurrencyType.GOLD}-${OperationType.INCREASE}`]:
    WalletOperationReason.GOLD_INC_CUSTOM,
  [`${CurrencyType.GOLD}-${OperationType.DECREASE}`]:
    WalletOperationReason.GOLD_DEC_CUSTOM,
  [`${CurrencyType.POINT}-${OperationType.INCREASE}`]:
    WalletOperationReason.POINT_INC_CUSTOM,
  [`${CurrencyType.POINT}-${OperationType.DECREASE}`]:
    WalletOperationReason.POINT_DEC_CUSTOM,
  [`${CurrencyType.GAME_COIN}-${OperationType.INCREASE}`]:
    WalletOperationReason.GAME_COIN_INC_CUSTOM,
  [`${CurrencyType.GAME_COIN}-${OperationType.DECREASE}`]:
    WalletOperationReason.GAME_COIN_DEC_CUSTOM,
  [`${CurrencyType.SVIP_POINT}-${OperationType.INCREASE}`]:
    WalletOperationReason.SVIP_POINT_INC_CUSTOM,
  [`${CurrencyType.SVIP_POINT}-${OperationType.DECREASE}`]:
    WalletOperationReason.SVIP_POINT_DEC_CUSTOM
}

export const CUSTOM_CHANNEL_MAP: Record<string, string> = {
  [`${CurrencyType.MERCHANT_GOLD}-${OperationType.INCREASE}`]:
    WalletOperationChannel.MG_INC_CHANNEL_CUSTOM,
  [`${CurrencyType.MERCHANT_GOLD}-${OperationType.DECREASE}`]:
    WalletOperationChannel.MG_DEC_CHANNEL_CUSTOM
}
