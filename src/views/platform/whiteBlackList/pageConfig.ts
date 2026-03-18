import { AttributeTypeEnum, ListCategoryEnum } from './types'
import { ConfigStatus } from '@/constants/common'
import { ElTag } from 'element-plus'
import { h } from 'vue'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

// 名单类型选项
export const getListCategoryOptions = () => [
  { value: undefined, label: t('common.all') },
  {
    value: ListCategoryEnum.WHITELIST,
    label: t('whiteBlackList.listCategory.whiteList')
  },
  {
    value: ListCategoryEnum.BLACKLIST,
    label: t('whiteBlackList.listCategory.blackList')
  }
]

// 属性类型选项
export const getAttributeTypeOptions = () => [
  {
    value: AttributeTypeEnum.ID_NUM_ACCOUNT,
    label: t('whiteBlackList.attributeType.idNumAccount')
  },
  {
    value: AttributeTypeEnum.USER_ID_ACCOUNT,
    label: t('whiteBlackList.attributeType.userIdAccount')
  },
  {
    value: AttributeTypeEnum.IP,
    label: t('whiteBlackList.attributeType.ip')
  },
  {
    value: AttributeTypeEnum.DEVICE_ID,
    label: t('whiteBlackList.attributeType.deviceId')
  },
  {
    value: AttributeTypeEnum.OTHER_ID,
    label: t('whiteBlackList.attributeType.otherId')
  }
]

// 状态选项
export const getStatusOptions = () => [
  { label: t('status.enabled'), value: ConfigStatus.ON },
  { label: t('status.disabled'), value: ConfigStatus.OFF }
]

export const getPageConfig = () => {
  // 搜索列配置
  const searchColumns: SearchColumns = [
    {
      label: t('whiteBlackList.search.businessGroup'),
      prop: 'businessGroup',
      valueType: 'input',
      fieldProps: {
        placeholder: t('whiteBlackList.placeholders.businessGroup'),
        clearable: true
      }
    },
    {
      label: t('whiteBlackList.search.businessName'),
      prop: 'businessName',
      valueType: 'input',
      fieldProps: {
        placeholder: t('whiteBlackList.placeholders.businessName'),
        clearable: true
      }
    },
    {
      label: t('whiteBlackList.search.listCategory'),
      prop: 'listCategory',
      valueType: 'select',
      fieldProps: {
        placeholder: t('whiteBlackList.placeholders.listCategory'),
        clearable: true
      },
      options: [
        {
          value: ListCategoryEnum.WHITELIST,
          label: t('whiteBlackList.listCategory.whiteList')
        },
        {
          value: ListCategoryEnum.BLACKLIST,
          label: t('whiteBlackList.listCategory.blackList')
        }
      ]
    },
    {
      label: t('whiteBlackList.search.attributeType'),
      prop: 'attributeType',
      valueType: 'select',
      options: getAttributeTypeOptions(),
      fieldProps: {
        placeholder: t('whiteBlackList.placeholders.attributeType'),
        clearable: true
      }
    },
    {
      label: t('whiteBlackList.search.configValue'),
      prop: 'configValue',
      valueType: 'input',
      fieldProps: {
        placeholder: t('whiteBlackList.placeholders.configValue'),
        clearable: true
      }
    }
  ]

  // 业务配置表格列配置
  const businessConfigTableColumns: TableColumnList = [
    {
      label: '#',
      type: 'index',
      fixed: 'left',
      width: 100
    },
    {
      label: t('whiteBlackList.table.businessGroup'),
      prop: 'businessGroup',
      width: 200
    },
    {
      label: t('whiteBlackList.table.businessName'),
      prop: 'businessName',
      width: 200
    },
    {
      label: t('whiteBlackList.table.listCategory'),
      prop: 'listCategory',
      width: 200,
      formatter: row =>
        optionArrayToMap(getListCategoryOptions())[row.listCategory] || '-'
    },
    {
      label: t('whiteBlackList.table.businessDescription'),
      prop: 'businessDescription'
    }
  ]

  // 具体配置表格列配置
  const specificConfigTableColumns: TableColumnList = [
    {
      type: 'selection',
      width: 55,
      fixed: 'left'
    },
    {
      label: '#',
      type: 'index',
      fixed: 'left',
      width: 100
    },
    {
      label: t('whiteBlackList.table.belongedBusinessGroup'),
      prop: 'businessGroup',
      width: 120
    },
    {
      label: t('whiteBlackList.table.belongedBusinessName'),
      prop: 'businessName',
      width: 120
    },
    {
      label: t('whiteBlackList.table.businessDescription'),
      prop: 'businessDescription',
      width: 200
    },
    {
      label: t('whiteBlackList.table.listCategory'),
      prop: 'listCategory',
      width: 120,
      formatter: row =>
        optionArrayToMap(getListCategoryOptions())[row.listCategory] || '-'
    },
    {
      label: t('whiteBlackList.table.attributeType'),
      prop: 'attributeType',
      width: 120,
      formatter: row =>
        optionArrayToMap(getAttributeTypeOptions())[row.attributeType] || '-'
    },
    {
      label: t('whiteBlackList.table.configValue'),
      prop: 'configValue',
      width: 120
    },
    {
      label: t('whiteBlackList.table.updateBy'),
      prop: 'updateBy',
      width: 120
    },
    {
      label: t('whiteBlackList.table.isActive'),
      prop: 'isActive',
      width: 120,
      formatter: row => {
        const statusMap = optionArrayToMap(getStatusOptions())
        const status = statusMap[row.isActive]

        return h(
          ElTag,
          { type: row.isActive === ConfigStatus.ON ? 'success' : 'danger' },
          { default: () => status }
        )
      }
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      fixed: 'right'
    }
  ]

  return {
    searchColumns,
    businessConfigTableColumns,
    specificConfigTableColumns
  }
}
