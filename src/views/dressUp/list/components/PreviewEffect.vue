<script setup lang="ts">
import { computed, onMounted, onUnmounted, useTemplateRef } from 'vue'
import SVGA from 'svgaplayerweb'
import X from '~icons/ep/close'

enum EffectsExtEnum {
  SVGA = 'svga',
  MP4 = 'mp4'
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
// svga 或 mp4
const ext = computed(() => props.src.split('.').pop())
const svgaPlayerRef = useTemplateRef('svgaPlayer')

const initSvgaplayer = () => {
  const parser = new SVGA.Parser()
  const player = new SVGA.Player(svgaPlayerRef.value)

  parser.load(props.src, videoItem => {
    player.setVideoItem(videoItem)
    player.setContentMode('AspectFit')
    player.startAnimation()
  })

  onUnmounted(() => {
    player.stopAnimation(true)
  })
}

onMounted(() => {
  if (ext.value === EffectsExtEnum.SVGA) {
    initSvgaplayer()
  }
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
