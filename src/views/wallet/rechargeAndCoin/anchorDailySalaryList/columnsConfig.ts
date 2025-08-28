import { t } from '@/plugins/i18n'

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('anchorDailySalary.search.anchorId'),
    prop: 'idNum'
  },
  {
    label: t('anchorDailySalary.search.date'),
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
    label: t('anchorDailySalary.columns.anchorId'),
    prop: 'idNum'
  },
  {
    label: t('anchorDailySalary.columns.nickname'),
    prop: 'nickname'
  },
  {
    label: t('anchorDailySalary.columns.totalGiftPoints'),
    prop: 'totalGiftPoints'
  },
  {
    label: t('anchorDailySalary.columns.withdrawablePoints'),
    prop: 'withdrawablePoints'
  },
  {
    label: t('anchorDailySalary.columns.delayedPoints'),
    prop: 'delayedPoints'
  },
  {
    label: t('anchorDailySalary.columns.safeRatio'),
    prop: 'safeRatio'
  },
  {
    label: t('anchorDailySalary.columns.levelCode'),
    prop: 'levelCode'
  },
  {
    label: t('anchorDailySalary.columns.giftDate'),
    prop: 'giftDate'
  }
]
