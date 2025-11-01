import type { PostPayChannelSetExportRequest } from '@/api/payChannelSet'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

export const downloadFile = (data: PostPayChannelSetExportRequest) =>
  http
    .request(
      'post',
      'kiti-wallet/api/admin/payChannel/set/export',
      { data },
      { responseType: 'blob' }
    )
    .then((res: Blob) => {
      // 处理文件下载
      downloadBlob(res, '渠道套餐列表.xls')
    })
