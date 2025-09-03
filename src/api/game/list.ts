import type {
  GameAddFormData,
  GameEditFormData,
  GameListItem,
  GameListParams
} from '@/views/game/list/types'
import { http } from '@/utils/http'

/**
 * 获取游戏列表
 */
export const getGameList = (data: GameListParams) =>
  http.request<ApiBaseResponse<BaseListResponse<GameListItem>>>(
    'post',
    'kiti-wallet/api/auth/game-info/list',
    {
      data
    }
  )

/**
 * 新增游戏
 */
export const addGame = (data: GameAddFormData) =>
  http.request<ApiBaseResponse>('post', 'kiti-wallet/api/auth/game-info/save', {
    data
  })

/**
 * 编辑游戏
 */
export const updateGame = (data: GameEditFormData) =>
  http.request<ApiBaseResponse>(
    'post',
    'kiti-wallet/api/auth/game-info/update',
    {
      data
    }
  )

/**
 * 更新游戏排序
 */
export const updateGameSort = (data: { id: string; sort: number }) =>
  http.request<ApiBaseResponse>('put', 'kiti-wallet/api/auth/game-info/sort', {
    data
  })
