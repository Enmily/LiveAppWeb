export interface GameConfigListItem {
  id: number
  calendarList: any[]
  region: string
  status: string
}

export interface GameConfigTeamInfo {
  teamId: number
  teamName: string
  teamNum: number
}

export interface GameConfigRankRewardInfo {
  topOrder: number
  topAmount: string
  topRebateRate: string
}
export interface GameConfigBasePayload {
  calendarList: any[]
  region: string
  status: string
}

export type GameConfigAddFormData = GameConfigBasePayload

export interface GameConfigEditFormData extends GameConfigBasePayload {
  id: number
}

export interface GameConfigTeamLeaderOperation {
  operationType: string
  teamLeaderNumIds: string
  teamNameForAdd?: string
  regionForAdd?: string
}

export interface GameConfigMemberOperation {
  operationType: string
  teamLeaderNumId: string
  memberIdNums: string
}
