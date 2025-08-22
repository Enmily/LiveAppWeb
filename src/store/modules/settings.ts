import { type SetType, getConfig, store } from '../utils'
import { defineStore } from 'pinia'
import { t } from '@/plugins/i18n'

export const useSettingStore = defineStore('pure-setting', {
  state: (): SetType => ({
    title: t(getConfig().Title),
    fixedHeader: getConfig().FixedHeader,
    hiddenSideBar: getConfig().HiddenSideBar
  }),
  getters: {
    getTitle(state) {
      return state.title
    },
    getFixedHeader(state) {
      return state.fixedHeader
    },
    getHiddenSideBar(state) {
      return state.hiddenSideBar
    }
  },
  actions: {
    CHANGE_SETTING({ key, value }) {
      if (Reflect.has(this, key)) {
        this[key] = value
      }
    },
    changeSetting(data) {
      this.CHANGE_SETTING(data)
    }
  }
})

export function useSettingStoreHook() {
  return useSettingStore(store)
}
