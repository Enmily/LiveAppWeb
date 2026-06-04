import type {
  InviteBindingUnbindHistoryPageRequest,
  InviteBindingUnbindHistoryRecord,
  UnbindInviteBindingRequest,
  UnbindInviteBindingResponse
} from '@/views/userManage/inviteBindingUnbindRecord/types'
import { http } from '@/utils/http'

export const getInviteBindingUnbindHistoryPage = (
  data: InviteBindingUnbindHistoryPageRequest
) =>
  http.request<BaseResponse<BaseListResult<InviteBindingUnbindHistoryRecord>>>(
    'post',
    '/kiti-activities/api/admin/invite-binding-delete/page',
    { data }
  )

export const unbindInviteBinding = (data: UnbindInviteBindingRequest) =>
  http.request<BaseResponse<UnbindInviteBindingResponse>>(
    'post',
    '/kiti-activities/api/admin/invite-binding-delete/delete',
    { data }
  )
