import { type Ref, onBeforeMount, watch } from 'vue'
import { clearModuleI18nCache } from '@/plugins/i18n'
import { i18nChangeLanguage } from '@wangeditor/editor'
import { useI18n } from 'vue-i18n'
import { useNav } from './useNav'
import { useRoute } from 'vue-router'

export function useTranslationLang(ref?: Ref) {
  const { $storage, changeTitle, handleResize } = useNav()
  const { locale, t } = useI18n()
  const route = useRoute()

  function translationCh() {
    if (locale.value === 'zh') {
      return
    }
    // 清除已缓存模块语言（避免语言残留）
    clearModuleI18nCache()
    $storage.locale = { locale: 'zh' }
    locale.value = 'zh'
    i18nChangeLanguage('zh-CN')
    ref && handleResize(ref.value)
    // 手动增加语言切换需要刷新页面，确保组件内的语言切换生效
    location.reload()
  }

  function translationEn() {
    if (locale.value === 'en') {
      return
    }
    // 清除已缓存模块语言（避免语言残留）
    clearModuleI18nCache()
    $storage.locale = { locale: 'en' }
    locale.value = 'en'
    i18nChangeLanguage('en')
    ref && handleResize(ref.value)
    location.reload()
  }

  watch(
    () => locale.value,
    () => {
      changeTitle(route.meta)
    }
  )

  onBeforeMount(() => {
    locale.value = $storage.locale?.locale ?? 'zh'
  })

  return {
    t,
    route,
    locale,
    translationCh,
    translationEn
  }
}
