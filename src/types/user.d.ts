// createImage 接口返回的数据结构
export interface CreateImageResult {
  bigImage: string // base64 编码的大图片
  code: string // 验证码
  smallImage: string // base64 编码的小图片（拼图块）
  yHeight: number // 小图片的垂直位置
}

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
  userExtraInfo: {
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
  isIntervene: number
  idNum: string
  nickname: string
  realName: string
  mobile: string
  status: string
  tag: string
  time: Date
  registerCity: string
  inviteIdNum?: string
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

export interface ModesItem {
  value: string
  key: string
}
