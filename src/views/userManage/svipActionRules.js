// SVIP 兑换订单后台操作可见性规则。
//
// 服务端已统一派生 displayStatus（六态）+ canRevoke（72h 内 SUCCESS 且非装扮过期）。
// 前端直接消费这两个字段决定按钮可见性，不要再用 status + 72h + rewardCode 自己推导，
// 否则装扮已穿戴过期、72h 边界判定等场景非常容易和后端口径不一致。
//
// 与后端 SvipExchangeOrderDisplayStatusEnum 一一对应：
//   0 NONE / 1 PENDING / 2 COMPLETED / 3 REVOKED / 4 ENDED / 5 FAILED

const ISSUE_TYPE_AUTO = 0
const ISSUE_TYPE_MANUAL = 1

const DISPLAY_STATUS_PENDING = 1
const DISPLAY_STATUS_COMPLETED = 2

// 持久 status：仅 svipExchangeOrder（开发兜底页）的「重试 / 标失败」按钮用，需要直接判定 WAIT_MANUAL。
const ORDER_STATUS_WAIT_MANUAL = 3

// 流水页（svipPointLog）：运营工位
//
// - 完成发放 / 标记失败：仅对【人工单 + PENDING】有效，等价于点击「待完成」上的两个按钮
// - 撤回并退款：对所有【已完成 + 72h 内 + 非装扮已穿戴过期】有效，
//   服务端用 canRevoke 字段精确表达，前端不要再做二次时间窗推导

export const canCompleteSvipPointLogRow = row =>
  !!row?.orderNo &&
  row.displayStatus === DISPLAY_STATUS_PENDING &&
  row.issueType === ISSUE_TYPE_MANUAL

export const canMarkFailedSvipPointLogRow = row =>
  !!row?.orderNo &&
  row.displayStatus === DISPLAY_STATUS_PENDING &&
  row.issueType === ISSUE_TYPE_MANUAL

// 撤回按钮：服务端 canRevoke 已经把
//   - 72h 窗口内
//   - 装扮未穿戴过期
//   - status === SUCCESS
// 这些条件都判完，前端只校验 canRevoke + COMPLETED 展示态。
// COMPLETED 限制是双重保险：避免在 ENDED/REVOKED/FAILED 行上误显示按钮。
export const canRevokeSvipPointLogRow = row =>
  !!row?.orderNo &&
  row.canRevoke === true &&
  row.displayStatus === DISPLAY_STATUS_COMPLETED

// 兑换订单管理页（svipExchangeOrder）：开发兜底工位
//
// 自动单卡在 WAIT_MANUAL 时才允许重试 / 标失败：
// - 重试履约：让系统再调一次下游（依赖下游幂等）
// - 标记失败：开发确认下游确实没发，主动退款
// 撤回逻辑与流水页一致：服务端 canRevoke 决定。

export const canRetrySvipExchangeOrderRow = row =>
  !!row?.orderNo &&
  row.status === ORDER_STATUS_WAIT_MANUAL &&
  row.issueType === ISSUE_TYPE_AUTO

export const canMarkFailedSvipExchangeOrderRow = row =>
  !!row?.orderNo &&
  row.status === ORDER_STATUS_WAIT_MANUAL &&
  row.issueType === ISSUE_TYPE_AUTO

export const canRevokeSvipExchangeOrderRow = row =>
  !!row?.orderNo && row.canRevoke === true
