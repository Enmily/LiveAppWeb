import type { RuleImageContent, RuleImageItem } from '../types'

export const roundAspectRatio = (ratio: number) =>
  Math.round(ratio * 10000) / 10000

export const readImageAspectRatio = (file: File): Promise<number> =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      const ratio =
        img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1

      URL.revokeObjectURL(objectUrl)
      resolve(roundAspectRatio(ratio))
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Failed to read image dimensions'))
    }

    img.src = objectUrl
  })

export const normalizeRuleImageItem = (raw: unknown): RuleImageItem | null => {
  if (typeof raw === 'string' && raw) {
    return { url: raw, aspectRatio: 0 }
  }

  if (raw && typeof raw === 'object' && 'url' in raw) {
    const item = raw as Record<string, unknown>
    const url = typeof item.url === 'string' ? item.url : ''

    if (!url) {
      return null
    }

    const aspectRatio =
      typeof item.aspectRatio === 'number' && item.aspectRatio > 0
        ? roundAspectRatio(item.aspectRatio)
        : 0

    return { url, aspectRatio }
  }

  return null
}

const parseImages = (raw: unknown): RuleImageItem[] => {
  const list = Array.isArray(raw) ? raw : []

  return list
    .map(normalizeRuleImageItem)
    .filter((item): item is RuleImageItem => !!item)
}

/** 将图片类型 content JSON 解析为完整结构 */
export const parseRuleImageContentObject = (raw?: string): RuleImageContent => {
  if (!raw) {
    return { images: [] }
  }

  try {
    const data = JSON.parse(raw)

    return {
      title: typeof data?.title === 'string' ? data.title : undefined,
      images: parseImages(data?.images)
    }
  } catch {
    return { images: [] }
  }
}

export const parseRuleImageContent = (raw?: string): RuleImageItem[] =>
  parseRuleImageContentObject(raw).images

export const serializeRuleImageContent = (
  images: RuleImageItem[],
  title = ''
): string =>
  JSON.stringify({
    title,
    images: images.map(item => ({
      url: item.url,
      aspectRatio: item.aspectRatio
    }))
  })
