<script setup lang="ts">
import type { UploadProps, UploadRequestOptions } from 'element-plus'
import { ref } from 'vue'

import { http } from '@/utils/http'

defineOptions({
  name: 'AxiosUpload'
})

const props = withDefaults(
  defineProps<{
    action: string
    headers?: Record<string, any>
    data?: Record<string, any> | (() => Record<string, any>)
    beforeUpload?: UploadProps['beforeUpload']
    accept?: string
    limit?: number
    showFileList?: boolean
    disabled?: boolean
    class?: string
  }>(),
  {
    headers: () => ({}),
    data: () => ({}),
    beforeUpload: undefined,
    accept: undefined,
    limit: undefined,
    showFileList: true,
    disabled: false,
    class: ''
  }
)

const emit = defineEmits<{
  success: [response: any]
  error: [error: any]
  'update:file-list': [fileList: any[]]
}>()

const uploadRef = ref()

// 处理 el-upload 的 on-error 事件
const handleError = (error: any) => {
  emit('error', error)
}

// 暴露 clearFiles 方法
const clearFiles = () => {
  uploadRef.value?.clearFiles()
}

defineExpose({
  clearFiles
})

// 自定义上传请求，使用 axios 以便走拦截器
const customUploadRequest = async (options: UploadRequestOptions) => {
  const formData = new FormData()

  // 添加文件
  formData.append('file', options.file)

  // 添加额外的 data
  const extraData =
    typeof props.data === 'function' ? props.data() : props.data || {}

  Object.keys(extraData).forEach(key => {
    const value = extraData[key]

    if (value !== null && value !== undefined) {
      if (value instanceof File || value instanceof Blob) {
        formData.append(key, value)
      } else if (Array.isArray(value)) {
        value.forEach((item, index) => {
          formData.append(`${key}[${index}]`, String(item))
        })
      } else {
        formData.append(key, String(value))
      }
    }
  })

  try {
    // 将 action URL 转换为相对路径（去掉可能的域名前缀）
    let url = props.action

    // 如果 action 是完整 URL，提取路径部分
    if (url.startsWith('http://') || url.startsWith('https://')) {
      const urlObj = new URL(url)

      url = urlObj.pathname + urlObj.search
    }

    // 如果 action 以 /kiti-newadmin 开头，去掉这个前缀（因为 http.request 会自动添加）
    if (url.startsWith('/kiti-newadmin')) {
      url = url.replace('/kiti-newadmin', '')
    }

    const response = await http.request('post', url, {
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...props.headers
      }
    })

    // 调用成功回调
    options.onSuccess(response)
    emit('success', response)
  } catch (error: any) {
    // 调用失败回调（el-upload 会自动触发 on-error）
    options.onError(error)
    // 同时 emit 错误事件，确保外部能接收到
    emit('error', error)
  }
}
</script>

<template>
  <el-upload
    ref="uploadRef"
    :class="props.class"
    :accept="accept"
    :http-request="customUploadRequest"
    :limit="limit"
    :disabled="disabled"
    :before-upload="beforeUpload"
    :show-file-list="showFileList"
    :on-error="handleError"
  >
    <slot />
  </el-upload>
</template>
