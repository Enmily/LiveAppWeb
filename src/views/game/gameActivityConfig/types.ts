export interface GameConfigListItem {
  id: number
  teamsInfo: GameConfigTeamInfo[]
  activityStartDate: string | Date
  activityEndDate: string | Date
  time: [string | Date, string | Date]
  region: string
  /** 状态 */
  status: string
}

export interface GameConfigTeamInfo {
  teamId: number
  teamName: string
  teamNum: number
}
export interface GameConfigBasePayload {
  teamsInfo: GameConfigTeamInfo[]
  activityStartDate: string | Date
  activityEndDate: string | Date
  region: string
  status: string
}

export type GameConfigAddFormData = GameConfigBasePayload

export interface GameConfigEditFormData extends GameConfigBasePayload {
  id: number
}
