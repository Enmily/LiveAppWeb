import { RulePageStatusEnum, RulePageTypeEnum } from './types'
import { ElTag } from 'element-plus'
import { h } from 'vue'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

// 页面类型选项
export const getPageTypeOptions = () => [
  {
    value: RulePageTypeEnum.TEMPLATE_CONFIG,
    label: t('lowcodeRulePage.pageType.templateConfig')
  },
  {
    value: RulePageTypeEnum.RICH_TEXT,
    label: t('lowcodeRulePage.pageType.richText')
  },
  {
    value: RulePageTypeEnum.IMAGE,
    label: t('lowcodeRulePage.pageType.image')
  }
]

// 状态选项
export const getStatusOptions = () => [
  {
    value: RulePageStatusEnum.ENABLED,
    label: t('lowcodeRulePage.status.enabled')
  },
  {
    value: RulePageStatusEnum.DISABLED,
    label: t('lowcodeRulePage.status.disabled')
  }
]

// 内容样式选项（卡片/块/段落通用，后续可按需扩展）
export const getContentStyleOptions = () => [
  { value: 'default', label: t('lowcodeRulePage.styleOptions.default') }
]

// 多语言选项（内容按语言区分，不同语言对应不同 page_content）
export const getLangOptions = () => [
  { value: 'zh-CN', label: t('lowcodeRulePage.langs.zh-CN') },
  { value: 'en', label: t('lowcodeRulePage.langs.en') },
  { value: 'ar', label: t('lowcodeRulePage.langs.ar') },
  { value: 'ru', label: t('lowcodeRulePage.langs.ru') },
  { value: 'tr', label: t('lowcodeRulePage.langs.tr') }
]

export const getPageConfig = () => {
  // 搜索列配置
  const searchColumns: SearchColumns = [
    {
      label: t('lowcodeRulePage.search.pageKey'),
      prop: 'pageKey',
      valueType: 'input',
      fieldProps: {
        placeholder: t('lowcodeRulePage.placeholders.pageKey'),
        clearable: true
      }
    },
    {
      label: t('lowcodeRulePage.search.pageName'),
      prop: 'pageName',
      valueType: 'input',
      fieldProps: {
        placeholder: t('lowcodeRulePage.placeholders.pageName'),
        clearable: true
      }
    },
    {
      label: t('lowcodeRulePage.search.pageType'),
      prop: 'pageType',
      valueType: 'select',
      options: getPageTypeOptions(),
      fieldProps: {
        placeholder: t('lowcodeRulePage.placeholders.pageType'),
        clearable: true
      }
    },
    {
      label: t('lowcodeRulePage.search.status'),
      prop: 'status',
      valueType: 'select',
      options: getStatusOptions(),
      fieldProps: {
        placeholder: t('lowcodeRulePage.placeholders.status'),
        clearable: true
      }
    }
  ]

  // 规则页表格列配置
  const rulePageTableColumns: TableColumnList = [
    { label: '#', type: 'index', fixed: 'left', width: 70 },
    { label: t('lowcodeRulePage.table.id'), prop: 'id', width: 120 },
    {
      label: t('lowcodeRulePage.table.pageKey'),
      prop: 'pageKey',
      minWidth: 160
    },
    {
      label: t('lowcodeRulePage.table.pageName'),
      prop: 'pageName',
      minWidth: 160
    },
    {
      label: t('lowcodeRulePage.table.pageType'),
      prop: 'pageType',
      width: 120,
      formatter: row =>
        optionArrayToMap(getPageTypeOptions())[row.pageType] || '-'
    },
    {
      label: t('lowcodeRulePage.table.status'),
      prop: 'status',
      width: 100,
      formatter: row =>
        h(
          ElTag,
          {
            type: row.status === RulePageStatusEnum.ENABLED ? 'success' : 'info'
          },
          {
            default: () =>
              optionArrayToMap(getStatusOptions())[row.status] || '-'
          }
        )
    },
    {
      label: t('lowcodeRulePage.table.publishedAt'),
      prop: 'publishedAt',
      width: 180,
      formatter: row => row.publishedAt || '-'
    },
    {
      label: t('lowcodeRulePage.table.updatedAt'),
      prop: 'updatedAt',
      width: 180,
      formatter: row => row.updatedAt || '-'
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      fixed: 'right',
      width: 200
    }
  ]

  return { searchColumns, rulePageTableColumns }
}
