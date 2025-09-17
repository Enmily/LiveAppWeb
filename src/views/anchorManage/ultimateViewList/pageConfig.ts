import { h, ref } from 'vue'
import { t } from '@/plugins/i18n'

export const qualityStatusOptions = [
  { value: 'NORMAL', label: 'Normal' },
  { value: 'SELECTED', label: 'Selected' },
  { value: 'Star', label: 'Star' },
  { value: 'CHALLENGER', label: 'Challenger' }
]
// 获取状态标签
const getStatusLabel = (status: string | null | undefined) => {
  if (!status) {
    return t('anchor.ultimateViewList.unknown')
  }
  const statusMap: Record<string, string> = {
    preliminary: t('anchor.ultimateViewList.pendingPreliminary'),
    final: t('anchor.ultimateViewList.pendingFinal'),
    approved: t('anchor.ultimateViewList.approved')
  }

  return statusMap[status.toLowerCase()] || t('anchor.ultimateViewList.unknown')
}

// JSX Span 渲染
const jsxSpan = (val: number | null | undefined) => {
  const color = getActionColor(val)
  const backgroundColor = getActionBackgroundColor(val)
  const text = getFinalReviewLevelLabel(val)

  return h('span', { style: { color, backgroundColor } }, text)
}

// 获取操作颜色
const getActionColor = (action: number | null | undefined) => {
  const colorMap: Record<number, string> = {
    1: 'blue',
    2: 'green',
    3: 'red',
    6: 'orange'
  }

  return colorMap[action] || 'default'
}

// 获取操作背景颜色
const getActionBackgroundColor = (action: number | null | undefined) => {
  const backgroundColorMap: Record<number, string> = {
    1: 'lightblue',
    2: 'lightgreen',
    3: 'lightcoral',
    6: 'lightyellow'
  }

  return backgroundColorMap[action] || 'transparent'
}

// 获取终审等级标签
const getFinalReviewLevelLabel = (level: number | null | undefined) => {
  if (!level) {
    return '-'
  }

  const levelMap: Record<number, string> = {
    1: 'Normal',
    2: 'Selected',
    3: 'Star',
    6: 'Challenger'
  }

  return levelMap[level] || 'Unknown'
}

export const getPageConfig = () => {
  // 搜索表单配置
  const searchColumns = ref<SearchColumns>([
    {
      label: t('anchor.ultimateViewList.userName'),
      prop: 'nickname'
    },
    {
      label: t('anchor.ultimateViewList.userId'),
      prop: 'idNum'
    },
    {
      label: t('anchor.ultimateViewList.region'),
      prop: 'regionCode',
      valueType: 'select',
      options: [
        {
          label: 'ALL 全部',
          value: ''
        },
        {
          label: 'Turkey 土耳其',
          value: 'TR'
        },
        {
          label: 'Middle East 中东',
          value: 'AR'
        }
      ]
    },
    {
      label: t('anchor.ultimateViewList.guildName'),
      prop: 'unionName'
    },
    {
      label: t('anchor.ultimateViewList.timeRange'),
      prop: 'timeRanger',
      valueType: 'date-picker',
      fieldProps: {
        type: 'daterange',
        valueFormat: 'YYYY-MM-DD'
      }
    },
    {
      label: t('anchor.ultimateViewList.auditStatus'),
      prop: 'reviewStatus',
      valueType: 'select',
      options: [
        {
          label: t('anchor.ultimateViewList.pendingPreliminary'),
          value: 'preliminary'
        },
        {
          label: t('anchor.ultimateViewList.pendingFinal'),
          value: 'final'
        },
        {
          label: t('anchor.ultimateViewList.approved'),
          value: 'approved'
        }
      ]
    },
    {
      label: t('anchor.ultimateViewList.anchorFinalLevel'),
      prop: 'qualityStatus',
      valueType: 'select',
      options: qualityStatusOptions
    }
  ])

  // 表格列配置
  const tableColumns: TableColumnList = [
    {
      type: 'selection',
      width: 55
    },
    {
      label: t('common.index'),
      type: 'index',
      width: 60
    },
    {
      label: t('anchor.ultimateViewList.anchorName'),
      prop: 'nickname',
      minWidth: 120
    },
    {
      label: t('anchor.ultimateViewList.tableAnchorId'),
      prop: 'idNum',
      minWidth: 120
    },
    {
      label: t('anchor.ultimateViewList.tableAgentId'),
      prop: 'unionBossIdNum',
      minWidth: 120
    },
    {
      label: t('anchor.ultimateViewList.guildName'),
      prop: 'unionName',
      minWidth: 120
    },
    {
      label: t('anchor.ultimateViewList.region'),
      prop: 'regionCode',
      minWidth: 100
    },
    {
      label: t('anchor.ultimateViewList.auditStatus'),
      prop: 'status',
      minWidth: 100,
      cellRenderer: ({ row }) => getStatusLabel(row.status)
    },
    {
      label: t('anchor.ultimateViewList.primaryReviewLevel'),
      prop: 'primaryReviewLevel',
      minWidth: 120,
      cellRenderer: ({ row }) =>
        getFinalReviewLevelLabel(row.primaryReviewLevel)
    },
    {
      label: t('anchor.ultimateViewList.finalReviewLevel'),
      prop: 'qualityStatus',
      minWidth: 120,
      cellRenderer: ({ row }) => jsxSpan(row.qualityStatus)
    },
    {
      label: t('anchor.ultimateViewList.applicationTime'),
      prop: 'createTime',
      minWidth: 180
    },
    {
      label: t('anchor.ultimateViewList.finalReviewTime'),
      prop: 'finalReviewTime',
      minWidth: 180
    },
    {
      label: t('common.operate'),
      prop: 'action',
      slot: 'action',
      width: 100,
      fixed: 'right'
    }
  ]

  // 成功表格列配置
  const successColumns: TableColumnList = [
    {
      label: t('anchor.ultimateViewList.anchorId'),
      prop: 'anchorId',
      width: 120
    },
    {
      label: t('anchor.ultimateViewList.agentId'),
      prop: 'unionBossId',
      width: 120
    },
    // {
    //   label: t('anchor.ultimateViewList.oldLevel'),
    //   prop: 'oldLevel',
    //   width: 100
    // },
    {
      label: t('anchor.ultimateViewList.newLevel'),
      prop: 'newLevel',
      width: 100
    },
    {
      label: t('anchor.ultimateViewList.result'),
      prop: 'message',
      minWidth: 200
    }
  ]

  // 失败表格列配置
  const failColumns: TableColumnList = [
    {
      label: t('anchor.ultimateViewList.anchorId'),
      prop: 'anchorId',
      width: 120
    },
    {
      label: t('anchor.ultimateViewList.agentId'),
      prop: 'unionBossId',
      width: 120
    },
    // {
    //   label: t('anchor.ultimateViewList.oldLevel'),
    //   prop: 'oldLevel',
    //   width: 100
    // },
    {
      label: t('anchor.ultimateViewList.newLevel'),
      prop: 'newLevel',
      width: 100
    },
    {
      label: t('anchor.ultimateViewList.result'),
      prop: 'message',
      minWidth: 200
    }
  ]

  return {
    searchColumns,
    tableColumns,
    successColumns,
    failColumns
  }
}
