const getCookies = () => {
  const cookies = {}

  if (typeof document !== 'undefined') {
    document.cookie.split(';').forEach(cookie => {
      const [name, value] = cookie.split('=').map(c => c.trim())

      cookies[name] = decodeURIComponent(value)
    })
  }
  return cookies
}

export const getTokenFromCookies = () => {
  try {
    const authToken = getCookies()['authorized-token']

    if (!authToken) {
      return ''
    }
    return JSON.parse(authToken).token || ''
  } catch (e) {
    console.error('解析 token 失败:', e)
    return ''
  }
}

export const getFileName = path => {
  if (!path) {
    return ''
  }

  // 处理 URL 格式，移除查询参数和锚点
  let cleanPath = path.split('?')[0].split('#')[0]

  // 处理反斜杠，转换为正斜杠
  if (cleanPath.lastIndexOf('\\') >= 0) {
    const reg = new RegExp('\\\\', 'g')

    cleanPath = cleanPath.replace(reg, '/')
  }

  // 提取最后一个斜杠后的文件名
  return cleanPath.substring(cleanPath.lastIndexOf('/') + 1)
}
