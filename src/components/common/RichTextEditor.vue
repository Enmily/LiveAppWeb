<script setup lang="ts">
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { Ref, computed, onBeforeUnmount, shallowRef } from 'vue'
import { i18nChangeLanguage } from '@wangeditor/editor'
import { t } from '@/plugins/i18n'
import { useTranslationLang } from '@/layout/hooks/useTranslationLang'

defineOptions({
  name: 'RichTextEditor'
})

const { locale } = useTranslationLang()
const valueHtml = defineModel<string>({ default: '' })
const props = withDefaults(
  defineProps<{
    mode?: 'default' | 'simple'
    placeholder?: string
  }>(),
  {
    mode: 'default'
  }
)

const editorRef: Ref<typeof Editor> = shallowRef<typeof Editor>()

i18nChangeLanguage(locale.value === 'en' ? 'en' : 'zh-CN')

const toolbarConfig = {}
const editorConfig = computed(() => ({
  placeholder: props.placeholder || t('common.pleaseInput')
}))

const handleCreated = (editor: typeof Editor) => {
  editorRef.value = editor
}

onBeforeUnmount(() => {
  const editor = editorRef.value

  if (!editor) {
    return
  }
  editor.destroy()
})
</script>

<template>
  <div style="border: 1px solid #ccc">
    <Toolbar
      style="border-bottom: 1px solid #ccc"
      :editor="editorRef"
      :defaultConfig="toolbarConfig"
      :mode="mode"
    />

    <Editor
      v-model="valueHtml"
      style="height: 500px; overflow-y: hidden"
      :default-config="editorConfig"
      :mode="mode"
      @on-created="handleCreated"
    />
  </div>
</template>
