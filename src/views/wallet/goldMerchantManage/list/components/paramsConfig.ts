import {
  type GoldMerchantListParams,
  type GoldMerchantSearchParams,
  MerchantTypeEnum
} from '../types'
import type { UseTableOptions } from '@/hooks/useTable'
import { ref } from 'vue'

type SearchParams = Pick<UseTableOptions, 'searchParams' | 'transformParams'>

export const goldMerchantSearchParamsConfig: SearchParams = {
  searchParams: ref({
    filterTest: true
  }),
  transformParams: (
    searchParams: GoldMerchantSearchParams,
    pagination
  ): GoldMerchantListParams => ({
    ...searchParams,
    // forTest 值为1时仅为测试账号，0时列表为除测试账号，不传参为全部账号
    forTest: searchParams.forTest ? 0 : null,
    startTime: searchParams?.endTime?.[0],
    endTime: searchParams?.endTime?.[1],
    merchantType: MerchantTypeEnum.FIRST, // 业务为打开一级币商列表模态框
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  })
}

export const userSearchParamsConfig: SearchParams = {
  searchParams: ref({})
}
