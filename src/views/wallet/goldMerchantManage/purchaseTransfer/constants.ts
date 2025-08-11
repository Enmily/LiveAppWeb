import { t } from '@/plugins/i18n'

export enum TransactionStatusEnum {
  PENDING_CONFIRMATION = 0,
  SUCCESS = 1,
  REJECTED = 2,
  FAILED = 3,
  CANCELLED = 4,
  WITHDRAWN = 5
}

export enum TransactionTypeEnum {
  MERCHANT_PURCHASE = 0,
  ANCHOR_TRANSFER = 1
}

export function getConstants() {
  const TRANSACTION_STATUS = [
    {
      label: t('common.all'),
      value: ''
    },
    {
      label: t('wallet.purchaseTransfer.anchorConfirming'),
      value: TransactionStatusEnum.PENDING_CONFIRMATION
    },
    {
      label: t('common.transactionSuccess'),
      value: TransactionStatusEnum.SUCCESS
    },
    {
      label: t('wallet.purchaseTransfer.anchorReject'),
      value: TransactionStatusEnum.REJECTED
    },
    {
      label: t('common.transactionFailed'),
      value: TransactionStatusEnum.FAILED
    },
    {
      label: t('wallet.purchaseTransfer.canceled'),
      value: TransactionStatusEnum.CANCELLED
    },
    {
      label: t('wallet.purchaseTransfer.withdraw'),
      value: TransactionStatusEnum.WITHDRAWN
    }
  ]
  const TRANSACTION_TYPE = [
    {
      label: t('common.all'),
      value: ''
    },
    {
      label: t('wallet.purchaseTransfer.merchantPurchase'),
      value: TransactionTypeEnum.MERCHANT_PURCHASE
    },
    {
      label: t('wallet.purchaseTransfer.anchorTransfer'),
      value: TransactionTypeEnum.ANCHOR_TRANSFER
    }
  ]

  return { TRANSACTION_STATUS, TRANSACTION_TYPE }
}
