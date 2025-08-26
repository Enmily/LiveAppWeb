<script setup lang="ts">
import { nextTick, watch } from 'vue'
import Plus from '~icons/ep/plus'
import SVGA from 'svgaplayerweb'
import type { UploadProps } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'EffectsUpload'
})

const model = defineModel<string>()
const props = defineProps<{
  action?: string
  label: string
  prop?: string
  itemClass?: string
  canvasId: string
  data?: Record<string, any>
}>()
let svga = {
  player: null as SVGA.Player | null,
  parser: null as SVGA.Parser | null
}

const beforeUpload: UploadProps['beforeUpload'] = file => {
  const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
  // 上传动效前校验，仅允许 gif、jpeg、jpg、png、mp4、svga
  const effectAcceptTypes = [
    'image/gif',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'video/mp4'
  ]
  const effectExts = ['.gif', '.jpeg', '.jpg', '.mp4', '.png', '.svga']
  const isAccept =
    effectAcceptTypes.includes(file.type) || effectExts.includes(ext)

  if (!isAccept) {
    message(t('tips.onlySupportEffect'))
  }
  return isAccept
}

const onUploadSuccess = (res: { message: string }) => {
  model.value = res.message
}

// SVGA 播放
const playSVGA = (url: string) => {
  nextTick(() => {
    const canvas = document.getElementById(props.canvasId) as HTMLCanvasElement

    if (!canvas || !url.endsWith('.svga')) {
      return
    }
    if (!svga.player) {
      svga.player = new SVGA.Player(canvas)
      svga.parser = new SVGA.Parser()
    }
    svga.parser?.load(url, (videoItem: any) => {
      svga.player?.setVideoItem(videoItem)
      svga.player?.startAnimation()
    })
  })
}

watch(
  model,
  (val, oldVal) => {
    if (val && val.endsWith('.svga') && val !== oldVal) {
      playSVGA(val)
    }
  },
  { immediate: true }
)
</script>

<template>
  <el-form-item
    :label="label"
    :prop="prop"
    :class="itemClass"
  >
    <el-upload
      accept="image/gif,image/jpeg,image/jpg,image/png,video/mp4,.svga"
      :action="action || '/kiti-newadmin/zhongben-admin/sys/common/uploadAli'"
      :data="data || { biz: 'temp' }"
      :show-file-list="false"
      :before-upload="beforeUpload"
      :on-success="onUploadSuccess"
    >
      <div v-if="model">
        <template v-if="/\.(gif|png|jpe?g)$/i.test(model)">
          <el-image
            :src="model"
            style="max-width: 200px; height: 150px"
            lazy
            fit="fill"
          />
        </template>

        <template v-else-if="/\.mp4$/i.test(model)">
          <video
            :src="model"
            style="max-width: 200px; height: 150px"
            controls
          />
        </template>

        <template v-else-if="/\.svga$/i.test(model)">
          <canvas
            :id="canvasId"
            width="200"
            height="150"
            style="vertical-align: middle"
          />
        </template>

        <template v-else>
          <span>{{ model }}</span>
        </template>
      </div>

      <div
        v-else
        class="w-32 h-32 flex justify-center items-center border-2 border-dotted rounded-md hover:border-[var(--el-color-primary)]"
      >
        <Plus class="text-3xl text-[#8c939d] text-center" />
      </div>
    </el-upload>
  </el-form-item>
</template>
