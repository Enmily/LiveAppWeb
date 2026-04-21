/** 游戏服务提供商 */
export enum GameServiceProviderEnum {
  /** 百顺 */
  BAISHUN = 1,
  /** 热游 */
  REYOU = 2
}

export enum GameStatus {
  /** 下架 */
  OFF = 0,
  /** 上架 */
  ON = 1
}

export interface GameListSearchParams {
  /** 游戏名称 */
  gameName?: string
  /** 游戏类型 */
  gameType?: GameServiceProviderEnum
  /** 状态 */
  status?: GameStatus
  countryList?: string[]
}

export interface GameListParams extends GameListSearchParams {
  pageNo: number
  pageSize: number
}

export interface GameListItem {
  type: string
  id: string
  /** 游戏名称 */
  name: string
  /** 预览地址 */
  previewUrl: string
  /** 背景图 */
  bgUrl: string
  /** 是否支持沉浸式 */
  canImmersive: boolean
  /** 游戏ID */
  gameId: string
  /** 游戏类型 */
  gameType: GameServiceProviderEnum
  /** 是否支持七分屏 0-否 1-是 */
  supportSeven: 0 | 1
  /** 是否支持全屏 0-否 1-是 */
  supportFull: 0 | 1
  /** 是否支持离线压缩包 0-否 1-是 */
  isZip: 0 | 1
  /** 是否启用离线压缩包 0-否 1-是 */
  zipActive: 0 | 1
  /** 创建时间 */
  createTime: string
  /** 创建人 */
  createUser: string
  /** 更新时间 */
  updateTime: string
  /** 更新人 */
  updateUser: string
  /** 状态 */
  status: GameStatus
  /** 排序 */
  sort: number
  countryList: {
    country: string[]
    sort: number
  }[]
}

export interface GameAddFormData {
  type: string
  /** 游戏名称 */
  name: string
  /** 预览地址 */
  previewUrl: string
  /** 背景图 */
  bgUrl: string
  /** 是否支持沉浸式 */
  canImmersive: boolean
  /** 游戏ID */
  gameId: string
  /** 游戏类型 */
  gameType: GameServiceProviderEnum
  /** 是否支持七分屏 0-否 1-是 */
  supportSeven?: 0 | 1
  /** 是否支持全屏 0-否 1-是 */
  supportFull?: 0 | 1
  /** 是否支持离线压缩包 0-否 1-是 */
  isZip?: 0 | 1
  /** 是否启用离线压缩包 0-否 1-是 */
  zipActive?: 0 | 1
  /** 状态 */
  status: GameStatus
  /** 排序 */
  sort?: number
  countryList?: {
    country: string[]
    sort: number
  }[]
}

export interface GameEditFormData extends GameAddFormData {
  id: string
}
