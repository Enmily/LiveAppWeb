import type {
  GameCoinAddFormData,
  GameCoinListItem,
  GameCoinListParams
} from '@/views/game/gameCoinRecord/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

export const getGameCoinList = (data: GameCoinListParams) =>
  http.request<BaseResponse<BaseListResult<GameCoinListItem>>>(
    'post',
    'kiti-wallet/api/admin/gameCoin/record/page',
    {
      data
    }
  )

export const addGameCoin = (data: GameCoinAddFormData) =>
  http.request<BaseResponse<GameCoinAddFormData>>(
    'post',
    'kiti-wallet/api/admin/gameCoin/account/addUserGameCoin',
    {
      data
    }
  )

export const downloadFile = (
  data: Omit<GameCoinListParams, 'pageNo' | 'pageSize'>
) =>
  http
    .request(
      'post',
      'kiti-wallet/api/admin/gameCoin/record/export',
      { data },
      { responseType: 'blob' }
    )
    .then((res: Blob) => {
      // 处理文件下载
      downloadBlob(res, '游戏币记录列表.xls')
    })

export const batchAddGameCoin = (data: FormData) =>
  http.request(
    'post',
    'kiti-wallet/api/admin/gameCoin/account/importExcel',
    {
      data
    },
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )
