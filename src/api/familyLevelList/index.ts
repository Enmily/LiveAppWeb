import type {
  FamilyLevelListReqParams,
  FamilyLevelListResp,
  FamilyMemberRankListReqParams,
  FamilyMemberRankListResp
} from '@/views/familyLevelList/type'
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
