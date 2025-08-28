export interface AnchorDailySalaryListSearchParams {
  /** 主播 ID */
  idNum?: string
  /** 查询日期 */
  queryDate?: string
}

export interface AnchorDailySalaryListParams
  extends AnchorDailySalaryListSearchParams {
  pageNo: number
  pageSize: number
}

export interface AnchorDailySalaryListItem {
  /** 主播 ID */
  idNum: string
  /** 主播昵称 */
  nickname: string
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
