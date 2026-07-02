<script setup lang="ts">
import X from '~icons/ep/close'
import { computed } from 'vue'

defineOptions({
  name: 'PreviewImg'
})

const props = defineProps<{
  src: string
  text?: string
  className?: string
}>()

defineEmits<{
  remove: []
}>()

// T793需求，预览动效后台兼容
const RESOURCE_SOURCE = 'static793'
const RESOURCE_TARGET = 'dynamic793-origin'
const imgSrc = computed(() =>
  props.src.replaceAll(RESOURCE_SOURCE, RESOURCE_TARGET)
)
</script>

<template>
  <div
    v-if="imgSrc"
    class="flex flex-col items-center gap-1 relative"
    :class="className"
  >
    <el-image
      :src="imgSrc"
      :preview-src-list="[imgSrc]"
      preview-teleported
      fit="contain"
      class="w-28 h-28 rounded"
    />

    <div
      v-if="text"
      class="text-sm text-center"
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
