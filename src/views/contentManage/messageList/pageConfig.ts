import dayjs from 'dayjs'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const messageTypeOptions = [
    {
      label: t('common.all'),
      value: -1
    },
    { label: t('messageList.messageType.system'), value: 1 },
    { label: t('messageList.messageType.jumpLink'), value: 2 }
  ]

  const statusOptions = [
    { label: t('common.all'), value: -1 },
    { label: t('messageList.status.notSent'), value: 0 },
    { label: t('messageList.status.sending'), value: 1 },
    { label: t('messageList.status.sent'), value: 2 },
    { label: t('messageList.status.sendFailed'), value: 3 },
    { label: t('messageList.status.aborted'), value: 4 }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('common.title'),
      prop: 'title'
    },
    {
      label: t('messageList.content'),
      prop: 'content'
    },
    {
      label: t('messageList.messageTypeLabel'),
      prop: 'messageType',
      valueType: 'select',
      options: messageTypeOptions,
      fieldProps: {
        allowClear: true,
        placeholder: t('common.all')
      }
    },
    {
      label: t('common.status'),
      prop: 'status',
      valueType: 'select',
      options: statusOptions
    }
  ]

  const regionCodeOptions = [
    { label: '土耳其 Turkey', value: 'TR' },
    { label: '中东 MENA', value: 'AR' },
    { label: '中国 CN', value: 'CN' }
  ]

  const tableColumns: TableColumnList = [
    {
      label: '#',
      type: 'index',
      width: 55
    },
    {
      label: t('messageList.messageTypeLabel'),
      prop: 'messageType',
      minWidth: 90,
      formatter: (row, column, value) => {
        const statusMap = optionArrayToMap(messageTypeOptions)

        return statusMap[value] || '-'
      }
    },
    {
      label: t('messageList.sendCountry'),
      prop: 'regionCode',
      minWidth: 130,
      formatter: (row, column, val) =>
        optionArrayToMap(regionCodeOptions)[val] || '-'
    },
    {
      label: t('messageList.sendLanguage'),
      prop: 'languageLang',
      minWidth: 90,
      formatter: (row, column, val) => val || '-'
    },
    {
      label: t('messageList.isUserPackage'),
      prop: 'isGroupPacket',
      minWidth: 100,
      formatter: (row, column, val) => (val ? '是' : '否')
    },
    {
      label: t('messageList.publishTime'),
      prop: 'sendTime',
      minWidth: 90,
      formatter: (row, column, val) => {
        if (val) {
          return dayjs(val).format('YYYY-MM-DD HH:mm:ss')
        }
        return '-'
      }
    },
    {
      label: t('common.title'),
      prop: 'title',
      width: 150
    },
    {
      label: t('messageList.content'),
      prop: 'content',
      width: 300
    },
    {
      label: t('common.createTime'),
      prop: 'createTime',
      minWidth: 90
    },
    {
      label: t('messageList.operator'),
      prop: 'createBy'
    },
    {
      label: t('common.status'),
      prop: 'status',
      formatter: (row, column, val) => {
        const statusMap = optionArrayToMap(statusOptions)

        return statusMap[val] || '-'
      }
    },
    {
      label: t('common.operate'),
      width: 100,
      slot: 'operation',
      fixed: 'right'
    }
  ]

  const langOptions = [
    { label: 'ALL', value: 'ALL' },
    { label: 'TR', value: 'TR' },
    { label: 'AR', value: 'AR' },
    { label: 'EN', value: 'EN' }
  ]

  const jumpTypeOptions = [
    { label: t('messageList.inner'), value: 0 },
    { label: 'H5', value: 1 }
  ]

  const innerJumpTypeOptions = [
    { label: t('messageList.jumpType.innerLive'), value: 1 },
    { label: t('messageList.jumpType.innerMatch'), value: 2 },
    { label: t('messageList.jumpType.innerMessage'), value: 3 },
    { label: t('messageList.jumpType.innerMatchMessage'), value: 4 },
    { label: t('messageList.jumpType.anchorDataCenter'), value: 5 },
    { label: t('messageList.jumpType.bindInviteCode'), value: 6 },
    { label: t('messageList.jumpType.bindPhone'), value: 7 },
    { label: t('messageList.jumpType.innerWebPage'), value: 8 },
    { label: t('messageList.jumpType.accountSecurity'), value: 9 },
    { label: t('messageList.jumpType.privacyPolicy'), value: 10 },
    { label: t('messageList.jumpType.registerAgreement'), value: 11 },
    { label: t('messageList.jumpType.recharge'), value: 12 }
    // { label: t('messageList.jumpType.coinMerchantTrade'), value: 13 },
    // {
    //   label: t('messageList.jumpType.coinMerchantExchange'),
    //   value: 14
    // },
    // {
    //   label: t('messageList.jumpType.coinMerchantRecord'),
    //   value: 15
    // },
    // { label: t('messageList.jumpType.systemMessage'), value: 16 }
  ]

  return {
    searchColumns,
    tableColumns,
    messageTypeOptions,
    regionCodeOptions,
    langOptions,
    jumpTypeOptions,
    innerJumpTypeOptions
  }
}
