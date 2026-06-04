// 与后端 SvipPointBizType 一一对齐（共 7 项）。
// 后端 getBizTypeDesc 里残留的 "REFRESH" / "EXPIRATION" 是早期口径的死代码，
// 实际 SvipPointRefreshStrategy / SvipPointExpirationStrategy 写入流水时
// 用的 bizType 仍是 LEVEL_PROMOTION / LEVEL_PROMOTION_DEDUCT，前端不要把这两个加进筛选。
export enum BizTypeEnum {
  /** 商城兑换 */
  EXCHANGE = 'EXCHANGE',
  /** 商城兑换退款（撤回 / 标失败时回流的反向流水） */
  EXCHANGE_REFUND = 'EXCHANGE_REFUND',
  /** VIP晋级发放 */
  LEVEL_PROMOTION = 'LEVEL_PROMOTION',
  /** VIP晋级清零旧积分 */
  LEVEL_PROMOTION_DEDUCT = 'LEVEL_PROMOTION_DEDUCT',
  /** VIP续费发放 */
  RENEWAL = 'RENEWAL',
  /** 失去VIP身份清零 */
  LOST_VIP = 'LOST_VIP',
  /** 后台运营人工调整 */
  ADMIN_ADJUST = 'ADMIN_ADJUST'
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

/**
 * 派生展示态：与后端 SvipExchangeOrderDisplayStatusEnum 一一对应。
 * 服务端按 status + 72h + 装扮过期统一推导，前端直接渲染，不要再用 status 自己推导。
 */
export enum DisplayStatusEnum {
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

/** 履约方式：与后端 SvipExchangeOrder.issueType 对齐 */
export enum IssueTypeEnum {
  /** 自动发放 */
  AUTO = 0,
  /** 人工发放 */
  MANUAL = 1
}

export interface SvipPointLogSearchParams {
  idNum?: number | string
  country?: string
  bizType?: BizTypeEnum
  incomeType?: IncomeTypeEnum
  exchangeNo?: string
  exchangeProduct?: string
  dressId?: number | string
  exchangeType?: ExchangeTypeEnum
  /** 派生展示态筛选六态。对应后端字段 SvipPointLogAdminQueryReq.displayStatuses。 */
  displayStatuses?: DisplayStatusEnum[]
  /**
   * 操作人模糊筛选（运营用户名）。后端 wallet 侧 contains 匹配，
   * 与表格「操作人」列 row.lastOperator 同源（kiti-user 落表的 svip_exchange_order.last_operator）。
   */
  lastOperator?: string
  time?: [string, string]
}

export interface SvipPointLogRecord {
  logId: number
  /** 兑换人（付款人）user_id */
  userId: string
  /**
   * 用户短 ID。后端 SQL join 失败 / 用户已注销时可能为 null，
   * 配合表格列的 ?? '-' 兜底，类型层放成可空避免 fallback 链上 TS 报错。
   */
  idNum?: number
  country?: string
  nickname?: string
  mobile?: string
  bizType: BizTypeEnum
  bizTypeDesc: string
  incomeType: IncomeTypeEnum
  incomeTypeDesc: string
  exchangeNo?: string
  exchangeType?: ExchangeTypeEnum
  exchangeTypeDesc?: string
  exchangeProduct?: string
  dressId?: number
  unitPrice?: number
  quantity?: number
  amount: number
  balance: number
  createdAt: string
  /**
   * 派生展示态六态（NONE/PENDING/COMPLETED/REVOKED/ENDED/FAILED）。
   * 服务端已统一派生（含 72h + 装扮过期判断），前端直接消费。
   */
  displayStatus?: DisplayStatusEnum
  displayStatusDesc?: string
  /** 发放对象 user_id（代兑换=对方；自兑换=userId） */
  recipientUserId?: string
  /** 发放对象短ID */
  recipientIdNum?: number
  /** 发放对象昵称 */
  recipientNickname?: string
  /** 内部订单号，用于履约相关动作 */
  orderNo?: string
  finishedAt?: string
  lastOperator?: string
  canRevoke?: boolean
  /** 履约方式（仅人工单允许在流水页做操作） */
  issueType?: IssueTypeEnum
  /** 履约结果说明，切换失败时悬浮提示展示 */
  fulfillmentMessage?: string
}
