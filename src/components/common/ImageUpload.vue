<script setup lang="ts">
import { formatToken, getToken } from '@/utils/auth'
import UploadPlaceholder from './UploadPlaceholder.vue'
import type { UploadProps } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'ImageUpload'
})

const props = withDefaults(
  defineProps<{
    action?: string
    label?: string
    itemClass?: string
    prop?: string
    required?: boolean
    headers?: Record<string, any>
    data?: Record<string, any>
    beforeUpload?: (_file: File) => boolean | Promise<boolean>
    accept?: string
  }>(),
  {
    action: '/kiti-newadmin/api/admin/file/upload/v2',
    label: t('buttons.uploadImage'),
    headers: () => ({
      Authorization: formatToken(getToken().token || '')
    }),
    itemClass: '',
    prop: '',
    required: false,
    data: () => ({ type: 'common' }),
    beforeUpload: undefined,
    accept: 'image/*'
  }
)

const img = defineModel<string>()

const defaultBeforeUpload: UploadProps['beforeUpload'] = file => {
  const isImage = file.type.startsWith('image/')

  if (!isImage) {
    message(t('tips.uploadImageOnly'))
  }
  return isImage
}

const beforeUpload = props.beforeUpload || defaultBeforeUpload

const onUploadSuccess = (res: any) => {
  img.value = res.result?.url || ''
}
</script>

<template>
  <el-form-item
    :label="label"
    :prop="prop"
    :required="required"
  >
    <el-upload
      :class="itemClass"
      :action="action"
      :data="data"
      :headers="headers"
      :show-file-list="false"
      :accept="accept"
      :before-upload="beforeUpload"
      :on-success="onUploadSuccess"
    >
      <template v-if="img">
        <el-image
          :src="img"
          style="max-width: 200px; height: 150px"
          lazy
          fit="fill"
        />
      </template>

      <UploadPlaceholder v-else />
    </el-upload>
  </el-form-item>
</template>
