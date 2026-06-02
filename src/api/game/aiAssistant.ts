import type {
  AiReplyRecord,
  AssistantCreateReq,
  AssistantListParams,
  AssistantRecord,
  AssistantUpdateReq,
  UserAssistantSelectReq,
  UserAssistantVO
} from '@/views/game/aiAssistant/types'
import { http } from '@/utils/http'

const ADMIN_BASE = 'api/admin/assistant'

/** 创建小助手 */
export const createAssistant = (data: AssistantCreateReq) =>
  http.request<ApiBaseResponse<AssistantRecord>>(
    'post',
    `${ADMIN_BASE}/create`,
    { data }
  )

/** 更新小助手（部分字段） */
export const updateAssistant = (data: AssistantUpdateReq) =>
  http.request<ApiBaseResponse<AssistantRecord>>(
    'post',
    `${ADMIN_BASE}/update`,
    { data }
  )

/** 删除小助手；若有玩家绑定则拒绝 */
export const deleteAssistant = (id: number) =>
  http.request<ApiBaseResponse<boolean>>('post', `${ADMIN_BASE}/delete`, {
    data: { id }
  })

/** 查询小助手详情 */
export const getAssistantById = (id: number) =>
  http.request<ApiBaseResponse<AssistantRecord>>(
    'get',
    `${ADMIN_BASE}/get/${id}`
  )

/** 分页查询小助手 */
export const listAssistants = (data: AssistantListParams) =>
  http.request<ApiBaseResponse<BaseListResponse<AssistantRecord>>>(
    'post',
    `${ADMIN_BASE}/list`,
    { data }
  )

/** 启用 */
export const enableAssistant = (id: number) =>
  http.request<ApiBaseResponse<boolean>>('post', `${ADMIN_BASE}/enable`, {
    data: { id }
  })

/** 禁用 */
export const disableAssistant = (id: number) =>
  http.request<ApiBaseResponse<boolean>>('post', `${ADMIN_BASE}/disable`, {
    data: { id }
  })

/** 设为默认 */
export const setDefaultAssistant = (id: number) =>
  http.request<ApiBaseResponse<boolean>>('post', `${ADMIN_BASE}/setDefault`, {
    data: { id }
  })

/** 玩家绑定：列出指定游戏下可选的助手 */
export const listAssistantOptions = (gameId?: number) =>
  http.request<ApiBaseResponse<AssistantRecord[]>>(
    'get',
    `${ADMIN_BASE}/options`,
    { params: gameId == null ? {} : { gameId } }
  )

/** 玩家绑定：为指定玩家设置/切换助手 */
export const selectAssistant = (data: UserAssistantSelectReq) =>
  http.request<ApiBaseResponse<UserAssistantVO>>(
    'post',
    `${ADMIN_BASE}/select`,
    { data }
  )

/** 玩家绑定：查询指定玩家当前生效的助手 */
export const getCurrentAssistant = (userId: string, gameId?: number) =>
  http.request<ApiBaseResponse<UserAssistantVO>>(
    'get',
    `${ADMIN_BASE}/current`,
    {
      params: gameId == null ? { userId } : { userId, gameId }
    }
  )

/**
 * 增量拉取指定玩家的 AI 回复历史。
 * `afterId` 为上一次拉取到的最大 id（首次传 0）；后端按 id 升序返回 (afterId, +∞) 的最早 limit 条。
 */
export const listAiReplies = (
  userId: string,
  afterId: number = 0,
  limit: number = 50
) =>
  http.request<ApiBaseResponse<AiReplyRecord[]>>(
    'get',
    `${ADMIN_BASE}/replies`,
    { params: { userId, afterId, limit } }
  )
