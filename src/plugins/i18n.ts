// 多组件库的国际化和本地项目国际化兼容
import type { App, WritableComputedRef } from 'vue'
import { type Composer, type I18n, createI18n } from 'vue-i18n'
import { responsiveStorageNameSpace } from '@/config'
import { storageLocal } from '@pureadmin/utils'

// element-plus国际化
import enLocale from 'element-plus/es/locale/lang/en'
import zhLocale from 'element-plus/es/locale/lang/zh-cn'

// 导入基础语言包
const baseLocales = import.meta.glob('../../locales/*.y(a)?ml', { eager: true })
const enCommonYaml =
  (baseLocales['../../locales/en.yaml'] as any)?.default || {}

// 预加载所有模块语言包
const zhCommonYaml =
  (baseLocales['../../locales/zh-CN.yaml'] as any)?.default || {}
const moduleLocales = import.meta.glob('../../locales/modules/**/*.y(a)?ml')

// 模块语言包缓存
const moduleCache = new Map<string, Record<string, any>>()

// 语言代码映射
const localeMap = {
  zh: 'zh-CN',
  en: 'en'
}

// 获取当前语言
function getCurrentLocale() {
  return (
    storageLocal().getItem<StorageConfigs>(
      `${responsiveStorageNameSpace()}locale`
    )?.locale ?? 'zh'
  )
}

// 清除模块国际化缓存
export function clearModuleI18nCache(moduleName?: string) {
  if (moduleName) {
    // 清除特定模块的缓存
    const locales = Object.values(localeMap)

    locales.forEach(locale => {
      moduleCache.delete(`${moduleName}:${locale}`)
    })
  } else {
    // 清除所有模块缓存
    moduleCache.clear()
  }
}

function getModuleCache(moduleName: string, locale: string) {
  return moduleCache.get(`${moduleName}:${locale}`)
}

async function fetchModuleMessages(moduleName: string, locale: string) {
  const path = `../../locales/modules/${moduleName}/${locale}.yaml`

  if (!moduleLocales[path]) {
    return null
  }
  try {
    const mod = (await moduleLocales[path]()) as {
      default: Record<string, any>
    }

    return mod?.default ?? null
  } catch (err) {
    console.error(`load ${moduleName}/${locale}`, err)
    return null
  }
}

// 动态加载i18n模块
export async function loadI18nModule(moduleName: string) {
  const currentLocale = getCurrentLocale()
  const mappedLocale = localeMap[currentLocale]

  // 检查缓存
  const cacheKey = `${moduleName}:${mappedLocale}`

  const cached = getModuleCache(moduleName, mappedLocale)

  if (cached) {
    i18n.global.mergeLocaleMessage(currentLocale, cached)
    return true
  }

  const messages = await fetchModuleMessages(moduleName, mappedLocale)

  if (messages) {
    moduleCache.set(cacheKey, messages)
    i18n.global.mergeLocaleMessage(currentLocale, messages)
    return true
  }

  return false
}

// 初始化基础语言包配置
export const localesConfigs = {
  zh: {
    ...zhCommonYaml,
    ...zhLocale
  },
  en: {
    ...enCommonYaml,
    ...enLocale
  }
}

/**
 * 国际化转换工具函数
 * @param message message
 * @returns 转化后的message
 */
export function t(message: any = '', options?: Record<string, any>): string {
  if (!message) {
    return ''
  }

  // 处理存储动态路由的title,格式 {zh:"",en:""}
  if (typeof message === 'object') {
    const locale = (i18n.global.locale as WritableComputedRef<string>).value

    return message[locale] ?? ''
  }

  if ('te' in i18n.global && 't' in i18n.global) {
    const composer = i18n.global as Composer

    return composer.te(message) ? composer.t(message, options) : message
  }

  return message
}

/** 此函数只是配合i18n Ally插件来进行国际化智能提示，并无实际意义（只对提示起作用），如果不需要国际化可删除 */
export const $t = (key: string) => key

export const i18n: I18n = createI18n({
  legacy: false,
  locale: getCurrentLocale(),
  fallbackLocale: 'en',
  messages: localesConfigs
})

export function useI18n(app: App) {
  app.use(i18n)
}
