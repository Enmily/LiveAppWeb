import type { WithdrawalRecordSearchParams } from '@/views/wallet/withdrawalAndPoint/withdrawalRecord/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

/** 提现记录导出 */
export const exportWithdrawalRecord = (data: WithdrawalRecordSearchParams) =>
  http
    .request<Blob>(
      'post',
      // TODO: 替换为真实后端导出接口
      'kiti-wallet/api/admin/anchorWithdrawalToUnion/export',
      {
        data,
        responseType: 'blob'
      }
    )
    .then(res => {
      downloadBlob(res, '主播工会渠道提现记录.xls')
    })
