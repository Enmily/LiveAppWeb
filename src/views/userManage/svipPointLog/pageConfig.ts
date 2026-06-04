import {
  BizTypeEnum,
  DisplayStatusEnum,
  ExchangeTypeEnum,
  IncomeTypeEnum,
  type SvipPointLogRecord
} from './types'
import { t } from '@/plugins/i18n'

// 与后端 SvipPointBizType 7 项一一对齐：先「兑换 / 兑换退款」一组，再「VIP 等级相关」一组，
// 最后「后台调整」单独一项。后端 getBizTypeDesc 里残留的 "REFRESH" / "EXPIRATION" 是死代码，
// 不会有真实流水命中（升级/失去VIP的策略类实际写的是 LEVEL_PROMOTION / LEVEL_PROMOTION_DEDUCT），
// 前端不放进筛选下拉，避免运营选了空查不到结果。
const getBizTypeOptions = () => [
  {
    label: t('svipPointLog.bizType.exchange'),
    value: BizTypeEnum.EXCHANGE
  },
  {
    label: t('svipPointLog.bizType.exchangeRefund'),
    value: BizTypeEnum.EXCHANGE_REFUND
  },
  {
    label: t('svipPointLog.bizType.levelPromotion'),
    value: BizTypeEnum.LEVEL_PROMOTION
  },
  {
    label: t('svipPointLog.bizType.levelPromotionDeduct'),
    value: BizTypeEnum.LEVEL_PROMOTION_DEDUCT
  },
  {
    label: t('svipPointLog.bizType.renewal'),
    value: BizTypeEnum.RENEWAL
  },
  {
    label: t('svipPointLog.bizType.lostVip'),
    value: BizTypeEnum.LOST_VIP
  },
  {
    label: t('svipPointLog.bizType.adminAdjust'),
    value: BizTypeEnum.ADMIN_ADJUST
  }
]

const getIncomeTypeOptions = () => [
  { label: t('svipPointLog.incomeType.in'), value: IncomeTypeEnum.IN },
  { label: t('svipPointLog.incomeType.out'), value: IncomeTypeEnum.OUT }
]

const getExchangeTypeOptions = () => [
  {
    label: t('svipPointLog.exchangeType.dressUp'),
    value: ExchangeTypeEnum.DRESS_UP
  },
  {
    label: t('svipPointLog.exchangeType.other'),
    value: ExchangeTypeEnum.OTHER
  }
]

const getDisplayStatusOptions = () => [
  {
    label: t('svipPointLog.displayStatus.none'),
    value: DisplayStatusEnum.NONE
  },
  {
    label: t('svipPointLog.displayStatus.pending'),
    value: DisplayStatusEnum.PENDING
  },
  {
    label: t('svipPointLog.displayStatus.completed'),
    value: DisplayStatusEnum.COMPLETED
  },
  {
    label: t('svipPointLog.displayStatus.revoked'),
    value: DisplayStatusEnum.REVOKED
  },
  {
    label: t('svipPointLog.displayStatus.ended'),
    value: DisplayStatusEnum.ENDED
  },
  {
    label: t('svipPointLog.displayStatus.failed'),
    value: DisplayStatusEnum.FAILED
  }
]

export const getDisplayStatusLabel = (status?: DisplayStatusEnum) => {
  const opt = getDisplayStatusOptions().find(o => o.value === status)
  return opt?.label ?? '-'
}

/**
 * 派生展示态对应的 element-plus tag 类型。
 * 与 PointLogList.vue 表格里的 tag 颜色保持一致：未变化的部分保留原来的 warning/success/info 兜底。
 */
export const getDisplayStatusTagType = (
  status?: DisplayStatusEnum
): 'success' | 'warning' | 'danger' | 'info' => {
  switch (status) {
    case DisplayStatusEnum.PENDING:
      return 'warning'
    case DisplayStatusEnum.COMPLETED:
      return 'success'
    case DisplayStatusEnum.REVOKED:
    case DisplayStatusEnum.FAILED:
      return 'danger'
    default:
      return 'info'
  }
}

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('svipPointLog.search.idNum'),
      prop: 'idNum',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.idNum'),
        clearable: true
      }
    },
    {
      label: t('common.country'),
      prop: 'country',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.country'),
        clearable: true
      }
    },
    {
      label: t('svipPointLog.search.bizType'),
      prop: 'bizType',
      valueType: 'select',
      options: getBizTypeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('svipPointLog.search.incomeType'),
      prop: 'incomeType',
      valueType: 'select',
      options: getIncomeTypeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('svipPointLog.search.exchangeNo'),
      prop: 'exchangeNo',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.exchangeNo'),
        clearable: true
      }
    },
    {
      label: t('svipPointLog.search.exchangeProduct'),
      prop: 'exchangeProduct',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.exchangeProduct'),
        clearable: true
      }
    },
    {
      label: t('svipPointLog.search.dressId'),
      prop: 'dressId',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.dressId'),
        clearable: true
      }
    },
    {
      label: t('svipPointLog.search.exchangeType'),
      prop: 'exchangeType',
      valueType: 'select',
      options: getExchangeTypeOptions(),
      fieldProps: { clearable: true }
    },
    {
      label: t('svipPointLog.search.timeRange'),
      prop: 'time',
      valueType: 'date-picker',
      colProps: { md: 24, lg: 16 },
      fieldProps: {
        type: 'datetimerange',
        valueFormat: 'YYYY-MM-DD HH:mm:ss'
      }
    },
    {
      // 派生展示态六态筛选：覆盖「待完成 / 已完成 / 已撤回 / 已结束 / 已失败 / 无」全部场景。
      label: t('svipPointLog.search.displayStatus'),
      prop: 'displayStatuses',
      valueType: 'select',
      options: getDisplayStatusOptions(),
      fieldProps: { clearable: true, multiple: true }
    },
    {
      // 操作人筛选（运营用户名 contains）：与表格「操作人」列同源；
      // 仅对兑换/退款流水有效，非兑换流水（LEVEL_PROMOTION 等）传值会被过滤掉。
      label: t('svipPointLog.search.operator'),
      prop: 'lastOperator',
      valueType: 'input',
      fieldProps: {
        placeholder: t('svipPointLog.search.placeholders.operator'),
        clearable: true
      }
    }
  ]

  const pointLogTableColumns: TableColumnList = [
    {
      type: 'index',
      label: t('svipPointLog.table.index'),
      width: 60,
      fixed: 'left'
    },
    {
      label: t('svipPointLog.table.idNum'),
      prop: 'idNum',
      width: 100,
      formatter: (row: SvipPointLogRecord) => row.idNum ?? '-'
    },
    {
      label: t('common.country'),
      prop: 'country',
      width: 80,
      formatter: (row: SvipPointLogRecord) => row.country ?? '-'
    },
    {
      label: t('svipPointLog.table.nickname'),
      prop: 'nickname',
      width: 120,
      showOverflowTooltip: true,
      formatter: (row: SvipPointLogRecord) => row.nickname ?? '-'
    },
    {
      // 发放对象：
      //   - 代兑换：后端回填收件人 idNum / nickname，列显示收件人；
      //   - 自兑换 / 非兑换流水：后端兜底为付款人自己，列显示付款人 idNum / nickname；
      //   - 老数据兜底：仍允许 fallback 到 row.idNum / row.nickname，避免空白。
      label: t('svipPointLog.table.recipientIdNum'),
      prop: 'recipientIdNum',
      width: 110,
      formatter: (row: SvipPointLogRecord) =>
        row.recipientIdNum ?? row.idNum ?? '-'
    },
    {
      label: t('svipPointLog.table.recipientNickname'),
      prop: 'recipientNickname',
      width: 140,
      showOverflowTooltip: true,
      formatter: (row: SvipPointLogRecord) =>
        row.recipientNickname ?? row.nickname ?? '-'
    },
    {
      label: t('svipPointLog.table.mobile'),
      prop: 'mobile',
      width: 120,
      formatter: (row: SvipPointLogRecord) => row.mobile ?? '-'
    },
    {
      label: t('svipPointLog.table.bizType'),
      prop: 'bizTypeDesc',
      width: 140
    },
    {
      label: t('svipPointLog.table.incomeType'),
      prop: 'incomeTypeDesc',
      width: 80
    },
    {
      label: t('svipPointLog.table.exchangeNo'),
      prop: 'exchangeNo',
      width: 140,
      showOverflowTooltip: true
    },
    {
      label: t('svipPointLog.table.exchangeType'),
      prop: 'exchangeTypeDesc',
      width: 100
    },
    {
      label: t('svipPointLog.table.exchangeProduct'),
      prop: 'exchangeProduct',
      width: 140,
      showOverflowTooltip: true
    },
    {
      label: t('svipPointLog.table.dressId'),
      prop: 'dressId',
      width: 100,
      formatter: row => row.dressId ?? '-'
    },
    { label: t('svipPointLog.table.unitPrice'), prop: 'unitPrice', width: 80 },
    { label: t('svipPointLog.table.quantity'), prop: 'quantity', width: 80 },
    { label: t('svipPointLog.table.amount'), prop: 'amount', width: 100 },
    { label: t('svipPointLog.table.balance'), prop: 'balance', width: 120 },
    { label: t('svipPointLog.table.time'), prop: 'createdAt', width: 180 },
    {
      // 派生六态：服务端按 status + 72h + 装扮过期统一推导，前端按 displayStatus 直接渲染。
      label: t('svipPointLog.table.displayStatus'),
      prop: 'displayStatus',
      slot: 'displayStatus',
      width: 110,
      fixed: 'right'
    },
    {
      label: t('svipPointLog.table.operator'),
      prop: 'lastOperator',
      width: 120,
      formatter: row => row.lastOperator || '-',
      fixed: 'right'
    },
    {
      label: t('common.operate'),
      slot: 'operation',
      width: 200,
      fixed: 'right'
    }
  ]

  return { searchColumns, pointLogTableColumns }
}
