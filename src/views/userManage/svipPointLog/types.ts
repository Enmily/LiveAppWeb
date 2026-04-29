export enum BizTypeEnum {
  /** 商城兑换 */
  EXCHANGE = 'EXCHANGE',
  /** VIP晋级发放 */
  LEVEL_PROMOTION = 'LEVEL_PROMOTION',
  /** VIP晋级清零旧积分 */
  LEVEL_PROMOTION_DEDUCT = 'LEVEL_PROMOTION_DEDUCT',
  /** VIP续费发放 */
  RENEWAL = 'RENEWAL',
  /** 失去VIP身份清零 */
  LOST_VIP = 'LOST_VIP'
}

export enum IncomeTypeEnum {
  /** 收入 */
  IN = 'IN',
  /** 支出 */
  OUT = 'OUT'
}

export enum ExchangeTypeEnum {
  /** 装扮 */
  DRESS_UP = 0,
  /** 其他 */
  OTHER = 1
}

/** 后台展示状态：页面显示的「兑换情况」 */
export enum ExchangeStatusEnum {
  /** 无 */
  NONE = 0,
  /** 待完成 */
  PENDING = 1,
  /** 已完成 */
  COMPLETED = 2
}

/** 履约方式：与后端 SvipExchangeOrder.issueType 对齐 */
export enum IssueTypeEnum {
  /** 自动发放 */
  AUTO = 0,
  /** 人工发放 */
  MANUAL = 1
}

export interface SvipPointLogSearchParams {
  idNum?: number
  country?: string
  bizType?: BizTypeEnum
  incomeType?: IncomeTypeEnum
  exchangeNo?: string
  exchangeProduct?: string
  exchangeType?: ExchangeTypeEnum
  exchangeStatuses?: ExchangeStatusEnum[]
  time?: [string, string]
}

export interface SvipPointLogRecord {
  logId: number
  userId: string
  idNum: number
  country: string
  nickname: string
  mobile: string
  bizType: BizTypeEnum
  bizTypeDesc: string
  incomeType: IncomeTypeEnum
  incomeTypeDesc: string
  exchangeNo?: string
  exchangeType?: ExchangeTypeEnum
  exchangeTypeDesc?: string
  exchangeProduct?: string
  unitPrice?: number
  quantity?: number
  amount: number
  balance: number
  createdAt: string
  /** 后台展示状态 */
  exchangeStatus?: ExchangeStatusEnum
  exchangeStatusDesc?: string
  /** 内部订单号，用于履约相关动作 */
  orderNo?: string
  /** 履约方式（仅人工单允许在流水页做操作） */
  issueType?: IssueTypeEnum
  /** 履约结果说明，切换失败时悬浮提示展示 */
  fulfillmentMessage?: string
}
