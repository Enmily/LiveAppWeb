<script setup lang="ts">
import X from '~icons/ep/close'

defineOptions({
  name: 'PreviewImg'
})

defineProps<{
  src: string
  text?: string
  className?: string
}>()

defineEmits<{
  remove: []
}>()
</script>

<template>
  <div
    v-if="src"
    class="flex flex-col items-center gap-1 relative"
    :class="className"
  >
    <el-image
      :src="src"
      :preview-src-list="[src]"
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
