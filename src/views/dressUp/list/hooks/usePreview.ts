import type { DressUpFormData } from '../types'
import type { Ref } from 'vue'
import { t } from '@/plugins/i18n'

export function usePreview(formData: Ref<DressUpFormData>) {
  // 可以预览的属性
  // dressEffects dressEffectsRight 是气泡字段
  // dressImgBig 可能为动效文件，如SVGA
  const i18nKeys = ['dressImgI18n', 'dressImgBigI18n', 'dressEffectsMp4I18n']
  const languages = ['tr', 'ar', 'en']
  const PREVIEW_KEYS = [
    'dressImg',
    'dressImgBig',
    'dressEffects',
    'dressEffectsRight',
    'dressEffectsMp4'
  ]

  // 处理多语言字段，打平放入数组中， e.g. dressImgI18n-en
  i18nKeys.forEach(key => {
    languages.forEach(lang => {
      PREVIEW_KEYS.push(`${key}-${lang}`)
    })
  })

  const getSrc = (key: string) => {
    if (key.includes('I18n')) {
      const [k, i18nKey] = key.split('-')

      return formData.value[k]?.[i18nKey] ?? ''
    }
    return formData.value[key] ?? ''
  }

  const removePreview = (key: string) => {
    if (key.includes('I18n')) {
      const [k, i18nKey] = key.split('-')

      formData.value[k][i18nKey] = ''
    } else {
      formData.value[key] = ''
    }
  }

  const classifyPreviewKey = (key: string) => {
    if (!formData.value[key] && !key.includes('I18n')) {
      return null
    }

    const IMG_EXT = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp']
    const ext = getSrc(key).split('.').pop()?.toLowerCase()

    if (IMG_EXT.includes(ext)) {
      return 'img'
    }
    const EFFECTS_EXT = ['svga', 'mp4']

    if (EFFECTS_EXT.includes(ext)) {
      return 'effect'
    }
  }

  const KEY_TEXT_MAP = PREVIEW_KEYS.reduce(
    (acc, key) => {
      if (key.includes('I18n')) {
        const [k, i18nKey] = key.split('-')

        acc[key] = t(`dressUp.list.modal.preview.${k}${i18nKey.toUpperCase()}`)
      } else {
        acc[key] = t(`dressUp.list.modal.preview.${key}`)
      }
      return acc
    },
    {} as Record<string, string>
  )

  return {
    PREVIEW_KEYS,
    KEY_TEXT_MAP,
    getSrc,
    removePreview,
    classifyPreviewKey
  }
}
