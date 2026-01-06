import { http } from '@/utils/http'

/**
 * 获取游戏白名单列表
 */
export const getList = (data: {
  pageNum?: number
  pageSize?: number
  id?: number
}) =>
  http.request<ApiBaseResponse<BaseListResponse<object>>>(
    'post',
    '/api/game-white-user/page',
    {
      data
    }
  )

/**
 * 添加游戏白名单
 */
export const addWhiteList = (data: { id: string }) =>
  http.request<BaseResponse>('post', '/api/game-white-user/add', {
    data
  })

/**
 * 删除游戏白名单
 */
export const deleteWhiteList = (data: { idNum: string }) =>
  http.request<BaseResponse>('post', '/api/game-white-user/del', {
    data
  })
