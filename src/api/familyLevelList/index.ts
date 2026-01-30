import type {
  FamilyLevelListReqParams,
  FamilyLevelListResp,
  FamilyMemberRankListReqParams,
  FamilyMemberRankListResp
} from '@/views/familyLevelList/type'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

/**
 * 查询团队的榜单
 */
export const getFamilyLevelList = (data: FamilyLevelListReqParams) =>
  http.request<ApiBaseResponse<FamilyLevelListResp>>(
    'post',
    '/api/teamManage/team-rank',
    {
      data
    }
  )

export const exportFamilyLevelList = (data: FamilyLevelListReqParams) =>
  http
    .request(
      'post',
      '/api/teamManage/team-rank/export',
      { data },
      { responseType: 'blob' }
    )
    .then((res: Blob) => {
      // 处理文件下载
      downloadBlob(res, '家族等级榜单.xls')
    })

/**
 * 查询团队内成员排名
 */
export const getFamilyMemberRankList = (data: FamilyMemberRankListReqParams) =>
  http.request<ApiBaseResponse<FamilyMemberRankListResp>>(
    'post',
    '/api/teamManage/team-member-rank',
    {
      data
    }
  )

export const exportFamilyMemberRankList = (
  data: FamilyMemberRankListReqParams
) =>
  http
    .request(
      'post',
      '/api/teamManage/team-member-rank/export',
      { data },
      { responseType: 'blob' }
    )
    .then((res: Blob) => {
      // 处理文件下载
      downloadBlob(res, '团队内排名.xls')
    })
