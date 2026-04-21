import { defineStore } from 'pinia'
import { domainCatalogList } from '@/api/userList'

import type { IDomainCatalog } from '@/views/user/list/types'
import { store } from '../utils'

export const useDomainStore = defineStore('app-domain', {
  state: () => ({
    catalog: [] as IDomainCatalog[],
    isFetched: false
  }),
  actions: {
    async fetchCatalog() {
      if (this.isFetched) {
        return this.catalog
      }
      try {
        const res = await domainCatalogList()

        this.catalog = res?.result || (res as any)?.data || []
        this.isFetched = true
      } catch (error) {
        console.error('获取域名配置目录失败:', error)
      }
      return this.catalog
    }
  }
})

export function useDomainStoreHook() {
  return useDomainStore(store)
}
