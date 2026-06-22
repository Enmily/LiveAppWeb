export interface GameConfigListItem {
  id: number
  slotList: GameActivitySlotItem[]
  region: string
  status: string
  createTime?: string
}

export interface GameConfigTeamInfo {
  teamId: number
  teamName: string
  teamNum: number
}

export interface TeamPageListItem {
  id: number
  teamName: string
  teamLeaderNumId: string
  leaderWhatsapp?: string
  memberIdNumList?: string[]
}

export interface TeamPageListParams {
  pageNo?: number
  pageSize?: number
  req?: {
    teamRegion?: string
  }
}

export interface GameConfigRankRewardInfo {
  topOrder: number
  topAmount: string
  topRebateRate: string
}

export type GameRushTime = [string, string]

export type GameCascaderValue = string[][]

export interface GameActivitySlotItem {
  id?: number
  slotType?: GameSlotType
  gameId?: string | GameCascaderValue
  slotItems?: GameCascaderValue
  rankingStart?: string
  rankingEnd?: string
  rushTime?: GameRushTime
  gameSortConfig?: string
  rankRewards?: GameConfigRankRewardInfo[]
  calendarGameRewards?: GameConfigRankRewardInfo[]
}

export interface ActivityGroupModel {
  activityDay?: string
  calendarGameList: GameActivitySlotItem[]
}

export interface GameConfigBasePayload {
  region: string
  status: string
}

export type GameConfigAddFormData = GameConfigBasePayload

export interface GameConfigEditFormData extends GameConfigBasePayload {
  id: number
  slotList: GameActivitySlotItem[]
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

export interface IGameTree {
  id: string
  parentId?: string
  name: string
  level: number
  leaf?: boolean
  children?: IGameTree[]
}

export type GameConfigModalType = 'add' | 'edit' | 'view'

export type GameRuleItemType = GameConfigModalType | 'detail'

export interface GameRuleItemExpose {
  validate: () => Promise<boolean>
  getRushTime: () => GameRushTime | undefined
}

export enum GameSlotType {
  Single = 1,
  Group = 2
}

export enum GameCategoryCode {
  Fishing = 'FISHING',
  NormalBetting = 'NORMAL_BETTING',
  Slot = 'SLOT',
  Top = 'TOP'
}

export interface SaveCategoryGamePayload {
  categoryCode: GameCategoryCode
  gameId: string
  gameName: string
}

export interface DeleteCategoryGamePayload {
  gameId: string
}

/** 后端 teamLeaderDetail 接口返回的团队状态（中文文案） */
export const TeamLeaderStatus = {
  Normal: '正常',
  PendingDissolve: '待解散'
} as const

export type TeamLeaderStatusValue =
  (typeof TeamLeaderStatus)[keyof typeof TeamLeaderStatus]

export interface TeamLeaderDetail {
  leaderNumId: number
  leaderName: string
  leaderMobile: string
  teamId: number
  teamName: string
  teamRegion: string
  teamLevel: number
  memberCount: number
  createTime: string
  status: TeamLeaderStatusValue
  deleteTime: string | null
  dissolveRemainingSeconds: number
  treasuryGoldAmount: number
  treasuryGameCoinAmount: number
}
