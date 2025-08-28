import { t } from '@/plugins/i18n'

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('anchorGiftInfo.search.anchorId'),
    prop: 'idNum'
  },
  {
    label: t('anchorGiftInfo.search.giftSenderId'),
    prop: 'sourceIdNum'
  },
  {
    label: t('anchorGiftInfo.search.date'),
    prop: 'queryDate',
    valueType: 'date-picker',
    fieldProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD'
    }
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'index',
    label: '#',
    fixed: 'left',
    width: 80
  },
  {
    label: t('anchorGiftInfo.table.anchorId'),
    prop: 'anchorIdNum',
    width: 120
  },
  {
    label: t('anchorGiftInfo.table.anchorNickname'),
    prop: 'anchorNickname',
    width: 120
  },
  {
    label: t('anchorGiftInfo.table.giftSenderId'),
    prop: 'senderIdNum',
    width: 100
  },
  {
    label: t('anchorGiftInfo.table.giftSenderNickname'),
    prop: 'senderNickname',
    width: 120
  },
  {
    label: t('anchorGiftInfo.table.giftAmount'),
    prop: 'sendCoinAmount',
    minWidth: 100
  },
  {
    label: t('anchorGiftInfo.table.points'),
    prop: 'points',
    minWidth: 100
  },
  {
    label: t('anchorGiftInfo.table.merchantCoinAmount'),
    prop: 'merchantCoinAmount',
    width: 100
  },
  {
    label: t('anchorGiftInfo.table.otherRecharge'),
    prop: 'otherRecharge',
    width: 100
  },
  {
    label: t('anchorGiftInfo.table.point2coinAmount'),
    prop: 'point2coinAmount'
  },
  {
    label: t('anchorGiftInfo.table.rate'),
    prop: 'rate'
  },
  {
    label: t('anchorGiftInfo.table.giftTime'),
    prop: 'giftTime',
    width: 140
  }
]
