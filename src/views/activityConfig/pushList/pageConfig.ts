import { COUNTRY_OPTIONS } from '@/constants/common'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

// 创建一个新数组，复制 COUNTRY_OPTIONS 的内容
export const countryOptions = [...COUNTRY_OPTIONS]

// 在第三个位置（索引为2）插入 CN 值
countryOptions.splice(2, 0, {
  label: 'CN',
  value: 'CN'
})

export const getPageConfig = () => {
  const publishStatusOptions = [
    {
      label: t('pushList.publishStatusOption.terminate'),
      value: 0
    },
    {
      label: t('pushList.publishStatusOption.importing'),
      value: 1
    },
    {
      label: t('pushList.publishStatusOption.waiting'),
      value: 2
    },
    {
      label: t('pushList.publishStatusOption.sending'),
      value: 3
    },
    {
      label: t('pushList.publishStatusOption.sendSuccess'),
      value: 4
    },
    {
      label: t('pushList.publishStatusOption.error'),
      value: -2
    }
  ]

  const jumpTypeOptions = [
    {
      label: t('pushList.jumpTypeOption.inviteCode'),
      value: 55
    },
    {
      label: t('pushList.jumpTypeOption.webPage'),
      value: 8
    },
    {
      label: t('pushList.jumpTypeOption.kitiVip'),
      value: 54
    },
    {
      label: t('pushList.jumpTypeOption.daily'),
      value: 52
    },
    {
      label: t('pushList.jumpTypeOption.weekly'),
      value: 53
    },
    {
      label: t('pushList.jumpTypeOption.userPersonalPage'),
      value: 51
    }
  ]

  const userPackageOptions = [
    {
      label: t('common.no'),
      value: 0
    },
    {
      label: t('common.yes'),
      value: 1
    }
  ]

  const searchColumns: SearchColumns = [
    {
      prop: 'sendTime',
      label: t('pushList.publishDate'),
      valueType: 'date-picker',
      fieldProps: {
        type: 'daterange',
        valueFormat: 'YYYY-MM-DD',
        startPlaceholder: t('common.startTime'),
        endPlaceholder: t('common.endTime')
      }
    },
    {
      label: t('pushList.publishCountry'),
      prop: 'sendCountry'
    },
    {
      label: t('pushList.jumpPosition'),
      prop: 'jumpType',
      valueType: 'select',
      options: jumpTypeOptions
    },
    {
      label: t('common.status'),
      prop: 'status',
      valueType: 'select',
      options: publishStatusOptions
    },
    {
      label: t('pushList.isUserPackage'),
      prop: 'isUserPackage',
      valueType: 'select',
      options: userPackageOptions
    }
  ]

  const tableColumns: TableColumnList = [
    {
      label: t('pushList.publishDate'),
      prop: 'sendTime',
      minWidth: 100
    },
    {
      label: 'pushId',
      prop: 'id',
      minWidth: 80
    },
    {
      label: t('pushList.publishCountry'),
      prop: 'sendCountry',
      minWidth: 90,
      formatter: row => row.sendCountry?.join(',')
    },
    {
      label: t('pushList.publishStatus'),
      prop: 'status',
      minWidth: 90,
      formatter: row => {
        const publishStatusMap = optionArrayToMap(publishStatusOptions)

        return publishStatusMap[row.status] || '-'
      }
    },
    {
      label: t('pushList.isUserPackage'),
      prop: 'isUserPackage',
      minWidth: 100,
      formatter: row => {
        const userPackageMap = optionArrayToMap(userPackageOptions)

        return userPackageMap[row.isUserPackage] || '-'
      }
    },
    {
      label: t('pushList.pushTitle'),
      prop: 'pushTitle',
      minWidth: 90,
      formatter: row => {
        try {
          const parsed = JSON.parse(row.pushTitle)

          return parsed.default || row.pushTitle
        } catch {
          return row.pushTitle || '-'
        }
      }
    },
    {
      label: t('pushList.pushContent'),
      prop: 'pushContent',
      minWidth: 100,
      formatter: row => {
        try {
          const parsed = JSON.parse(row.pushContent)

          return parsed.default || row.pushContent
        } catch {
          return row.pushContent || '-'
        }
      }
    },
    {
      label: t('pushList.jumpUrl'),
      prop: 'jumpLink',
      minWidth: 100
    },
    {
      label: t('pushList.jumpType'),
      prop: 'jumpType',
      minWidth: 120,
      formatter: row => {
        const jumpTypeMap = optionArrayToMap(jumpTypeOptions)

        return jumpTypeMap[row.jumpType] || '-'
      }
    },
    {
      label: t('pushList.pushImage'),
      prop: 'pushImage',
      slot: 'pushImage',
      minWidth: 120
    },
    {
      label: t('pushList.operator'),
      prop: 'createBy',
      minWidth: 100
    },
    {
      label: t('pushList.createTime'),
      prop: 'createTime',
      minWidth: 120
    },
    {
      label: t('common.operate'),
      width: 100,
      fixed: 'right',
      slot: 'operation'
    }
  ]

  return {
    searchColumns,
    tableColumns,
    jumpTypeOptions
  }
}
