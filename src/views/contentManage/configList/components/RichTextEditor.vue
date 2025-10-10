<script setup lang="ts">
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { onBeforeUnmount, ref } from 'vue'
import { t } from '@/plugins/i18n'

interface Props {
  modelValue: string
  placeholder?: string
  visible?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
}

defineProps<Props>()
const emits = defineEmits<Emits>()

const editor = ref<any>(null)

const onCreated = (editorInstance: any) => {
  editor.value = Object.seal(editorInstance)
}

const handleChange = (editor: any) => {
  emits('update:modelValue', editor.getHtml())
}

onBeforeUnmount(() => {
  if (!editor.value) {
    return
  }
  editor.value.destroy()
})
</script>

<template>
  <div
    v-if="visible"
    class="rich-text-editor"
  >
    <Toolbar
      style="border-bottom: 1px solid #ccc"
      :editor="editor"
      :defaultConfig="{}"
      mode="default"
    />

    <Editor
      :model-value="modelValue"
      style="height: 400px; overflow-y: hidden"
      :defaultConfig="{
        placeholder: placeholder || t('configList.pleaseInputContent')
      }"
      mode="default"
      @onCreated="onCreated"
      @onChange="handleChange"
    />
  </div>
</template>

<style scoped>
.rich-text-editor {
  width: 100%;
}
</style>
