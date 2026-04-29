/** 订单履约方式：与后端 issue_type 对齐 */
export enum ExchangeOrderIssueTypeEnum {
  /** 自动发放 */
  AUTO = 0,
  /** 人工发放 */
  MANUAL = 1
}

/** 订单状态：0 init / 1 success / 2 fail / 3 wait_manual */
export enum ExchangeOrderStatusEnum {
  INIT = 0,
  SUCCESS = 1,
  FAIL = 2,
  WAIT_MANUAL = 3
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
  userId?: string
  itemId?: number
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
  createTime?: string
  finishedAt?: string
}

export interface ExchangeOrderActionRequest {
  orderNo: string
  operator?: string
  remark?: string
}
