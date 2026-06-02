/** 单个开奖结果对应的特效 */
export interface EffectItem {
  /** 动画资源 URL（lottie/json/视频） */
  animationUrl?: string
  /** 音效资源 URL */
  soundUrl?: string
  /** 持续时长(ms) */
  duration?: number
}

/** 开奖结果枚举（与后端 BAISHUN/WIN/EVEN/LOSE/BONUS/JACKPOT 对齐） */
export const WIN_TYPE_KEYS = [
  'BIG_WIN',
  'WIN',
  'EVEN',
  'LOSE',
  'BONUS',
  'JACKPOT'
] as const

export type WinTypeKey = (typeof WIN_TYPE_KEYS)[number]

export type EffectMap = Partial<Record<WinTypeKey, EffectItem>>

/** prompt 模板里必含的占位符 */
export const REQUIRED_PROMPT_PLACEHOLDERS = [
  '${botName}',
  '${botPersona}',
  '${winType}',
  '${currencyDiff}',
  '${puzzleMatrix}',
  '${rewardSummary}',
  '${historyRounds}',
  '${winRate}',
  '${rtp}',
  '${cumulativeNet}',
  '${currentStreak}',
  '${preferredCurrency}',
  '${recentTrend}',
  '${line}',
  '${bet}',
  '${currencyHint}'
] as const

/** 助手实体 */
export interface AssistantRecord {
  id?: number
  /** 稳定标识 [A-Z0-9_]{2,64} */
  code: string
  /** 展示名 */
  name: string
  /** 形象资源 URL */
  avatarUrl?: string
  /** 风格标签 */
  styleTags?: string[]
  /** 自我介绍 */
  intro?: string
  /** prompt 模板 */
  promptTemplate: string
  /** 开奖特效配置 */
  effects?: EffectMap
  /** 支持的 game_id 列表 */
  supportGameIds?: number[]
  /** 地区 */
  region?: string
  /** 语言 */
  language?: string
  /** 状态 1启用 0禁用 */
  status?: 0 | 1
  /** 是否默认助手 */
  isDefault?: boolean
  /** 排序 */
  sortOrder?: number
  /** 备注 */
  remark?: string
  /** 创建时间 */
  createTime?: string
  /** 更新时间 */
  updateTime?: string
}

/** 列表查询参数 */
export interface AssistantListParams {
  status?: 0 | 1
  gameId?: number
  language?: string
  keyword?: string
  pageNo?: number
  pageSize?: number
}

/** 创建请求体 */
export type AssistantCreateReq = Omit<
  AssistantRecord,
  'id' | 'createTime' | 'updateTime' | 'status'
>

/** 更新请求体 */
export type AssistantUpdateReq = Partial<AssistantRecord> & { id: number }

/** 用户当前绑定 */
export interface UserAssistantVO {
  userId: string
  /** 当前生效的助手；未选 + 无默认时为 null */
  assistant: AssistantRecord | null
  /** 是否用户主动选择（false 表示返回的是默认助手回退） */
  userPicked: boolean
  /** 选择时间 */
  selectTime?: string
}

/** 用户选择请求体 */
export interface UserAssistantSelectReq {
  userId: string
  assistantId?: number
  assistantCode?: string
  gameId?: number
}

export const REGION_OPTIONS = [
  { label: 'GLOBAL', value: 'GLOBAL' },
  { label: 'CN', value: 'CN' },
  { label: 'SEA', value: 'SEA' },
  { label: 'ME', value: 'ME' }
]

export const LANGUAGE_OPTIONS = [
  { label: '简体中文 (zh-CN)', value: 'zh-CN' },
  { label: 'English (en-US)', value: 'en-US' },
  { label: 'Tiếng Việt (vi-VN)', value: 'vi-VN' },
  { label: 'العربية (ar-SA)', value: 'ar-SA' }
]

export const STYLE_TAG_OPTIONS = [
  { label: '稳健', value: '稳健' },
  { label: '激进', value: '激进' },
  { label: '话痨', value: '话痨' },
  { label: '高冷', value: '高冷' },
  { label: '幽默', value: '幽默' },
  { label: '专业', value: '专业' },
  { label: '励志', value: '励志' },
  { label: '佛系', value: '佛系' }
]

export const STATUS_OPTIONS: { label: string; value: 0 | 1 }[] = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 }
]

export const DEFAULT_GAME_ID = 1121

/** AI 机器人回复记录（来自 Redis 缓存，TTL 1 天，按玩家维度自增 id） */
export interface AiReplyRecord {
  /** 单调递增的记录 id（玩家维度） */
  id: number
  userId: string
  gameId?: number
  gameRoundId?: string
  /** WIN / EVEN / LOSE */
  winType?: string
  /** 本局净流水（正=赢，负=输） */
  currencyDiff?: number
  /** 回复时所用助手昵称 */
  botName?: string
  /** AI 回复正文 */
  content: string
  /** 写入时间戳（毫秒） */
  createTime: number
}
