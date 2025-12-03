export interface WithdrawalRecordTableRow {
  /** 订单ID（anchor_withdrawal_order.id） */
  orderId?: string
  /** 用户ID（主播） */
  userId?: string
  /** 用户昵称（主播昵称） */
  userNickname?: string
  /** 主播号（id_num） */
  userIdNum?: number
  /** 申请时间（create_time） */
  applyTime?: string
  /** 工会ID（zb_anchor_union.id） */
  unionId?: string
  /** 工会昵称（zb_anchor_union.name） */
  unionName?: string
  /** 工会长用户ID（zb_anchor_union.user_id） */
  unionBossId?: string
  /** 工会长昵称 */
  unionBossNickname?: string
  /** 工会长号（id_num） */
  unionBossIdNum?: number
  /** 申请积分（points） */
  applyPoints?: number
  /**
   * 订单状态：0=待处理/待确认，1=提现成功，2=代理拒收，3=用户撤回，4=官方撤回，5=系统取消
   */
  status?: number
  /** 代理/系统操作时间（complete_time） */
  agentOperateTime?: string
  /** 状态文案，仅用于展示 */
  statusDesc?: string
}

export interface WithdrawalRecordSearchParams {
  /** 用户ID */
  userId?: number
  /** 订单ID */
  orderId?: string
  /** 工会昵称 */
  unionName?: string
  /** 工会长ID */
  bossId?: number
  /** 分页 */
  pageNo?: number
  pageSize?: number
}
