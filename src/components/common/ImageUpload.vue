<script setup lang="ts">
import type { UploadProps } from 'element-plus'
import { message } from '@/utils/message'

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
    data?: Record<string, any>
  }>(),
  {
    action: '/zhongben-admin/sys/common/uploadAli',
    label: '上传图片',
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
    message('只能上传图片文件')
  }
  return isImage
}
const handleSuccess = (res: any) => {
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
      :show-file-list="false"
      :before-upload="beforeUpload"
      :on-success="handleSuccess"
    >
      <template v-if="img">
        <el-image
          :src="img"
          style="max-width: 200px; height: 150px"
          lazy
          fit="fill"
        />
      </template>

      <el-button
        v-else
        type="primary"
      >
        {{ label }}
      </el-button>
    </el-upload>
  </el-form-item>
</template>
