/** 订单履约方式：与后端 issue_type 对齐 */
export enum ExchangeOrderIssueTypeEnum {
  /** 自动发放 */
  AUTO = 0,
  /** 人工发放 */
  MANUAL = 1
}

/**
 * 订单持久状态：与后端 SvipExchangeOrderStatusEnum 对齐。
 * 0 init / 1 success / 2 fail / 3 wait_manual / 4 revoked
 */
export enum ExchangeOrderStatusEnum {
  INIT = 0,
  SUCCESS = 1,
  FAIL = 2,
  WAIT_MANUAL = 3,
  /** 已撤回（72h 内运营从 SUCCESS 撤回）—— 与 user 服务 SvipExchangeOrderStatusEnum.REVOKED 对齐 */
  REVOKED = 4
}

/**
 * 订单派生展示态：与后端 SvipExchangeOrderDisplayStatusEnum 对齐。
 * 前端按这个直接渲染文案 + 决定操作按钮可见性，不要再用 status + 72h 自己推导。
 */
export enum ExchangeOrderDisplayStatusEnum {
  /** 无（装扮已穿戴过期等不可操作场景） */
  NONE = 0,
  /** 待完成（人工单 WAIT_MANUAL） */
  PENDING = 1,
  /** 已完成（SUCCESS 且 72h 撤回窗口内） */
  COMPLETED = 2,
  /** 已撤回（status = REVOKED） */
  REVOKED = 3,
  /** 已结束（SUCCESS 但 72h 已过） */
  ENDED = 4,
  /** 已失败（status = FAIL） */
  FAILED = 5
}

/** 履约状态：与 SvipFulfillmentStatusEnum 对齐 */
export enum ExchangeFulfillmentStatusEnum {
  NOT_STARTED = 0,
  SUCCESS = 1,
  FAILED = 2,
  COMPENSATED = 3
}

export interface ExchangeOrderQueryParams {
  orderNo?: string
  userId?: string
  itemId?: number
  dressId?: number
  issueType?: ExchangeOrderIssueTypeEnum
  rewardTemplateCode?: string
  status?: ExchangeOrderStatusEnum
  fulfillmentStatus?: ExchangeFulfillmentStatusEnum
  createTimeStart?: string
  createTimeEnd?: string
}

export interface ExchangeOrderRecord {
  orderNo: string
  displayCode?: string
  /** 兑换人（付款人） */
  userId?: string
  /** 发放对象（代兑换=对方；未代兑换=userId） */
  recipientUserId?: string
  itemId?: number
  dressId?: number
  itemTitle?: string
  unitPrice?: number
  cost?: number
  quantity?: number
  issueType?: ExchangeOrderIssueTypeEnum
  rewardTemplateCode?: string
  rewardCode?: string
  fulfillmentStatus?: ExchangeFulfillmentStatusEnum
  fulfillmentMessage?: string
  fulfillmentRef?: string
  fulfillmentRetryCount?: number
  fulfilledAt?: string
  lastOperator?: string
  lastOperatedAt?: string
  lastOperateRemark?: string
  status?: ExchangeOrderStatusEnum
  /**
   * 派生展示态，前端直接消费。优先级高于 status：装扮已穿戴过期时 displayStatus=NONE,
   * 即便持久 status 是 SUCCESS 也按"无"渲染、不允许撤回。
   */
  displayStatus?: ExchangeOrderDisplayStatusEnum
  createTime?: string
  finishedAt?: string
  canRevoke?: boolean
}

export interface ExchangeOrderActionRequest {
  orderNo: string
  operator?: string
  remark?: string
}
