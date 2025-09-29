/** 锁定状态 */
export enum isLockStatus {
  /** 未锁定（已解锁） */
  UNLOCKED = 0,
  /** 已锁定（未解锁） */
  LOCKED = 1
}

/** 接口返回结果状态码 */
export enum ResultCode {
  /** 错误 */
  ERROR = 0,
  /** 成功 */
  SUCCESS = 1
}

/** 是否修改门槛枚举 */
export enum IsThresholdStatus {
  /** 否 */
  NO = 0,
  /** 是 */
  YES = 1
}

export interface OperationManageSearchParams {
  /** 任务id */
  id?: number
  /** 用户id */
  userId?: number
  /** 激励游戏币额 */
  amount?: number
  /** 是否锁定 0-否（已解锁） 1-是（已锁定） */
  isLock?: isLockStatus
  /** 开始时间 */
  startTime?: string
  /** 结束时间 */
  endTime?: string
  timeRange?: [string, string]
  /** 更新人 */
  updateUser?: string
}

export interface OperationManageParams extends OperationManageSearchParams {
  pageNo: number
  pageSize: number
}

export interface OperationManageItem {
  /** 任务id */
  id: number
  /** 用户id */
  userId: number
  /** 激励游戏币额 */
  amount: number
  /** 是否锁定 */
  isLock: number
  /** 时间 */
  dateTime: string
  /** 更新人 */
  updateUser: string
}

/** 统一操作接口参数（支持修改门槛和解锁） */
export interface OperationManageActionParams {
  /** 记录id */
  id: number
  /** 是否修改门槛 0-否 1-是 */
  isThreshold: IsThresholdStatus
  /** 修改门槛金额（当isThreshold为1时必填） */
  threshold?: number
  /** 是否解锁 0-否 1-是 */
  isLock: isLockStatus
}
