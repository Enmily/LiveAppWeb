<script setup lang="ts">
import {
  computed,
  onMounted,
  onUnmounted,
  shallowRef,
  useTemplateRef
} from 'vue'
import SVGA from 'svgaplayerweb'
import X from '~icons/ep/close'
import { usePag } from '../hooks/usePag'

enum EffectsExtEnum {
  SVGA = 'svga',
  MP4 = 'mp4',
  PAG = 'pag'
}

defineOptions({
  name: 'PreviewEffect'
})

const props = defineProps<{
  src: string
  text?: string
}>()

defineEmits<{
  remove: []
}>()
const ext = computed(() => {
  const src = props.src || ''
  const cleaned = src.split('?')[0].split('#')[0]

  return cleaned.split('.').pop()?.toLowerCase()
})
const svgaPlayerRef = useTemplateRef('svgaPlayer')
const pagRef = useTemplateRef('pagView')

const initSvgaplayer = () => {
  const parser = new SVGA.Parser()
  const player = new SVGA.Player(svgaPlayerRef.value)

  parser.load(props.src, videoItem => {
    player.setVideoItem(videoItem)
    player.setContentMode('AspectFit')
    player.startAnimation()
  })
}

const pagView = shallowRef(null)
const { getPag } = usePag()
let destroyed = false
const abortControllerRef = shallowRef(null)
const destroyPag = () => {
  destroyed = true
  try {
    abortControllerRef.value?.abort?.()
  } catch {}
  try {
    pagView.value?.destroy?.()
    pagView.value = null
  } catch {}
}

const playPag = async (url: string) => {
  const pagContainer = pagRef.value
  const cleanedUrl = (url || '').split('?')[0].split('#')[0]

  if (!pagContainer || !/\.pag$/i.test(cleanedUrl)) {
    return
  }

  try {
    destroyPag()
  } catch {}

  const PAG = await getPag()

  destroyed = false
  const controller = new AbortController()

  abortControllerRef.value = controller

  fetch(cleanedUrl, { signal: controller.signal })
    .then(res => res.blob())
    .then(async blob => {
      if (destroyed) {
        return
      }
      const file = new window.File(
        [blob],
        cleanedUrl.replace(/(.*\/)*([^.]+)/i, '$2')
      )
      const pagFile = await PAG.PAGFile.load(file)

      if (destroyed) {
        return
      }
      pagView.value = await PAG.PAGView.init(pagFile, pagContainer)

      pagView.value.setRepeatCount(0)
      await pagView.value.play()
    })
}

defineExpose({ destroyPag })

onMounted(() => {
  if (ext.value === EffectsExtEnum.SVGA) {
    initSvgaplayer()
  } else if (ext.value === EffectsExtEnum.PAG) {
    playPag(props.src)
  }
})

onUnmounted(() => {
  destroyPag()
})
</script>

<template>
  <div
    v-if="src"
    class="flex flex-col gap-1 items-center relative"
  >
    <div class="w-28 h-28">
      <div
        v-if="ext === EffectsExtEnum.SVGA"
        ref="svgaPlayer"
        class="w-full h-28"
      />

      <div
        v-else-if="ext === EffectsExtEnum.MP4"
        class="w-full h-full flex items-center justify-center bg-black"
      >
        <video
          :src="src"
          controls
          autoplay
          loop
          muted
          class="max-w-full max-h-full object-cover"
        />
      </div>

      <canvas
        v-if="ext === EffectsExtEnum.PAG"
        ref="pagView"
        class="w-full h-28"
      />
    </div>

    <div
      v-if="text"
      class="text-sm text-center text-black/80"
    >
      {{ text }}
    </div>

    <div
      class="absolute -top-1 -right-1 rounded-full bg-red-500 cursor-pointer p-[1px]"
      @click="$emit('remove')"
    >
      <X
        color="white"
        font-size="12px"
      />
    </div>
  </div>
</template>
