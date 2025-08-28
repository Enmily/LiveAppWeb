export interface AnchorGiftInfoSearchParams {
  /** 主播 ID */
  idNum?: string
  /** 送礼用户 ID */
  sourceIdNum?: string
  /** 查询日期 */
  queryDate?: string
}

export interface AnchorGiftInfoListParams extends AnchorGiftInfoSearchParams {
  pageNo: number
  pageSize: number
}

export interface AnchorGiftInfoListItem {
  /** 主播 ID */
  anchorIdNum: string
  /** 主播昵称 */
  anchorNickname: string
  /** 送礼用户 ID */
  senderIdNum: string
  /** 送礼用户昵称 */
  senderNickname: string
  /** 送礼金额 */
  sendCoinAmount: number
  /** 获得积分 */
  points: number
  /** 币商金额 */
  merchantCoinAmount: number | null
  /** 其他充值 */
  otherRecharge: number | null
  /** 积分兑换金额 */
  point2coinAmount: number | null
  rate: number | null
  giftTime: string
}
