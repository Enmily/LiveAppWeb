export enum UseFlagEnum {
  /** 启用 */
  ENABLE = 1,
  /** 停用 */
  DISABLE = 0
}

/** 装扮类型枚举 */
export enum DressTypeEnum {
  /** 座驾 */
  VEHICLE = 1,
  /** 聊天气泡 */
  CHAT_BUBBLE = 2,
  /** 勋章 */
  MEDAL = 3,
  /** 头像框 */
  AVATAR_FRAME = 4,
  /** 进场横幅 */
  ENTRANCE_BANNER = 5,
  /** 房间背景 */
  ROOM_BACKGROUND = 6,
  /** 直播间边框 */
  LIVEROOM_BORDER = 7,
  /** 视频边框 */
  VIDEO_BORDER = 8
}

/** 装扮标签类型枚举 */
export enum DressTagTypeEnum {
  /** 荣誉等级 */
  HONOR_LEVEL = 1,
  /** SVIP */
  SVIP = 2,
  /** 榜单 */
  RANK = 3,
  /** 首冲 */
  FIRST_CHARGE = 4,
  /** 家族 */
  FAMILY = 6,
  /** 其他 */
  OTHER = 5
}

/** 勋章形态枚举 */
export enum MedalShapeTypeEnum {
  /** 正方形勋章 */
  SQUARE = 1,
  /** 长方形勋章 */
  RECTANGLE = 2
}

/** I18nModal type */
export enum I18nModalTypeEnum {
  DRESS_NAME = 'dressName',
  DRESS_DESC = 'dressDesc',
  SYSTEM_MSG = 'systemMsg'
}

/** 上传类型 */
export enum UploadTypeEnum {
  /** 装扮内容 */
  DRESS_CONTENT = 'dressContent',
  /** 装扮标签 */
  DRESS_TAG = 'dressTag'
}

/** 装扮列表项 */
export interface DressUpListItem {
  id: string
  /** 装扮ID */
  dressId: number
  /** 装扮类型 */
  dressType: DressTypeEnum
  /** 装扮名称 */
  dressName: string
  /** 装扮名称（国际化） */
  dressNameI18n?: I18nData
  /** 装扮描述 */
  dressDesc: string
  /** 装扮描述（国际化） */
  dressDescI18n?: I18nData
  /** 装扮图片 */
  dressImg: string
  /** 装扮图片（国际化） */
  dressImgI18n?: I18nData
  /** 装扮图片（大） */
  dressImgBig: string
  /** 装扮图片（大）（国际化） */
  dressImgBigI18n?: I18nData
  /** 状态 */
  useFlag: UseFlagEnum
  /** 标签文字颜色 */
  textColor: string
  /** 标签背景颜色 */
  backgroundColor: string
  createBy: string
  createTime: string
  updateBy: string
  updateTime: string
  /** 装扮特效 */
  dressEffects: string
  /** 装扮特效（右） */
  dressEffectsRight: string
  /** 装扮特效（mp4） */
  dressEffectsMp4: string
  /** 装扮特效（mp4）（国际化） */
  dressEffectsMp4I18n?: I18nData
  /** 装扮标签类型 */
  dressTagType: DressTagTypeEnum
  /** 上传装扮标签（国际化） */
  dressTagI18n?: I18nData
  /** 勋章形态，仅 dressType = 3 时生效 */
  medalShapeType?: MedalShapeTypeEnum
  /** 备注 */
  remark: string
}

export interface DressUpListSearchParams {
  /** 装扮名称 */
  dressNameLike?: string
  /** 装扮类型 */
  dressType?: DressTypeEnum
  /** 装扮ID */
  dressId?: number
}

export type DressUpListParams = DressUpListSearchParams & PageRequestParams

// 表单数据接口
export interface DressUpFormData {
  id?: string
  dressId?: number
  textColor?: string
  dressType: DressTypeEnum
  dressName: string
  dressNameI18n?: I18nData
  /** 装扮描述 */
  dressDesc?: string
  /** 装扮描述（国际化） */
  dressDescI18n?: I18nData
  /** 装扮图片 */
  dressImg?: string
  /** 装扮图片（国际化） */
  dressImgI18n?: I18nData
  /** 装扮图片（大） */
  dressImgBig?: string
  /** 装扮图片（大）（国际化） */
  dressImgBigI18n?: I18nData
  dressEffects?: string
  dressEffectsRight?: string
  dressEffectsMp4?: string
  /** 装扮特效（mp4）（国际化） */
  dressEffectsMp4I18n?: I18nData
  dressTagType: DressTagTypeEnum
  dressTagI18n?: I18nData
  /** 勋章形态，仅 dressType = 3 时生效 */
  medalShapeType?: MedalShapeTypeEnum
  useFlag: UseFlagEnum
  remark: string
}

// 上传成功返回数据接口
export interface UploadSuccessResult {
  parseType: UploadTypeEnum
  /** 资源映射 */
  resourceMap: {
    dressImg?: string
    dressImgI18n?: I18nData
    dressImgBig?: string
    dressImgBigI18n?: I18nData
    dressEffects?: string
    dressEffectsRight?: string
    dressEffectsMp4?: string
    dressEffectsMp4I18n?: I18nData
  } & I18nData
}

/** 解析 zip 包请求体 */
export interface UploadFormData {
  /** 上传文件业务类型 装扮内容/装扮标签 */
  parseType: UploadTypeEnum
  /** 装扮类型 */
  dressType: DressTypeEnum
  /** 上传文件 */
  file: File
}

// 多语言数据接口
export interface I18nData {
  cn?: string
  tr?: string
  ar?: string
  en?: string
  ru?: string
  [key: string]: string | undefined
}

// 自定义语言项接口
export interface CustomLanguageItem {
  id: string
  code: string
  content: string
}

// Modal组件Props接口
export interface I18nModalProps {
  title?: string
  maxLength?: number
}

// Modal组件Emits接口
export interface I18nModalEmits {
  confirm: [data: I18nData]
  cancel: []
}

// Modal组件实例接口
export interface I18nModalInstance {
  open: (data?: I18nData) => void
  close: () => void
}

// 表单数据接口
export interface I18nFormData extends I18nData {
  cn: string
  tr: string
  ar: string
}

// 语言配置接口
export interface LanguageConfig {
  code: string
  label: string
  placeholder: string
  required?: boolean
}

export interface Dict {
  id: string
  type: number
  dictName: string
  dictCode: string
}

export interface DictItem {
  itemText: 'ar' | 'en' | 'tr'
  itemValue: string
}
