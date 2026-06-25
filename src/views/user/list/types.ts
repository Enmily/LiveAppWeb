/** 用户额外信息 */
export interface UserExtraInfo {
  id: string
  userId: string
  countryCode: string
  regionCode: string
  lang: string
  createTime: string
  createBy: string
  updateTime: string
  email: string
}

/** 用户列表项 */
export interface UserListTableRow {
  id: string
  idNum: number
  nickname: string
  sex: number
  mobile: string
  birthday: string
  registerTime: string
  onlineFlag: number
  lastLoginTime: string
  gold: number
  goldBean: number
  status: number
  promoterFlag: number
  mobileEncrypt: string
  salt: string
  password: string
  avatar: string
  avatarStatus: number
  inviteCode: string
  starSign: string
  signature: string
  idealLover: string
  interestTag: string
  characterTag: string
  baseInfo: string
  firstVipFlag: number
  vipFlag: number
  vipTypeId: string
  registerClient: string
  registerCity: string
  newFlag: number
  recommendFlag: number
  autoHelloFlag: number
  autoHelloType: number
  fastPairFlag: number
  firstRechargeFlag: number
  onTheRadio: number
  realPerson: string
  realPersonStatus: number
  realNameStatus: number
  voice: string
  voiceStatus: number
  voiceDuration: number
  video: string
  directImg: string
  videoStatus: number
  openVideoFlag: number
  fastVideoFlag: number
  voiceAnswerFlag: number
  videoAnswerFlag: number
  lastLoginClient: string
  lastLoginCity: string
  lastLoginLng: string
  lastLoginLat: string
  infoStep: number
  signFlag: number
  greetFlag: number
  statFlag: number
  vipLevel: number
  vipCommissionFlag: number
  registrationId: string
  weekLoginNum: number
  callStatus: number
  vioNum: number
  activeNum: number
  helloNum: number
  dayGoldBean: number
  createTime: string
  updateTime: string
  updateBy: string
  videoType: number
  userLevelId: string
  wealthLevelId: string
  lastPushData: string
  activeDegree: number
  roomVipId: string
  aiConfigStatus: number
  aiConfigPrompt: string
  aiConfigModel: string
  roomVipName: string
  userExtraInfo: UserExtraInfo
  isIntervene: number
  realName: string
  tag: string
  time: Date
  inviteIdNum?: string
  boundInfo?: {
    google: string
    facebook: string
    apple: string
  }
}

export interface UserListSearchParams {
  status?: string
  minAge?: number | null
  maxAge?: number | null
  name?: string
  age?: number | null
  endTime?: string[]
  pageNo?: number
  pageSize?: number
  idNum?: string
  nickname?: string
  realName?: string
  mobile?: string
  notId?: string
}
export type AppSource = 'KITI' | 'CAVA' | 'FAB_AIR' | 'SPARK_AIR'

export type BindableAppSource = Exclude<AppSource, 'KITI'>

export interface NewUserListTableRow {
  /** APP版本 */
  appVersion: string | null
  /** APP */
  appSource: AppSource
  /** 头像URL */
  avatar: string
  /** 头像状态 */
  avatarStatus: number
  /** 生日日期 */
  birthday: string
  /** 基础国家码 */
  basicCountryCode: string
  /** 基础区域码 */
  basicRegionCode: string
  /** 定位国家码 */
  locationCountryCode: string
  /** 定位区域码 */
  locationRegionCode: string
  /** 国家码 */
  countryCode: string
  /** 创建时间 */
  createTime: string
  /** 设备ID */
  deviceId: string
  /** 金币余额 */
  gold: number
  headUrl: string | null
  /** 用户长ID */
  id: string
  /** 用户短ID */
  idNum: string
  infoStep: number
  /** 邀请码 */
  inviteCode: string
  /** ip地址 */
  ip: string | null
  /** 最后登录时间 */
  lastLoginTime: string
  /** 手机号 */
  mobile: string
  /** 加密后的手机号 */
  mobileEncrypt: string
  /** 昵称 */
  nickname: string
  /** 在线状态 */
  onlineFlag: number
  /** 密码 */
  password: string
  /** 设备平台 1是安卓 2是苹果 */
  platform: number | null
  /** 积分余额 */
  points: number
  /** 区域码 */
  regionCode: string
  /** 注册时间 */
  registerTime: string
  /** 注册ID */
  registrationId: string
  salt: string
  /** 性别 */
  sex: number
  /** 状态 */
  status: number
  /** 工会昵称 */
  unionName: string
  updateTime: string
  /** VIP等级 */
  vipLevel: number
  /** 系统版本 */
  sysVersion: string
  /** ios 账号绑定 */
  ios: string
  /** google 账号绑定 */
  google: string
  /** facebook 账号绑定 */
  facebook: string
  /** vk 账号绑定 */
  vk: string
  bindLogs: string
}

export interface NewUserListSearchParams {
  req: {
    status?: string
    minAge?: number | null
    maxAge?: number | null
    name?: string
    age?: number | null
    endTime?: string[]
    idNum?: string
    nickname?: string
    realName?: string
    mobile?: string
    notId?: string
    registerDevice?: string
    appSource?: AppSource
  }
  pageNo?: number
  pageSize?: number
}

export interface UpdateBasicCountryCodeReq {
  idNums: (string | number)[]
  basicCountryCode: string
}

export interface VipInfo {
  id: string
  vipTitle: string
  nameplate: string
  entryDynamic: string
  avatarFrame: string
  microAperture: string
  sort: number
  createTime: string
  createBy: string
  updateTime: string
  updateBy: string
  delFlag: number
}

export interface UserLevel {
  id: string
  levelType: number
  levelNum: number
  upgradeExperience: number
  maxMember: number
  rate: number
  createBy: string
  createTime: string
  updateBy: string
  updateTime: string
}

export interface ModesItem {
  value: string
  key: string
}

/** 处理类型选项 */
export interface HandleTypeOption {
  label: string
  value: number
}

/** 用户详情列表项 */
export interface UserDetailColumn {
  label: string
  field: string
  type?: string
  computed?: boolean
}

export interface IDomainCatalog {
  initDomain: string
  domains: string[]
}

export interface IAddDomainToUserParams {
  userId: string
  domainConfigs: IDomainCatalog[]
}
