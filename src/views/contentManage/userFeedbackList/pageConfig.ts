import { t } from '@/plugins/i18n'

export const getNewFeedbackType = () => [
  {
    label: t('userFeedbackList.feedbackType.downloadIssue'),
    value: '1'
  },
  {
    label: t('userFeedbackList.feedbackType.memberPayment'),
    value: '2'
  },
  {
    label: t('userFeedbackList.feedbackType.chapterImage'),
    value: '3'
  },
  {
    label: t('userFeedbackList.feedbackType.appExperience'),
    value: '4'
  },
  {
    label: t('userFeedbackList.feedbackType.lagNotSmooth'),
    value: '5'
  },
  {
    label: t('userFeedbackList.feedbackType.other'),
    value: '6'
  }
]

export const getHandleFlagOptions = () => [
  {
    label: t('userFeedbackList.handleFlagOptions.unprocessed'),
    value: 0
  },
  {
    label: t('userFeedbackList.handleFlagOptions.processed'),
    value: 1
  }
]

export const getPageConfig = () => {
  const feedbackTypeOptions = [
    {
      label: t('userFeedbackList.feedbackType.downloadIssue'),
      value: '下载/加载问题'
    },
    {
      label: t('userFeedbackList.feedbackType.memberPayment'),
      value: '会员付费问题'
    },
    {
      label: t('userFeedbackList.feedbackType.chapterImage'),
      value: '章节/图片问题'
    },
    {
      label: t('userFeedbackList.feedbackType.appExperience'),
      value: 'APP体验问题'
    },
    {
      label: t('userFeedbackList.feedbackType.lagNotSmooth'),
      value: '卡顿/不流畅'
    },
    {
      label: t('userFeedbackList.feedbackType.other'),
      value: '其他'
    }
  ]

  const regionOptions = [
    {
      label: 'AR',
      value: 'AR'
    },
    {
      label: 'TR',
      value: 'TR'
    },
    {
      label: 'OTHER',
      value: 'OTHER'
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('common.memberID'),
      prop: 'idNum'
    },
    {
      label: t('common.region'),
      prop: 'regionCode',
      valueType: 'select',
      options: regionOptions
    },
    {
      label: t('userFeedbackList.feedbackTypeLabel'),
      prop: 'feedbackType',
      valueType: 'select',
      options: feedbackTypeOptions
    },
    {
      label: t('userFeedbackList.handleFlagLabel'),
      prop: 'handleFlag',
      valueType: 'select',
      options: getHandleFlagOptions()
    },
    {
      label: t('userFeedbackList.timeLabel'),
      prop: 'time',
      valueType: 'date-picker',
      fieldProps: {
        type: 'daterange',
        valueFormat: 'YYYY-MM-DD'
      }
    },
    {
      label: t('userFeedbackList.contentLabel'),
      prop: 'content'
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
      label: t('userFeedbackList.idNum'),
      prop: 'idNum'
    },
    {
      label: t('userFeedbackList.nickname'),
      prop: 'nickname'
    },
    {
      label: t('userFeedbackList.feedbackTypeLabel'),
      prop: 'feedbackType'
    },
    {
      label: t('userFeedbackList.userInputId'),
      prop: 'extraInfo',
      formatter: row => row.extraInfo?.uploadIdNum || '-'
    },
    {
      label: t('userFeedbackList.contentLabel'),
      minWidth: 120,
      prop: 'content'
    },
    {
      label: t('userFeedbackList.imgUrl'),
      prop: 'imgUrl',
      slot: 'imgUrlSlot'
    },
    {
      label: t('userFeedbackList.contactWay'),
      prop: 'contactWay'
    },
    {
      label: t('userFeedbackList.createTime'),
      prop: 'createTime'
    },
    {
      label: t('userFeedbackList.handleTime'),
      prop: 'handleTime'
    },
    {
      label: t('userFeedbackList.handleResult'),
      prop: 'handleFlag',
      formatter: row =>
        row.handleFlag === 0
          ? t('userFeedbackList.handleFlagOptions.unprocessed')
          : t('userFeedbackList.handleFlagOptions.processed')
    },
    {
      label: t('common.operate'),
      prop: 'operation',
      slot: 'operation',
      fixed: 'right',
      width: 120
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
