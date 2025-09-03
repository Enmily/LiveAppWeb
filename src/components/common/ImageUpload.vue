<script setup lang="ts">
import Plus from '~icons/ep/plus'
import type { UploadProps } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'ImageUpload'
})
withDefaults(
  defineProps<{
    action?: string
    label?: string
    itemClass?: string
    prop?: string
    required?: boolean
    headers?: Record<string, any>
    data?: Record<string, any>
  }>(),
  {
    action: '/kiti-newadmin/zhongben-admin/sys/common/uploadAli',
    label: t('buttons.uploadImage'),
    itemClass: '',
    prop: '',
    required: false,
    data: () => ({ biz: 'temp' })
  }
)
const img = defineModel<string>()

const beforeUpload: UploadProps['beforeUpload'] = file => {
  const isImage = file.type.startsWith('image/')

  if (!isImage) {
    message(t('tips.uploadImageOnly'))
  }
  return isImage
}
const onUploadSuccess = (res: any) => {
  img.value = res.message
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

      <div
        v-else
        class="w-32 h-32 flex justify-center items-center border-2 border-dotted rounded-md hover:border-[var(--el-color-primary)]"
      >
        <Plus class="text-3xl text-[#8c939d] text-center" />
      </div>
    </el-upload>
  </el-form-item>
</template>
