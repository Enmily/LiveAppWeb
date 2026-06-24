import type {
  CreateRulePageContentParams,
  CreateRulePageParams,
  PublishRulePageContentParams,
  RulePageContentRecord,
  RulePageRecord,
  RulePageSearchParams,
  RulePageVersionTree,
  SaveRulePageContentParams,
  UpdateRulePageContentParams,
  UpdateRulePageParams
} from '@/views/lowcode/rulePage/types'
import { http } from '@/utils/http'

/** node 服务统一前缀（经 vite 代理 /kiti-newadmin/kiti-node 转发并去前缀） */
const BASE = '/kiti-node/admin/lowcode'

/** node 端分页返回结构 */
interface NodePageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

/** 分页查询规则页 */
export const getRulePageList = (
  params: RulePageSearchParams
): Promise<ApiBaseResponse<BaseListResponse<RulePageRecord>>> =>
  http
    .request<
      ApiBaseResponse<NodePageResult<RulePageRecord>>
    >('get', `${BASE}/rulePage`, { params })
    .then(res => ({
      ...res,
      data: {
        records: res.data?.list ?? [],
        total: res.data?.total ?? 0
      } as BaseListResponse<RulePageRecord>
    }))

/** 规则页详情（含各语言当前生效内容） */
export const getRulePageDetail = (id: string) =>
  http.request<ApiBaseResponse<RulePageRecord>>('get', `${BASE}/rulePage/${id}`)

/** 创建规则页 */
export const createRulePage = (data: CreateRulePageParams) =>
  http.request<ApiBaseResponse<RulePageRecord>>('post', `${BASE}/rulePage`, {
    data
  })

/** 更新规则页（乐观锁） */
export const updateRulePage = (id: string, data: UpdateRulePageParams) =>
  http.request<ApiBaseResponse<RulePageRecord>>(
    'put',
    `${BASE}/rulePage/${id}`,
    { data }
  )

/** 删除规则页（逻辑删除，同时删除其下所有内容） */
export const deleteRulePage = (id: string) =>
  http.request<ApiBaseResponse<boolean>>('delete', `${BASE}/rulePage/${id}`)

/** 应用某个版本内容（设为生效） */
export const applyRulePageContent = (id: string, contentId: string) =>
  http.request<ApiBaseResponse<RulePageRecord>>(
    'post',
    `${BASE}/rulePage/${id}/apply`,
    { data: { contentId } }
  )

/** 查看规则页版本列表 */
export const getRulePageContentList = (id: string) =>
  http.request<ApiBaseResponse<RulePageContentRecord[]>>(
    'get',
    `${BASE}/rulePage/${id}/content`
  )

/** 查看规则页各语言版本树 */
export const getRulePageContentTree = (id: string) =>
  http.request<ApiBaseResponse<RulePageVersionTree[]>>(
    'get',
    `${BASE}/rulePage/${id}/contentTree`
  )

/** 为规则页新增一份版本内容 */
export const createRulePageContent = (
  id: string,
  data: CreateRulePageContentParams
) =>
  http.request<ApiBaseResponse<RulePageContentRecord>>(
    'post',
    `${BASE}/rulePage/${id}/content`,
    { data }
  )

/** 版本内容详情 */
export const getRulePageContentDetail = (id: string) =>
  http.request<ApiBaseResponse<RulePageContentRecord>>(
    'get',
    `${BASE}/rulePageContent/${id}`
  )

/** 原地修改版本内容（仅未发布草稿，乐观锁） */
export const updateRulePageContent = (
  id: string,
  data: UpdateRulePageContentParams
) =>
  http.request<ApiBaseResponse<RulePageContentRecord>>(
    'put',
    `${BASE}/rulePageContent/${id}`,
    { data }
  )

/** 发布版本内容 */
export const publishRulePageContent = (
  id: string,
  data?: PublishRulePageContentParams
) =>
  http.request<ApiBaseResponse<RulePageContentRecord>>(
    'post',
    `${BASE}/rulePageContent/${id}/publish`,
    { data }
  )

/** 保存为新版本（副本） */
export const saveRulePageContent = (
  id: string,
  data: SaveRulePageContentParams
) =>
  http.request<ApiBaseResponse<RulePageContentRecord>>(
    'post',
    `${BASE}/rulePageContent/${id}/save`,
    { data }
  )

/** 设为当前生效内容 */
export const useRulePageContent = (id: string) =>
  http.request<ApiBaseResponse<RulePageContentRecord>>(
    'post',
    `${BASE}/rulePageContent/${id}/use`
  )

/** 删除版本内容（逻辑删除） */
export const deleteRulePageContent = (id: string) =>
  http.request<ApiBaseResponse<boolean>>(
    'delete',
    `${BASE}/rulePageContent/${id}`
  )
