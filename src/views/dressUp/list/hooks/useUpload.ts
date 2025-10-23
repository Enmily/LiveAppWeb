import { type Ref, ref } from 'vue'
import type { UploadFormData, UploadTypeEnum } from '../types'
import type { UploadInstance, UploadRequestHandler } from 'element-plus'
import type { AxiosProgressEvent } from 'axios'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { upload } from '@/api/dressUp/list'

export interface UseUploadOptions {
  /** 上传类型 */
  parseType: UploadTypeEnum
  /** 获取装扮类型的函数 */
  getDressType: () => string | number | undefined
  /** 上传成功回调 */
  onSuccess?: (result: any) => void
  /** 上传失败回调 */
  onError?: (error: any) => void
  /** 是否显示进度条 */
  showProgress?: boolean
}

export interface UseUploadReturn {
  /** 上传实例引用 */
  uploadRef: Ref<UploadInstance | undefined>
  /** 上传进度 */
  progress: Ref<number>
  /** 加载状态 */
  loading: Ref<boolean>
  /** 上传处理函数 */
  handleUpload: UploadRequestHandler
  /** 清理上传文件 */
  clearFiles: () => void
  /** 重置状态 */
  reset: () => void
}

/**
 * 通用上传Hook
 * @param options 上传配置选项
 * @returns 上传相关的状态和方法
 */
export function useUpload(options: UseUploadOptions): UseUploadReturn {
  const {
    parseType,
    getDressType,
    onSuccess,
    onError,
    showProgress = false
  } = options

  const uploadRef = ref<UploadInstance>()
  const progress = ref(0)
  const loading = ref(false)

  const onUploadProgress = (progressEvent: AxiosProgressEvent) => {
    if (showProgress) {
      progress.value = Math.round(
        (progressEvent.loaded / progressEvent.total) * 100
      )
    }
  }

  const handleUpload: UploadRequestHandler = async uploadOptions => {
    try {
      loading.value = true
      if (showProgress) {
        progress.value = 0
      }

      const dressType = getDressType()

      if (!dressType) {
        throw new Error('装扮类型不能为空')
      }

      const uploadForm = new FormData()

      uploadForm.set('parseType', parseType)
      uploadForm.set('dressType', dressType as string)
      uploadForm.set('file', uploadOptions.file, uploadOptions.file.name)

      const res = await upload({
        data: uploadForm as unknown as UploadFormData,
        ...(showProgress && { onUploadProgress })
      })

      if (res.resultCode === 1) {
        message(t('dressUp.list.modal.fileUploadTips.uploadSuccess'), {
          type: 'success'
        })
        onSuccess?.(res.result)
      } else {
        clearFiles()
        const errorMessage = `${t('dressUp.list.modal.fileUploadTips.uploadFailed')}:${res.message}`

        message(errorMessage, { type: 'error' })
        onError?.(new Error(errorMessage))
      }
    } catch (error) {
      clearFiles()
      const errorMessage =
        error instanceof Error
          ? error.message
          : t('dressUp.list.modal.fileUploadTips.uploadFailed')

      message(errorMessage, { type: 'error' })
      onError?.(error)
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  const clearFiles = () => {
    uploadRef.value?.clearFiles()
  }

  const reset = () => {
    progress.value = 0
    loading.value = false
    clearFiles()
  }

  return {
    uploadRef,
    progress,
    loading,
    handleUpload,
    clearFiles,
    reset
  }
}
