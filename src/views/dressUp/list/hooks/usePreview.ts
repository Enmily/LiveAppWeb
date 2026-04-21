import type { DressUpFormData } from '../types'
import type { Ref } from 'vue'
import { t } from '@/plugins/i18n'

export function usePreview(formData: Ref<DressUpFormData>) {
  // 可以预览的属性
  // dressEffects dressEffectsRight 是气泡字段
  // dressImgBig 可能为动效文件，如SVGA
  const i18nKeys = ['dressImgI18n', 'dressImgBigI18n', 'dressEffectsMp4I18n']
  const languages = ['tr', 'ar', 'en', 'ru']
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

  const pickUrlFromJson = (value: string) => {
    if (!value) {
      return ''
    }
    const v = value.trim()

    if (!(v.startsWith('[') || v.startsWith('{'))) {
      return value
    }
    try {
      const data = JSON.parse(v)

      if (Array.isArray(data)) {
        const items = data.filter(i => typeof i?.url === 'string')

        if (!items.length) {
          return ''
        }
        const withSize = items.map(i => {
          const url = i.url as string
          const raw = i.size
          let size = 0

          if (typeof raw === 'number' && Number.isFinite(raw)) {
            size = raw
          } else if (typeof raw === 'string') {
            const s = raw.trim().replace('×', 'x')
            const m = s.match(/^(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)/i)

            if (m) {
              const w = parseFloat(m[1])
              const h = parseFloat(m[2])

              size = Number.isFinite(w) && Number.isFinite(h) ? w * h : 0
            } else {
              const f = parseFloat(s)

              size = Number.isFinite(f) ? f : 0
            }
          }
          return { url, size }
        })
        const chosen = withSize.sort((a, b) => b.size - a.size)[0] ?? items[0]

        return chosen.url
      }
      if (typeof data?.url === 'string') {
        return data.url
      }
    } catch {}
    return ''
  }

  const getSrc = (key: string) => {
    if (key.includes('I18n')) {
      const [k, i18nKey] = key.split('-')

      const raw = formData.value[k]?.[i18nKey] ?? ''

      if (k === 'dressEffectsMp4I18n' || k === 'dressImgBigI18n') {
        return pickUrlFromJson(raw)
      }
      return raw
    }
    const raw = formData.value[key] ?? ''

    if (key === 'dressEffectsMp4' || key === 'dressImgBig') {
      return pickUrlFromJson(raw)
    }
    return raw
  }

  const removePreview = (key: string) => {
    if (key.includes('I18n')) {
      const [k, i18nKey] = key.split('-')

      formData.value[k][i18nKey] = ''
    } else {
      formData.value[key] = ''
    }
  }

  const classifyPreviewKey = (key: string): 'img' | 'effect' => {
    if (!getSrc(key)) {
      return null
    }

    const IMG_EXT = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp']
    const src = getSrc(key) || ''
    const cleaned = src.split('?')[0].split('#')[0]
    const ext = cleaned.split('.').pop()?.toLowerCase()

    if (IMG_EXT.includes(ext)) {
      return 'img'
    }
    const EFFECTS_EXT = ['svga', 'mp4', 'pag']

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
