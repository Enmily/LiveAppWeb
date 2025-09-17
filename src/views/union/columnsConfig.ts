import {
  getSexOptions,
  getUnionStatusMap,
  getUnionStatusOptions
} from '@/views/union/constants'
import { REGION_OPTIONS } from '@/constants/grafana'
import type { Union } from './types'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

// 获取国际化常量
const UNION_STATUS_OPTIONS = getUnionStatusOptions()
const SEX_MAP = optionArrayToMap(getSexOptions())
const UNION_STATUS_MAP = getUnionStatusMap()

export const getColumnsConfig = () => {
  // 搜索列配置
  const searchColumns = [
    {
      label: t('union.userId'),
      prop: 'idNum'
    },
    {
      label: t('union.unionName'),
      prop: 'name'
    },
    {
      label: t('common.status'),
      prop: 'status',
      valueType: 'select' as const,
      options: UNION_STATUS_OPTIONS
    },
    {
      label: '区域',
      prop: 'region',
      valueType: 'select' as const,
      options: REGION_OPTIONS
    }
  ]

  // 表格列配置
  const columns = [
    {
      type: 'index' as const,
      label: '#',
      width: 60,
      fixed: 'left' as const
    },
    {
      label: 'UID',
      prop: 'idNum',
      align: 'center' as const,
      width: 100,
      showOverflowTooltip: true
    },
    {
      label: t('union.userNickname'),
      prop: 'nickname',
      align: 'center' as const,
      minWidth: 120,
      showOverflowTooltip: true
    },
    {
      label: t('union.unionId'),
      prop: 'id',
      align: 'center' as const,
      width: 180,
      showOverflowTooltip: true
    },
    {
      label: t('union.unionName'),
      prop: 'name',
      align: 'center' as const,
      width: 120,
      showOverflowTooltip: true
    },
    {
      label: '区域',
      prop: 'region',
      align: 'center' as const,
      width: 80
    },
    {
      label: t('union.countryCode'),
      prop: 'shortCountryCode',
      align: 'center' as const,
      width: 80
    },
    {
      label: t('common.remark'),
      prop: 'remark',
      align: 'center' as const,
      width: 150,
      showOverflowTooltip: true
    },
    {
      label: t('common.sex'),
      prop: 'sex',
      align: 'center' as const,
      width: 60,
      formatter: (row: Union) => SEX_MAP[row.sex] || ''
    },
    {
      label: t('common.avatar'),
      prop: 'avatar',
      align: 'center' as const,
      slot: 'avatar',
      width: 80
    },
    {
      label: t('union.createDate'),
      prop: 'createTime',
      align: 'center' as const,
      width: 160,
      formatter: (row: Union) => {
        if (!row.createTime) {
          return ''
        }

        const date = new Date(row.createTime)

        return date.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
      }
    },
    {
      label: t('common.status'),
      prop: 'status',
      align: 'center' as const,
      width: 80,
      formatter: (row: Union) => UNION_STATUS_MAP[row.status] || ''
    },
    {
      label: t('union.action'),
      prop: 'action',
      align: 'center' as const,
      width: 200,
      slot: 'action',
      fixed: 'right' as const
    }
  ]

  return {
    searchColumns,
    columns
  }
}
