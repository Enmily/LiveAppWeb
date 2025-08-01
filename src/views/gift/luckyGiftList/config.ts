import { t } from '@/plugins/i18n'

export const getColumns = [
  {
    label: t('gift.luckyGiftList.giftId'),
    prop: 'giftId',
    sortable: true
  },
  {
    label: t('gift.luckyGiftList.sendCount'),
    sortable: true,
    prop: 'sendCount'
  },
  {
    label: t('gift.luckyGiftList.winMultiplier'),
    sortable: true,
    prop: 'winMultiplier'
  },
  {
    label: t('gift.luckyGiftList.winAmount'),
    sortable: true,
    prop: 'winCount'
  },
  {
    label: t('gift.luckyGiftList.sendUserId'),
    prop: 'sendUserId'
  },
  {
    label: t('gift.luckyGiftList.receiveUserId'),
    prop: 'receiveUserId'
  },
  {
    label: t('gift.luckyGiftList.sendTime'),
    prop: 'sendTimeStr',
    sortable: true
  }
]
