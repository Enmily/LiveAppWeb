import { ref } from 'vue'
import { t } from '@/plugins/i18n'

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

export const getPageConfig = (
  qualityStatusOptions: Array<{ value: string; label: string }> = []
) => {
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
        },
        {
          label: 'Russia 俄罗区',
          value: 'RU'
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
      label: t('common.country'),
      prop: 'geoCountry',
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
      slot: 'primaryReviewLevelSlot'
    },
    {
      label: t('anchor.ultimateViewList.finalReviewLevel'),
      prop: 'qualityStatus',
      minWidth: 120,
      slot: 'qualityStatusSlot'
    },
    {
      label: t('common.remark'),
      prop: 'simpleReviewRemark',
      minWidth: 200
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
    // {
    //   label: t('anchor.ultimateViewList.agentId'),
    //   prop: 'unionBossId',
    //   width: 120
    // },
    // {
    //   label: t('anchor.ultimateViewList.oldLevel'),
    //   prop: 'oldLevel',
    //   width: 100
    // },
    {
      label: t('anchor.ultimateViewList.newLevel'),
      prop: 'newCommissionStatus',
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
    // {
    //   label: t('anchor.ultimateViewList.agentId'),
    //   prop: 'unionBossId',
    //   width: 120
    // },
    // {
    //   label: t('anchor.ultimateViewList.oldLevel'),
    //   prop: 'oldLevel',
    //   width: 100
    // },
    {
      label: t('anchor.ultimateViewList.newLevel'),
      prop: 'newCommissionStatus',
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
