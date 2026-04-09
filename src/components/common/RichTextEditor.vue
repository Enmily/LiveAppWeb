<script setup lang="ts">
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { IDomEditor, IEditorConfig } from '@wangeditor/editor'
import { Ref, computed, onBeforeUnmount, shallowRef, watch } from 'vue'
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
    mode: 'default',
    placeholder: t('common.pleaseInput')
  }
)

const editorRef: Ref<typeof Editor> = shallowRef<typeof Editor>()

i18nChangeLanguage(locale.value === 'en' ? 'en' : 'zh-CN')

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (event: ProgressEvent<FileReader>) =>
      reject(event.target?.error ?? event)
    reader.readAsDataURL(file)
  })

const toolbarConfig = {}
const editorConfig = computed<Partial<IEditorConfig>>(() => ({
  placeholder: props.placeholder,
  MENU_CONF: {
    uploadImage: {
      base64LimitSize: 100 * 1024, // 使用 base64 插入
      customUpload: (
        file: File,
        insertFn: (_src: string, _alt?: string, _href?: string) => void
      ) => {
        readFileAsDataUrl(file)
          .then(dataUrl => {
            insertFn(dataUrl)
          })
          .catch(error => {
            console.error('Failed to convert image to base64', error)
          })
      }
    }
  }
}))

const handleCreated = (editor: typeof Editor) => {
  editorRef.value = editor
}
const unwrapStrongWrappedLinks = (html: string) => {
  if (typeof window === 'undefined') {
    return null
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  let modified = false

  // 判断节点是否只包含空白（包括 \u00A0 不间断空格）
  const isWhitespaceTextNode = (node: Node) =>
    node.nodeType === Node.TEXT_NODE &&
    !/\S/.test((node.textContent || '').replace(/\u00A0/g, ' '))

  const isWhitespaceElementNode = (node: Node) =>
    node.nodeType === Node.ELEMENT_NODE &&
    !/\S/.test(((node as Element).textContent || '').replace(/\u00A0/g, ' '))

  const isIgnorableNode = (node: Node) =>
    isWhitespaceTextNode(node) || isWhitespaceElementNode(node)

  doc.querySelectorAll('strong').forEach(strong => {
    const anchorChildren = Array.from(strong.children).filter(
      (child): child is HTMLAnchorElement =>
        child.tagName === 'A' && Boolean((child as HTMLAnchorElement).href)
    )

    // 必须恰好包含一个合法的 a 标签
    if (anchorChildren.length !== 1) {
      return
    }

    const anchor = anchorChildren[0]

    const childNodes = Array.from(strong.childNodes)
    const anchorIndex = childNodes.indexOf(anchor)

    if (anchorIndex === -1) {
      return
    }

    const preNodes = childNodes.slice(0, anchorIndex)
    const postNodes = childNodes.slice(anchorIndex + 1)

    // 如果除了 a 以外还存在不可忽略的内容（非空白文本/元素），则放弃转换
    const hasNonIgnorable = [...preNodes, ...postNodes].some(
      node => !isIgnorableNode(node)
    )

    if (hasNonIgnorable) {
      return
    }

    // 将 a 的内容包裹到内部 strong 中
    const innerStrong = document.createElement('strong')

    while (anchor.firstChild) {
      innerStrong.appendChild(anchor.firstChild)
    }

    // 保留顺序：先移动 a 之前的空白节点，再插入 strong，再移动之后的空白节点
    preNodes.forEach(node => {
      anchor.appendChild(node)
    })

    anchor.appendChild(innerStrong)

    postNodes.forEach(node => {
      anchor.appendChild(node)
    })

    // 用新的 a 替换 strong
    strong.replaceWith(anchor)

    modified = true
  })

  // 移除超链接的 target/rel 属性，避免默认 _blank会导致ios跳转异常
  // doc.querySelectorAll('a').forEach(a => {
  //   if (a.hasAttribute('target')) {
  //     a.removeAttribute('target')
  //     modified = true
  //   }
  //   if (a.hasAttribute('rel')) {
  //     a.removeAttribute('rel')
  //     modified = true
  //   }
  // })

  return modified ? doc.body.innerHTML : null
}

// v-model 初始化的 HTML 也需要做一次转换
watch(
  valueHtml,
  newVal => {
    const transformed = newVal ? unwrapStrongWrappedLinks(newVal) : null

    if (transformed && transformed !== newVal) {
      valueHtml.value = transformed
    }
  },
  { immediate: true }
)

const customPaste = (editor: IDomEditor, event, callback) => {
  const html = event.clipboardData?.getData('text/html')
  const transformedHtml = html ? unwrapStrongWrappedLinks(html) : null

  if (transformedHtml) {
    event.preventDefault()
    editor.dangerouslyInsertHtml(transformedHtml)
    callback(false)
    return
  }

  callback(true)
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
  <div
    class="rich-text-editor"
    style="border: 1px solid #ccc"
  >
    <Toolbar
      style="border-bottom: 1px solid #ccc"
      :editor="editorRef"
      :defaultConfig="toolbarConfig"
      :mode="mode"
    />

    <Editor
      v-model="valueHtml"
      class="editor"
      style="height: 500px; overflow-y: hidden"
      :mode="mode"
      :default-config="editorConfig"
      @on-created="handleCreated"
      @custom-paste="customPaste"
    />
  </div>
</template>

<style lang="scss" scoped>
.rich-text-editor {
  .editor :deep(.w-e-text-container .w-e-scroll a) {
    color: #409eff !important;
    text-decoration: underline !important;
  }
}
</style>
