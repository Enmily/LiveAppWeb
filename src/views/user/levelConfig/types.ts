export enum LevelTypeEnum {
  WEALTH = 1,
  CHARM = 2,
  FAMILY = 3
}

export interface LevelConfigSearchParams {
  levelType?: LevelTypeEnum
}

export interface LevelConfigListParams extends LevelConfigSearchParams {
  pageNo: number
  pageSize: number
}

export interface LevelConfigListItem {
  id: string
  levelType: LevelTypeEnum
  levelNum: number
  upgradeExperience: number
  rate: number
}

export interface LevelConfigFormData {
  id?: string
  /** 等级类型 */
  levelType: LevelTypeEnum
  /** 等级 */
  levelNum: number
  /** 升级所需经验 */
  upgradeExperience: number
  /** 家族人群最大上限 */
  maxMember?: number
  /** 女号提成比例 */
  rate: number
}
