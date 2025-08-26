<script setup lang="ts">
import Plus from '~icons/ep/plus'

defineOptions({
  name: 'UploadPlaceholder'
})

withDefaults(
  defineProps<{
    width?: string
    height?: string
    iconSize?: string
  }>(),
  {
    width: 'w-32',
    height: 'h-32',
    iconSize: 'text-3xl'
  }
)
</script>

<template>
  <div
    :class="`${width} ${height} flex justify-center items-center border-2 border-dotted rounded-md hover:border-[var(--el-color-primary)]`"
  >
    <Plus :class="`${iconSize} text-[#8c939d] text-center`" />
  </div>
</template>
