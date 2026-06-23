export type RewardAction = 'complete' | 'pending' | 'resetAuto' | 'completeAuto'

export enum WorldCupRewardTypeEnum {
  GAME_COIN = 'GAME_COIN',
  MEDAL = 'MEDAL',
  AVATAR_FRAME = 'AVATAR_FRAME',
  GIFT = 'GIFT',
  SPLASH = 'SPLASH'
}

export enum WorldCupRewardGrantModeEnum {
  AUTO = 'AUTO',
  MANUAL = 'MANUAL'
}

export enum WorldCupRewardStatusEnum {
  INIT = 'INIT',
  GRANTING = 'GRANTING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  MANUAL_PENDING = 'MANUAL_PENDING',
  MANUAL_SUCCESS = 'MANUAL_SUCCESS'
}

export interface WorldCupRewardRecordQueryParams {
  current?: number
  size?: number
  businessId?: string
  periodId?: string
  countryId?: string
  userId?: string
  rewardType?: WorldCupRewardTypeEnum
  grantMode?: WorldCupRewardGrantModeEnum
  status?: WorldCupRewardStatusEnum
  redeemCode?: string
  rankStart?: number
  rankEnd?: number
  createdAtStart?: string
  createdAtEnd?: string
  time?: [string, string]
}

export interface WorldCupRewardRecord {
  id: string
  businessId?: string
  periodId?: string
  countryId?: string
  userId?: string
  rankIndex?: number
  rewardType?: WorldCupRewardTypeEnum
  rewardRef?: string
  grantMode?: WorldCupRewardGrantModeEnum
  redeemCode?: string
  amount?: number
  effectiveDays?: number
  effectiveHours?: number
  status?: WorldCupRewardStatusEnum
  retryCount?: number
  lastError?: string
  manualOperator?: string
  createdAt?: string
  updatedAt?: string
  grantedAt?: string
  manualCompletedAt?: string
}

export interface WorldCupManualRewardActionRequest {
  businessId: string
}
