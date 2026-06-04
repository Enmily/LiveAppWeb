export interface InviteBindingUnbindHistorySearchParams {
  /** 邀请人短 ID */
  inviterIdNum?: number | string
  /** 被邀请人短 ID */
  inviteeIdNum?: number | string
  /** 解绑操作人名称 */
  operatorName?: string
}

export interface InviteBindingUnbindHistoryPageRequest extends InviteBindingUnbindHistorySearchParams {
  pageNo?: number
  pageSize?: number
}

export interface InviteBindingUnbindHistoryRecord {
  id: number
  inviterUserId: string
  inviterIdNum: number
  inviteeUserId: string
  inviteeIdNum: number
  operatorName?: string
  deleteTime?: string
  activitiesDeleteCount?: number
  userDeleteCount?: number
  userDeleteError?: string
}

export interface UnbindInviteBindingRequest {
  /** 邀请人短 ID */
  inviterIdNum?: number
  /** 被邀请人短 ID */
  inviteeIdNum?: number
}

export interface UnbindInviteBindingResponse {
  inviterUserId?: string
  inviterIdNum?: number
  inviteeUserId?: string
  inviteeIdNum?: number
  activitiesDeleteCount?: number
  userDeleteCount?: number
  userDeleteError?: string
}
