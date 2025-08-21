<script setup lang="ts">
import Plus from '~icons/ep/plus'

defineOptions({
  name: 'UploadImage'
})

const model = defineModel<string>()

const onImageUploadSuccess = (res: any) => {
  model.value = res.message
}
</script>

<template>
  <el-upload
    action="/zhongben-admin/sys/common/uploadAli"
    :show-file-list="false"
    :on-success="onImageUploadSuccess"
  >
    <el-image
      v-if="model"
      :src="model"
      class="w-32 h-32"
      fit="contain"
    />

    <div
      v-if="!model"
      class="w-32 h-32 flex justify-center items-center border-2 border-dotted rounded-md hover:border-[var(--el-color-primary)]"
    >
      <Plus class="text-3xl text-[#8c939d] text-center" />
    </div>
  </el-upload>
</template>
