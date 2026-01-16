export interface FamilyLevelListReqParams {
  region: string
  queryTime: string
}

/** 家族等级列表响应 */
export interface FamilyLevelListResp {
  /** 家族等级列表 */
  rankList: FamilyLevelItem[]
}

/** 家族等级项 */
export interface FamilyLevelItem {
  /** 地区 */
  region: string
  /** 团队ID */
  teamId: number // 对应integer($int32)
  /** 家族长ID */
  captainId: string
  /** 家族长昵称 */
  captainNickname: string
  /** 贡献值 */
  contribution: number // 对应integer($int64)
  /** 排名 */
  rank: number // 对应integer($int32)
  /** 开始时间（日期时间格式） */
  startTime: string // 对应string($date-time)
  /** 结束时间（日期时间格式） */
  endTime: string // 对应string($date-time)
}

export interface FamilyMemberRankListReqParams {
  teamId: number
  queryTime: string
}

export interface FamilyMemberRankListResp {
  /** 家族成员排名列表 */
  rankList: FamilyMemberRankItem[]
}

export interface FamilyMemberRankItem {
  /** 地区 */
  region: string
  /** 团队ID */
  teamId: number // 对应integer($int32)
  /** 队员用户ID */
  memberUserId: string
  /** 队员用户昵称 */
  memberNickname: string
  /** 队长用户ID */
  captainUserId: string
  /** 队长用户昵称 */
  captainNickname: string
  /** 贡献值 */
  contribution: number // 对应integer($int64)
  /** 排名 */
  rank: number // 对应integer($int32)
  /** 开始时间（日期时间格式） */
  startTime: string // 对应string($date-time)
  /** 结束时间（日期时间格式） */
  endTime: string // 对应string($date-time)
  /** 用户是否还在团队中（true: 在团队中，false: 已退出） */
  inTeam: boolean
}
