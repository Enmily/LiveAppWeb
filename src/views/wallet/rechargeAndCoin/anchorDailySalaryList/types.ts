/** 发放类型 1-主播佣金 2-送礼 3-代理佣金 */
export enum GetTypeEnum {
  /** 主播佣金 */
  ANCHOR = 1,
  /** 送礼 */
  GIFT = 2,
  /** 代理佣金 */
  AGENT = 3
}

export interface AnchorDailySalaryListSearchParams {
  /** 主播 ID */
  idNum?: string
  /** 查询日期 */
  queryDate?: string
  /** 发放类型 */
  getType?: GetTypeEnum
}

export type AnchorDailySalaryListParams = AnchorDailySalaryListSearchParams &
  PageRequestParams

export interface AnchorDailySalaryListItem {
  /** 主播 ID */
  idNum: string
  /** 主播昵称 */
  nickname: string
  /** 发放类型 */
  getType: GetTypeEnum
  /** 总送礼积分 */
  totalGiftPoints: number | null
  /** 可提现积分 */
  withdrawablePoints: number
  /** 延迟发放积分 */
  delayedPoints: number
  /** 送礼日期 */
  giftDate: string
  safeRatio: number | null
  levelCode: string | null
  createTime: string
}
