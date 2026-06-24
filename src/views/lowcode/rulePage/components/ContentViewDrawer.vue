<script setup lang="ts">
import {
  IsPublishedEnum,
  IsUsedEnum,
  type RuleContentParagraphType,
  type RuleContentStyle,
  type RuleImageItem,
  type RulePageContentRecord,
  type RulePageContentTreeNode,
  type RulePageRecord,
  RulePageTypeEnum,
  type RulePageVersionTree
} from '../types'
import {
  type TableCell,
  createTableCell,
  getTableCellAlign,
  normalizeTableRows,
  serializeTableRows
} from '../utils/tableCell'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  createRulePageContent,
  getRulePageContentDetail,
  getRulePageContentTree,
  publishRulePageContent,
  updateRulePageContent,
  useRulePageContent
} from '@/api/lowcode/rulePage'
import { getContentStyleOptions, getLangOptions } from '../pageConfig'
import {
  parseRuleImageContentObject,
  serializeRuleImageContent
} from '../utils/imageContent'

import { ElMessageBox } from 'element-plus'

import dayjs from 'dayjs'

import CreateFromVersionModal from './CreateFromVersionModal.vue'
import CreateVersionModal from './CreateVersionModal.vue'
import DeleteVersionModal from './DeleteVersionModal.vue'
import ImageContentEditor from './ImageContentEditor.vue'
import RichTextEditor from '@/components/common/RichTextEditor.vue'
import TranslateContentModal from './TranslateContentModal.vue'
import VersionGraph from './VersionGraph.vue'

import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  changed: []
}>()

// 编辑器内部模型：style 用预设 key（下拉），序列化时转成后端的 style 对象
interface EditorParagraph {
  uid: number
  type: RuleContentParagraphType
  value: string
  rows: TableCell[][]
  style: string
}

interface EditorSection {
  uid: number
  title: string
  style: string
  paras: EditorParagraph[]
}

interface EditorChapter {
  uid: number
  title: string
  style: string
  sections: EditorSection[]
}

const DEFAULT_STYLE = 'default'
const DEFAULT_LANG = 'zh-CN'

let uidSeed = 0
const nextUid = () => ++uidSeed

const styleOptions = getContentStyleOptions()
const langOptions = getLangOptions()

const currentPage = ref<RulePageRecord>()
const versionTree = ref<RulePageVersionTree[]>([])
const contentCache = ref(new Map<string, RulePageContentRecord>())
const currentContent = ref<RulePageContentRecord>()
const versionGraphRef = ref<InstanceType<typeof VersionGraph>>()
const activeLang = ref(DEFAULT_LANG)
const loading = ref(false)
const saving = ref(false)
const setUsedLoading = ref(false)
const publishLoading = ref(false)
const createFromVersionModalRef =
  ref<InstanceType<typeof CreateFromVersionModal>>()
const createVersionModalRef = ref<InstanceType<typeof CreateVersionModal>>()
const deleteVersionModalRef = ref<InstanceType<typeof DeleteVersionModal>>()
const translateModalRef = ref<InstanceType<typeof TranslateContentModal>>()
const isEditMode = ref(false)
const chapters = ref<EditorChapter[]>([])
const contentTitle = ref('')
const richContent = ref('')
const images = ref<RuleImageItem[]>([])
const contentViewKey = ref(0)

const isRichText = computed(
  () => currentPage.value?.pageType === RulePageTypeEnum.RICH_TEXT
)

const isImage = computed(
  () => currentPage.value?.pageType === RulePageTypeEnum.IMAGE
)

const drawerTitle = computed(() =>
  currentPage.value
    ? t('lowcodeRulePage.contentPanel.title', {
        name: currentPage.value.pageName
      })
    : t('lowcodeRulePage.buttons.viewContent')
)

// 当前语言下的版本树（历史版本面板的数据源）
const activeLangVersions = computed<RulePageContentTreeNode[]>(
  () =>
    versionTree.value.find(item => item.lang === activeLang.value)?.tree ?? []
)

/** 比较大整型 id（长度优先，避免 Number 精度丢失） */
const compareIdDesc = (a: string, b: string) => {
  if (a.length !== b.length) {
    return b.length - a.length
  }
  return b.localeCompare(a)
}

const flattenTreeNodes = (
  roots: RulePageContentTreeNode[]
): RulePageContentTreeNode[] => {
  const result: RulePageContentTreeNode[] = []

  const visit = (node: RulePageContentTreeNode) => {
    result.push(node)

    for (const child of node.children ?? []) {
      visit(child)
    }
  }

  for (const root of roots) {
    visit(root)
  }

  return result
}

const getLangTreeNodes = (lang: string) =>
  flattenTreeNodes(
    versionTree.value.find(item => item.lang === lang)?.tree ?? []
  )

/** 某语言下当前生效版本 */
const getUsedContentNode = (lang: string) =>
  getLangTreeNodes(lang).find(item => Number(item.isUsed) === IsUsedEnum.YES)

/** 某语言下最新一条版本（id 最大） */
const getLatestContentNode = (lang: string) => {
  const matched = getLangTreeNodes(lang)

  if (!matched.length) {
    return undefined
  }

  return [...matched].sort((a, b) => compareIdDesc(a.id, b.id))[0]
}

/** 默认展示：优先当前生效版本，否则取最新版本 */
const resolveDefaultContentNode = (lang: string) =>
  getUsedContentNode(lang) ?? getLatestContentNode(lang)

const canSetAsCurrentVersion = computed(() => {
  if (!currentContent.value) {
    return false
  }

  return (
    currentContent.value.isPublished === IsPublishedEnum.PUBLISHED &&
    Number(currentContent.value.isUsed) !== IsUsedEnum.YES
  )
})

const isDraftContent = computed(
  () => currentContent.value?.isPublished === IsPublishedEnum.DRAFT
)

const isPublishedReadOnlyView = computed(
  () => currentContent.value?.isPublished === IsPublishedEnum.PUBLISHED
)

const canEditContent = computed(
  () => !currentContent.value || isDraftContent.value
)

const canDeleteVersion = computed(() => {
  if (!currentContent.value || isEditMode.value) {
    return false
  }

  return Number(currentContent.value.isUsed) !== IsUsedEnum.YES
})

const showContentActions = computed(
  () =>
    canSetAsCurrentVersion.value ||
    canDeleteVersion.value ||
    (isDraftContent.value && !isEditMode.value) ||
    (currentContent.value && !isEditMode.value) ||
    (isEditMode.value && canEditContent.value)
)

const showNoVersionEmpty = computed(
  () => !loading.value && !currentContent.value
)

const showContentRootHeader = computed(() => {
  if (isRichText.value || showNoVersionEmpty.value) {
    return false
  }

  if (isImage.value) {
    return (
      isEditMode.value ||
      contentTitle.value.trim().length > 0 ||
      images.value.length > 0
    )
  }

  return (
    isEditMode.value ||
    contentTitle.value.trim().length > 0 ||
    chapters.value.length > 0
  )
})

const versionMetaText = computed(() => {
  const content = currentContent.value

  if (!content || isEditMode.value) {
    return ''
  }

  const parts: string[] = []

  if (content.createdBy) {
    parts.push(
      t('lowcodeRulePage.contentPanel.versionCreator', {
        creator: content.createdBy
      })
    )
  }

  if (content.createdAt) {
    parts.push(
      t('lowcodeRulePage.contentPanel.versionCreatedAt', {
        time: dayjs(content.createdAt).format('YYYY-MM-DD HH:mm:ss')
      })
    )
  }

  return parts.join(' · ')
})

// 后端 style 为对象（结构不限），前端用其中的 name 标识预设样式
const styleNameOf = (style: unknown): string => {
  if (style && typeof style === 'object' && !Array.isArray(style)) {
    const name = (style as Record<string, unknown>).name

    if (typeof name === 'string') {
      return name
    }
  }
  return DEFAULT_STYLE
}

const styleObjectOf = (name: string): RuleContentStyle => ({ name })

// 表格行数据兼容：优先取 rows 字段，否则从 value 反序列化
const parseTableRows = (para: any): TableCell[][] => {
  if (Array.isArray(para?.rows)) {
    return normalizeTableRows(para.rows)
  }

  if (typeof para?.value === 'string' && para.value) {
    try {
      return normalizeTableRows(JSON.parse(para.value))
    } catch {
      return []
    }
  }

  return []
}

// 将后端的 content 字符串反序列化为编辑器模型
const parseContent = (raw?: string) => {
  chapters.value = []
  contentTitle.value = ''
  richContent.value = ''
  images.value = []

  if (!raw) {
    return
  }

  if (isRichText.value) {
    richContent.value = raw
    return
  }

  if (isImage.value) {
    const parsed = parseRuleImageContentObject(raw)

    contentTitle.value = parsed.title ?? ''
    images.value = parsed.images
    return
  }

  try {
    const data = JSON.parse(raw)

    contentTitle.value = typeof data?.title === 'string' ? data.title : ''
    const list = Array.isArray(data?.chapters) ? data.chapters : []

    chapters.value = list.map((chapter: any) => ({
      uid: nextUid(),
      title: chapter?.title ?? '',
      style: styleNameOf(chapter?.style),
      sections: Array.isArray(chapter?.sections)
        ? chapter.sections.map((section: any) => ({
            uid: nextUid(),
            title: section?.title ?? '',
            style: styleNameOf(section?.style),
            paras: Array.isArray(section?.paras)
              ? section.paras.map((para: any) => {
                  const isTable = para?.type === 'table'

                  return {
                    uid: nextUid(),
                    type: isTable ? 'table' : 'text',
                    value: isTable ? '' : (para?.value ?? ''),
                    rows: isTable ? parseTableRows(para) : [],
                    style: styleNameOf(para?.style)
                  }
                })
              : []
          }))
        : []
    }))
  } catch {
    chapters.value = []
    contentTitle.value = ''
  }
}

// 将编辑器模型序列化为后端 content 字符串（章 → 节 → 段落）
const serializeContent = () => {
  if (isRichText.value) {
    return richContent.value
  }

  if (isImage.value) {
    return serializeRuleImageContent(images.value, contentTitle.value)
  }

  return JSON.stringify({
    style: {},
    title: contentTitle.value,
    chapters: chapters.value.map(chapter => ({
      title: chapter.title,
      style: styleObjectOf(chapter.style),
      sections: chapter.sections.map(section => ({
        title: section.title,
        style: styleObjectOf(section.style),
        paras: section.paras.map(para => {
          const serializedRows = serializeTableRows(para.rows)

          return para.type === 'table'
            ? {
                type: 'table',
                style: styleObjectOf(para.style),
                // 后端要求 value 为非空字符串，表格数据序列化进 value
                value: JSON.stringify(serializedRows),
                rows: serializedRows
              }
            : {
                style: styleObjectOf(para.style),
                value: para.value
              }
        })
      }))
    }))
  })
}

// 高亮历史版本面板中当前选中的版本（需等树渲染完成）
const syncCurrentVersionNode = () => {
  versionGraphRef.value?.scrollToSelected()
}

const loadContentDetail = async (id: string) => {
  const cached = contentCache.value.get(id)

  if (cached) {
    return cached
  }

  const res = await getRulePageContentDetail(id)

  if (res.code === 0 && res.data) {
    contentCache.value.set(id, res.data)
    return res.data
  }

  message(res.message || t('operation.failed'), { type: 'error' })
  return undefined
}

// 切换当前版本并刷新右侧内容区
const applyContentRecord = (record?: RulePageContentRecord) => {
  currentContent.value = record
  parseContent(record?.content)
  contentViewKey.value += 1
  syncCurrentVersionNode()
}

// 根据语言取默认版本并懒加载正文
const applyLang = async (lang: string, options?: { showLoading?: boolean }) => {
  closeCellMenu()
  isEditMode.value = false

  const node = resolveDefaultContentNode(lang)

  if (!node) {
    applyContentRecord(undefined)
    return
  }

  const showLoading = options?.showLoading ?? true

  if (showLoading) {
    loading.value = true
  }

  try {
    const record = await loadContentDetail(node.id)

    applyContentRecord(record)
  } catch (error) {
    console.error(error)
    applyContentRecord(undefined)
  } finally {
    if (showLoading) {
      loading.value = false
    }
  }
}

const loadContent = async (selectContentId?: string) => {
  if (!currentPage.value) {
    return
  }

  loading.value = true

  try {
    contentCache.value.clear()
    const treeRes = await getRulePageContentTree(currentPage.value.id)

    versionTree.value = treeRes.code === 0 ? (treeRes.data ?? []) : []

    if (selectContentId) {
      const record = await loadContentDetail(selectContentId)

      applyContentRecord(record)
    } else {
      await applyLang(activeLang.value, { showLoading: false })
    }
  } catch (error) {
    console.error(error)
    versionTree.value = []
    applyContentRecord(undefined)
  } finally {
    loading.value = false
  }
}

const onLangChange = async (name: string | number) => {
  if (isEditMode.value) {
    return
  }

  activeLang.value = String(name)
  await applyLang(activeLang.value)
}

// 点击历史版本节点：按需加载正文后预览
const handleSelectVersion = async (node: RulePageContentTreeNode) => {
  if (isEditMode.value) {
    return
  }

  isEditMode.value = false
  closeCellMenu()
  loading.value = true

  try {
    const record = await loadContentDetail(node.id)

    applyContentRecord(record)
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const resetDrawer = () => {
  currentPage.value = undefined
  versionTree.value = []
  contentCache.value.clear()
  currentContent.value = undefined
  chapters.value = []
  contentTitle.value = ''
  richContent.value = ''
  images.value = []
  activeLang.value = DEFAULT_LANG
  isEditMode.value = false
  loading.value = false
  saving.value = false
  setUsedLoading.value = false
  publishLoading.value = false
  contentViewKey.value = 0
  closeCellMenu()
}

watch(visible, value => {
  if (!value) {
    resetDrawer()
  }
})

const open = (page: RulePageRecord) => {
  currentPage.value = page
  activeLang.value = DEFAULT_LANG
  isEditMode.value = false
  visible.value = true
  loadContent()
}

const addChapter = () => {
  chapters.value.push({
    uid: nextUid(),
    title: '',
    style: DEFAULT_STYLE,
    sections: []
  })
}

const addSection = (chapter: EditorChapter) => {
  chapter.sections.push({
    uid: nextUid(),
    title: '',
    style: DEFAULT_STYLE,
    paras: []
  })
}

const addTextParagraph = (section: EditorSection) => {
  section.paras.push({
    uid: nextUid(),
    type: 'text',
    value: '',
    rows: [],
    style: DEFAULT_STYLE
  })
}

const addTableParagraph = (section: EditorSection) => {
  section.paras.push({
    uid: nextUid(),
    type: 'table',
    value: '',
    rows: [
      [createTableCell(''), createTableCell('')],
      [createTableCell(''), createTableCell('')]
    ],
    style: DEFAULT_STYLE
  })
}

// 表格行/列控制条：记录当前选中的段落、类型(行/列)、序号及菜单浮层位置
interface ActiveControl {
  paraUid: number
  type: 'row' | 'col'
  index: number
}

const activeControl = ref<ActiveControl | null>(null)
const menuPos = ref({ top: 0, left: 0 })

const isActiveTable = (para: EditorParagraph) =>
  activeControl.value?.paraUid === para.uid

const isActiveControl = (
  para: EditorParagraph,
  type: 'row' | 'col',
  index: number
) =>
  activeControl.value?.paraUid === para.uid &&
  activeControl.value?.type === type &&
  activeControl.value?.index === index

const closeCellMenu = () => {
  activeControl.value = null
}

const onControlClick = (
  para: EditorParagraph,
  type: 'row' | 'col',
  index: number,
  event: MouseEvent
) => {
  activeControl.value = { paraUid: para.uid, type, index }

  const el = event.currentTarget as HTMLElement | null
  const wrapper = el?.closest('.para-table-wrapper')

  if (!el || !wrapper) {
    return
  }

  const elRect = el.getBoundingClientRect()
  const wrapRect = wrapper.getBoundingClientRect()

  menuPos.value = {
    top: elRect.top - wrapRect.top,
    left: elRect.left - wrapRect.left + elRect.width / 2
  }
}

const insertTableRow = (para: EditorParagraph, index: number) => {
  const colCount = para.rows[0]?.length || 1

  para.rows.splice(
    index,
    0,
    Array.from({ length: colCount }, () => createTableCell(''))
  )
  closeCellMenu()
}

const insertTableColumn = (para: EditorParagraph, index: number) => {
  if (!para.rows.length) {
    para.rows.push([createTableCell('')])
  } else {
    para.rows.forEach(row => row.splice(index, 0, createTableCell('')))
  }
  closeCellMenu()
}

const removeTableRow = (para: EditorParagraph, rowIndex: number) => {
  if (para.rows.length <= 1) {
    return
  }

  para.rows.splice(rowIndex, 1)
  closeCellMenu()
}

const removeTableColumn = (para: EditorParagraph, colIndex: number) => {
  if ((para.rows[0]?.length || 0) <= 1) {
    return
  }

  para.rows.forEach(row => row.splice(colIndex, 1))
  closeCellMenu()
}

const tableCellInputClass = (cell: TableCell) => ({
  'is-bold': Boolean(cell.bold),
  'is-align-left': getTableCellAlign(cell) === 'left',
  'is-align-center': getTableCellAlign(cell) === 'center'
})

const tableCellTextClass = (cell: TableCell) => ({
  'is-bold': Boolean(cell.bold),
  'is-align-left': getTableCellAlign(cell) === 'left',
  'is-align-center': getTableCellAlign(cell) === 'center'
})

const onTableCellKeydown = (event: Event, cell: TableCell) => {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  if (!event.ctrlKey && !event.metaKey) {
    return
  }

  const key = event.key.toLowerCase()

  if (key === 'b') {
    event.preventDefault()
    cell.bold = !cell.bold
    return
  }

  if (key === 'e') {
    event.preventDefault()
    cell.align = getTableCellAlign(cell) === 'center' ? 'left' : 'center'
  }
}

// 点击表格/菜单以外的区域时收起悬浮菜单
const handleDocMousedown = (event: MouseEvent) => {
  const target = event.target as HTMLElement | null

  if (
    target?.closest('.para-table-wrapper.is-active') ||
    target?.closest('.cell-menu')
  ) {
    return
  }

  closeCellMenu()
}

watch(activeControl, value => {
  if (value) {
    document.addEventListener('mousedown', handleDocMousedown)
  } else {
    document.removeEventListener('mousedown', handleDocMousedown)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleDocMousedown)
})

const confirmDelete = (messageKey: string) =>
  ElMessageBox.confirm(t(messageKey), t('common.warning'), {
    confirmButtonText: t('common.confirm'),
    cancelButtonText: t('common.cancel'),
    type: 'warning'
  })

const removeChapter = async (index: number) => {
  try {
    await confirmDelete('lowcodeRulePage.messages.deleteChapterConfirm')
    chapters.value.splice(index, 1)
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const removeSection = async (chapter: EditorChapter, index: number) => {
  try {
    await confirmDelete('lowcodeRulePage.messages.deleteSectionConfirm')
    chapter.sections.splice(index, 1)
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const removeParagraph = async (section: EditorSection, index: number) => {
  try {
    await confirmDelete('lowcodeRulePage.messages.deleteParagraphConfirm')
    section.paras.splice(index, 1)
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const enterEdit = async () => {
  if (isPublishedReadOnlyView.value || !currentContent.value) {
    return
  }

  if (currentContent.value.isPublished === IsPublishedEnum.DRAFT) {
    isEditMode.value = true
  }
}

const handleOpenCreateVersion = () => {
  if (!currentPage.value) {
    return
  }

  createVersionModalRef.value?.open({
    pageId: currentPage.value.id,
    lang: activeLang.value,
    pageType: currentPage.value.pageType
  })
}

const handleVersionCreated = async (contentId: string) => {
  await loadContent(contentId)
  emit('changed')
}

const handleCreateFromVersion = () => {
  if (!currentContent.value) {
    return
  }

  createFromVersionModalRef.value?.open(currentContent.value)
}

const handleCreatedFromVersion = async (contentId: string) => {
  await loadContent(contentId)
  emit('changed')
}

watch(isPublishedReadOnlyView, value => {
  if (value) {
    isEditMode.value = false
    closeCellMenu()
  }
})

// 模板类型：段落 value 必填非空（与后端校验保持一致）
const validateContent = () => {
  if (isRichText.value || isImage.value) {
    return true
  }

  const hasEmptyParagraph = chapters.value.some(chapter =>
    chapter.sections.some(section =>
      section.paras.some(para => para.type !== 'table' && !para.value.trim())
    )
  )

  if (hasEmptyParagraph) {
    message(t('lowcodeRulePage.messages.paragraphValueRequired'), {
      type: 'error'
    })
    return false
  }

  return true
}

const handleSave = async () => {
  if (!currentPage.value || !canEditContent.value) {
    return
  }

  if (!validateContent()) {
    return
  }

  saving.value = true

  try {
    const content = serializeContent()

    const res = currentContent.value
      ? await updateRulePageContent(currentContent.value.id, {
          version: currentContent.value.version,
          content
        })
      : await createRulePageContent(currentPage.value.id, {
          lang: activeLang.value,
          contentName: currentPage.value.pageName,
          content
        })

    if (res.code === 0) {
      message(t('operation.success'), { type: 'success' })
      isEditMode.value = false
      await loadContent()
      emit('changed')
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
  } finally {
    saving.value = false
  }
}

const handlePublish = async () => {
  if (!currentContent.value || !isDraftContent.value) {
    message(t('lowcodeRulePage.messages.noContentToPublish'), {
      type: 'warning'
    })
    return
  }

  try {
    await ElMessageBox.confirm(
      t('lowcodeRulePage.messages.publishConfirm'),
      t('common.warning'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )

    publishLoading.value = true

    const publishedContentId = currentContent.value.id

    const res = await publishRulePageContent(publishedContentId, {
      contentName: currentContent.value.contentName
    })

    if (res.code === 0) {
      message(t('operation.success'), { type: 'success' })
      await loadContent(publishedContentId)
      emit('changed')
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  } finally {
    publishLoading.value = false
  }
}

const handleCloneClick = () => {
  if (!currentContent.value) {
    return
  }

  translateModalRef.value?.open(
    activeLang.value,
    currentContent.value.contentName
  )
}

const handleOpenDeleteVersion = () => {
  if (!currentContent.value || !canDeleteVersion.value) {
    return
  }

  deleteVersionModalRef.value?.open({
    contentId: currentContent.value.id,
    contentName: currentContent.value.contentName
  })
}

const handleVersionDeleted = async () => {
  await loadContent()
  emit('changed')
}

const handleClone = async (
  payload: {
    targetLangs: string[]
    versionName: string
  },
  done: () => void
) => {
  if (!currentPage.value || !currentContent.value) {
    done()
    return
  }

  const content = currentContent.value.content

  if (!content) {
    message(t('lowcodeRulePage.messages.noContentToPublish'), {
      type: 'warning'
    })
    done()
    return
  }

  try {
    const results = await Promise.all(
      payload.targetLangs.map(lang =>
        createRulePageContent(currentPage.value!.id, {
          lang,
          contentName: payload.versionName,
          content
        })
      )
    )

    const failed = results.find(res => res.code !== 0)

    if (failed) {
      message(failed.message || t('operation.failed'), { type: 'error' })
      return
    }

    message(t('operation.success'), { type: 'success' })
    await loadContent(currentContent.value.id)
    emit('changed')
  } catch (error) {
    console.error(error)
    message(t('operation.failed'), { type: 'error' })
  } finally {
    done()
  }
}

const handleSetAsCurrentVersion = async () => {
  if (!currentContent.value || !canSetAsCurrentVersion.value) {
    return
  }

  try {
    await ElMessageBox.confirm(
      t('lowcodeRulePage.messages.setUsedConfirm'),
      t('common.warning'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )

    setUsedLoading.value = true

    const res = await useRulePageContent(currentContent.value.id)

    if (res.code === 0) {
      message(t('operation.success'), { type: 'success' })
      await loadContent()
      emit('changed')
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  } finally {
    setUsedLoading.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <el-drawer
    v-model="visible"
    size="100%"
    direction="btt"
  >
    <template #header>
      <span class="content-drawer-title">{{ drawerTitle }}</span>
    </template>

    <el-tabs
      v-model="activeLang"
      class="lang-tabs"
      :class="{ 'is-disabled': isEditMode }"
      @tab-change="onLangChange"
    >
      <el-tab-pane
        v-for="lang in langOptions"
        :key="lang.value"
        :disabled="isEditMode"
        :label="lang.label"
        :name="lang.value"
      />
    </el-tabs>

    <div class="content-layout">
      <div
        class="history-panel"
        :class="{ 'is-disabled': isEditMode }"
      >
        <div class="history-title">
          {{ t('lowcodeRulePage.history.title') }}
        </div>

        <VersionGraph
          ref="versionGraphRef"
          :disabled="isEditMode"
          :roots="activeLangVersions"
          :selected-id="currentContent?.id"
          @select="handleSelectVersion"
        />
      </div>

      <div class="content-main">
        <div class="flex justify-between items-center gap-10">
          <el-alert
            v-if="isPublishedReadOnlyView"
            class="history-readonly-tip"
            type="info"
            :closable="false"
          >
            <span> {{ t('lowcodeRulePage.history.readOnlyTip') }}</span>

            <CustomButton
              link
              type="primary"
              class="history-readonly-tip-btn"
              @click="handleCreateFromVersion"
            >
              「{{ t('lowcodeRulePage.buttons.createFromVersion') }}」
            </CustomButton>
          </el-alert>

          <div v-else />

          <div
            v-if="showContentActions"
            class="content-actions"
          >
            <CustomButton
              v-if="canSetAsCurrentVersion"
              type="success"
              :loading="setUsedLoading"
              @click="handleSetAsCurrentVersion"
            >
              {{ t('lowcodeRulePage.buttons.setUsed') }}
            </CustomButton>

            <CustomButton
              v-if="isDraftContent && !isEditMode"
              type="success"
              :loading="publishLoading"
              @click="handlePublish"
            >
              {{ t('lowcodeRulePage.buttons.publish') }}
            </CustomButton>

            <CustomButton
              v-if="currentContent && !isEditMode"
              @click="handleCloneClick"
            >
              {{ t('lowcodeRulePage.buttons.translate') }}
            </CustomButton>

            <CustomButton
              v-if="canDeleteVersion"
              type="danger"
              @click="handleOpenDeleteVersion"
            >
              {{ t('lowcodeRulePage.buttons.deleteVersion') }}
            </CustomButton>

            <template v-if="canEditContent">
              <CustomButton
                v-if="isDraftContent && !isEditMode"
                type="primary"
                @click="enterEdit"
              >
                {{ t('lowcodeRulePage.buttons.editContent') }}
              </CustomButton>

              <CustomButton
                v-else-if="isEditMode"
                type="primary"
                :loading="saving"
                @click="handleSave"
              >
                {{ t('lowcodeRulePage.buttons.saveContent') }}
              </CustomButton>

              <CustomButton
                v-if="isEditMode && !isRichText && !isImage"
                type="primary"
                plain
                @click="addChapter"
              >
                {{ t('lowcodeRulePage.buttons.addChapter') }}
              </CustomButton>
            </template>
          </div>
        </div>

        <div
          :key="contentViewKey"
          v-loading="loading"
          class="content-panel"
        >
          <div
            v-if="showContentRootHeader"
            class="content-root-header"
            :class="{ 'is-readonly': !isEditMode }"
          >
            <el-input
              v-if="isEditMode"
              v-model="contentTitle"
              class="content-root-input"
              :placeholder="t('lowcodeRulePage.placeholders.contentTitle')"
            />

            <span
              v-else
              class="content-root-title"
              :class="{ 'is-placeholder': !contentTitle.trim() }"
            >
              {{
                contentTitle ||
                t('lowcodeRulePage.contentPanel.contentTitleFallback')
              }}
            </span>

            <div
              v-if="versionMetaText"
              class="content-root-meta"
            >
              {{ versionMetaText }}
            </div>
          </div>

          <template v-if="isRichText">
            <div
              v-if="showNoVersionEmpty"
              class="content-empty"
            >
              <el-empty :image-size="80">
                <template #description>
                  <span>{{
                    t('lowcodeRulePage.contentPanel.emptyNoVersionPrefix')
                  }}</span>

                  <CustomButton
                    scene="operation"
                    type="primary"
                    class="content-empty-create-btn"
                    @click="handleOpenCreateVersion"
                  >
                    「{{ t('lowcodeRulePage.contentPanel.emptyCreate') }}」
                  </CustomButton>

                  <span>{{
                    t('lowcodeRulePage.contentPanel.emptyNoVersionSuffix')
                  }}</span>
                </template>
              </el-empty>
            </div>

            <div
              v-else-if="!isEditMode"
              class="rich-preview"
              v-html="richContent"
            />

            <RichTextEditor
              v-else
              v-model="richContent"
            />
          </template>

          <template v-else-if="isImage">
            <div
              v-if="showNoVersionEmpty"
              class="content-empty"
            >
              <el-empty :image-size="80">
                <template #description>
                  <span>{{
                    t('lowcodeRulePage.contentPanel.emptyNoVersionPrefix')
                  }}</span>

                  <CustomButton
                    link
                    type="primary"
                    class="content-empty-create-btn"
                    @click="handleOpenCreateVersion"
                  >
                    「{{ t('lowcodeRulePage.contentPanel.emptyCreate') }}」
                  </CustomButton>

                  <span>{{
                    t('lowcodeRulePage.contentPanel.emptyNoVersionSuffix')
                  }}</span>
                </template>
              </el-empty>
            </div>

            <el-empty
              v-else-if="!isEditMode && !contentTitle.trim() && !images.length"
              :description="t('lowcodeRulePage.contentPanel.empty')"
            />

            <ImageContentEditor
              v-if="isEditMode || images.length"
              v-model="images"
              :editable="isEditMode"
            />
          </template>

          <template v-else>
            <div
              v-if="showNoVersionEmpty"
              class="content-empty"
            >
              <el-empty :image-size="80">
                <template #description>
                  <span>{{
                    t('lowcodeRulePage.contentPanel.emptyNoVersionPrefix')
                  }}</span>

                  <CustomButton
                    link
                    type="primary"
                    class="content-empty-create-btn"
                    @click="handleOpenCreateVersion"
                  >
                    「{{ t('lowcodeRulePage.contentPanel.emptyCreate') }}」
                  </CustomButton>

                  <span>{{
                    t('lowcodeRulePage.contentPanel.emptyNoVersionSuffix')
                  }}</span>
                </template>
              </el-empty>
            </div>

            <el-empty
              v-else-if="
                !isEditMode && !contentTitle.trim() && !chapters.length
              "
              :description="t('lowcodeRulePage.contentPanel.empty')"
            />

            <div
              v-for="(chapter, chapterIndex) in chapters"
              :key="chapter.uid"
              class="content-chapter"
            >
              <div class="chapter-toolbar">
                <div class="chapter-toolbar-left">
                  <el-input
                    v-if="isEditMode"
                    v-model="chapter.title"
                    class="title-input"
                    :placeholder="
                      t('lowcodeRulePage.placeholders.chapterTitle')
                    "
                  />

                  <span
                    v-else
                    class="chapter-title-text"
                    :class="{ 'is-placeholder': !chapter.title }"
                  >
                    {{
                      chapter.title ||
                      t('lowcodeRulePage.contentPanel.chapterFallback', {
                        index: chapterIndex + 1
                      })
                    }}
                  </span>

                  <el-select
                    v-model="chapter.style"
                    class="style-select"
                    :disabled="!isEditMode"
                    :placeholder="t('lowcodeRulePage.contentPanel.style')"
                  >
                    <el-option
                      v-for="option in styleOptions"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </div>

                <div
                  v-if="isEditMode"
                  class="chapter-toolbar-actions"
                >
                  <CustomButton
                    type="primary"
                    link
                    @click="() => addSection(chapter)"
                  >
                    {{ t('lowcodeRulePage.buttons.addSection') }}
                  </CustomButton>

                  <CustomButton
                    type="danger"
                    link
                    @click="() => removeChapter(chapterIndex)"
                  >
                    {{ t('buttons.delete') }}
                  </CustomButton>
                </div>
              </div>

              <div class="chapter-body">
                <div
                  v-for="(section, sectionIndex) in chapter.sections"
                  :key="section.uid"
                  class="section-item"
                >
                  <div class="section-toolbar">
                    <el-input
                      v-if="isEditMode"
                      v-model="section.title"
                      class="title-input"
                      :placeholder="
                        t('lowcodeRulePage.placeholders.sectionTitle')
                      "
                    />

                    <span
                      v-else-if="section.title"
                      class="section-title-text"
                    >
                      {{ section.title }}
                    </span>

                    <el-select
                      v-if="isEditMode"
                      v-model="section.style"
                      class="style-select"
                      :placeholder="t('lowcodeRulePage.contentPanel.style')"
                    >
                      <el-option
                        v-for="option in styleOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                      />
                    </el-select>

                    <template v-if="isEditMode">
                      <CustomButton
                        type="primary"
                        link
                        @click="() => addTextParagraph(section)"
                      >
                        {{ t('lowcodeRulePage.buttons.addText') }}
                      </CustomButton>

                      <CustomButton
                        type="primary"
                        link
                        @click="() => addTableParagraph(section)"
                      >
                        {{ t('lowcodeRulePage.buttons.addTable') }}
                      </CustomButton>

                      <CustomButton
                        type="danger"
                        link
                        @click="() => removeSection(chapter, sectionIndex)"
                      >
                        {{ t('buttons.delete') }}
                      </CustomButton>
                    </template>
                  </div>

                  <div
                    v-for="(para, paraIndex) in section.paras"
                    :key="para.uid"
                    class="para-row"
                  >
                    <div class="para-content">
                      <template v-if="para.type === 'table'">
                        <div
                          class="para-table-wrapper"
                          :class="{
                            'is-active': isEditMode && isActiveTable(para)
                          }"
                        >
                          <table
                            class="para-table"
                            :class="{ 'is-edit': isEditMode }"
                          >
                            <tbody>
                              <tr
                                v-if="isEditMode"
                                class="handle-row"
                              >
                                <td class="handle-corner" />

                                <td
                                  v-for="(_, colIndex) in para.rows[0] || []"
                                  :key="colIndex"
                                  class="col-handle"
                                  :class="{
                                    'is-active': isActiveControl(
                                      para,
                                      'col',
                                      colIndex
                                    )
                                  }"
                                  @click="
                                    onControlClick(
                                      para,
                                      'col',
                                      colIndex,
                                      $event
                                    )
                                  "
                                />
                              </tr>

                              <tr
                                v-for="(row, rowIndex) in para.rows"
                                :key="rowIndex"
                              >
                                <td
                                  v-if="isEditMode"
                                  class="row-handle"
                                  :class="{
                                    'is-active': isActiveControl(
                                      para,
                                      'row',
                                      rowIndex
                                    )
                                  }"
                                  @click="
                                    onControlClick(
                                      para,
                                      'row',
                                      rowIndex,
                                      $event
                                    )
                                  "
                                />

                                <td
                                  v-for="(cell, colIndex) in row"
                                  :key="colIndex"
                                  class="para-table-cell"
                                  :class="{
                                    'is-active':
                                      isActiveControl(para, 'col', colIndex) ||
                                      isActiveControl(para, 'row', rowIndex)
                                  }"
                                >
                                  <div
                                    v-if="isEditMode"
                                    class="para-table-cell-input"
                                    :class="tableCellInputClass(cell)"
                                  >
                                    <el-input
                                      v-model="
                                        para.rows[rowIndex][colIndex].value
                                      "
                                      :placeholder="
                                        t(
                                          'lowcodeRulePage.placeholders.tableCell'
                                        )
                                      "
                                      @keydown="
                                        onTableCellKeydown(
                                          $event,
                                          para.rows[rowIndex][colIndex]
                                        )
                                      "
                                    />
                                  </div>

                                  <span
                                    v-else
                                    class="para-table-text"
                                    :class="tableCellTextClass(cell)"
                                    >{{ cell.value }}</span
                                  >
                                </td>
                              </tr>
                            </tbody>
                          </table>

                          <div
                            v-if="
                              isEditMode && isActiveTable(para) && activeControl
                            "
                            class="cell-menu"
                            :style="{
                              top: `${menuPos.top}px`,
                              left: `${menuPos.left}px`
                            }"
                            @mousedown.prevent
                          >
                            <template v-if="activeControl.type === 'col'">
                              <CustomButton
                                type="primary"
                                link
                                @click="
                                  () =>
                                    insertTableColumn(
                                      para,
                                      activeControl!.index
                                    )
                                "
                              >
                                {{
                                  t('lowcodeRulePage.tableMenu.insertColLeft')
                                }}
                              </CustomButton>

                              <CustomButton
                                type="primary"
                                link
                                @click="
                                  () =>
                                    insertTableColumn(
                                      para,
                                      activeControl!.index + 1
                                    )
                                "
                              >
                                {{
                                  t('lowcodeRulePage.tableMenu.insertColRight')
                                }}
                              </CustomButton>

                              <div class="cell-menu-divider" />

                              <CustomButton
                                type="danger"
                                link
                                :disabled="(para.rows[0]?.length || 0) <= 1"
                                @click="
                                  () =>
                                    removeTableColumn(
                                      para,
                                      activeControl!.index
                                    )
                                "
                              >
                                {{ t('lowcodeRulePage.tableMenu.deleteCol') }}
                              </CustomButton>
                            </template>

                            <template v-else>
                              <CustomButton
                                type="primary"
                                link
                                @click="
                                  () =>
                                    insertTableRow(para, activeControl!.index)
                                "
                              >
                                {{
                                  t('lowcodeRulePage.tableMenu.insertRowAbove')
                                }}
                              </CustomButton>

                              <CustomButton
                                type="primary"
                                link
                                @click="
                                  () =>
                                    insertTableRow(
                                      para,
                                      activeControl!.index + 1
                                    )
                                "
                              >
                                {{
                                  t('lowcodeRulePage.tableMenu.insertRowBelow')
                                }}
                              </CustomButton>

                              <div class="cell-menu-divider" />

                              <CustomButton
                                type="danger"
                                link
                                :disabled="para.rows.length <= 1"
                                @click="
                                  () =>
                                    removeTableRow(para, activeControl!.index)
                                "
                              >
                                {{ t('lowcodeRulePage.tableMenu.deleteRow') }}
                              </CustomButton>
                            </template>
                          </div>
                        </div>
                      </template>

                      <template v-else>
                        <el-input
                          v-if="isEditMode"
                          v-model="para.value"
                          class="content-input"
                          type="textarea"
                          :autosize="{ minRows: 2 }"
                          :placeholder="
                            t('lowcodeRulePage.placeholders.paragraphContent')
                          "
                        />

                        <span
                          v-else
                          class="para-text"
                          >{{ para.value }}</span
                        >
                      </template>
                    </div>

                    <el-select
                      v-if="isEditMode"
                      v-model="para.style"
                      class="style-select"
                      :placeholder="t('lowcodeRulePage.contentPanel.style')"
                    >
                      <el-option
                        v-for="option in styleOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                      />
                    </el-select>

                    <CustomButton
                      v-if="isEditMode"
                      type="danger"
                      link
                      @click="() => removeParagraph(section, paraIndex)"
                    >
                      {{ t('buttons.delete') }}
                    </CustomButton>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <CreateFromVersionModal
      ref="createFromVersionModalRef"
      @ok="handleCreatedFromVersion"
    />

    <CreateVersionModal
      ref="createVersionModalRef"
      @ok="handleVersionCreated"
    />

    <DeleteVersionModal
      ref="deleteVersionModalRef"
      @ok="handleVersionDeleted"
    />

    <TranslateContentModal
      ref="translateModalRef"
      @ok="handleClone"
    />
  </el-drawer>
</template>

<style scoped lang="scss">
:deep(.el-drawer__body) {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.content-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.content-drawer-title {
  font-size: 16px;
  font-weight: 500;
}

.lang-tabs {
  margin-top: -12px;

  &.is-disabled {
    :deep(.el-tabs__item) {
      cursor: not-allowed;
    }
  }
}

.content-layout {
  display: flex;
  flex: 1;
  gap: 16px;
  height: calc(100% - 44px);
  min-height: 0;
}

.history-panel {
  display: flex;
  flex: none;
  flex-direction: column;
  order: 1;
  width: 340px;
  min-height: 0;
  padding-left: 16px;
  border-left: 1px solid var(--el-border-color);

  &.is-disabled {
    opacity: 0.6;
  }
}

.history-title {
  flex: none;
  padding-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.content-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.history-readonly-tip {
  position: relative;
  top: -2px;
  flex: 1;
  height: 33px;
  margin-bottom: 12px;

  :deep(.el-alert__content) {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
    line-height: 1.5;
  }
}

.history-readonly-tip-btn {
  position: relative;
  top: -1px;
  padding: 0;
  font-weight: 600;
}

.content-actions {
  display: flex;
  flex: none;
  gap: 8px;
  align-items: center;
  justify-content: flex-end;
  padding-bottom: 16px;
}

.content-panel {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.content-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 240px;
}

.content-empty-create-btn {
  padding: 0 2px;
  font-weight: 600;
  vertical-align: baseline;
}

.content-root-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  margin-bottom: 16px;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color);
  border-radius: 8px;

  &.is-readonly {
    background: #fff;
  }
}

.content-root-input {
  width: 100%;
}

.content-root-title {
  display: block;
  width: 100%;
  min-height: 32px;
  padding: 5px 11px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--el-text-color-primary);
  word-break: break-word;
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-base);

  &.is-placeholder {
    font-weight: 400;
    color: var(--el-text-color-placeholder);
  }
}

.content-root-header.is-readonly .content-root-title {
  padding-right: 0;
  padding-left: 0;
  border-color: transparent;
}

.content-root-meta {
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-secondary);
}

.content-chapter {
  margin-bottom: 16px;
  overflow: hidden;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
}

.chapter-toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: var(--el-fill-color-light);
  border-bottom: 1px solid var(--el-border-color);
}

.chapter-toolbar-left {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: center;
  min-width: 0;
}

.chapter-toolbar-actions {
  display: flex;
  flex: none;
  gap: 8px;
  align-items: center;
}

.chapter-title-text {
  display: inline-flex;
  align-items: center;
  width: 220px;
  height: 32px;
  padding: 0 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  white-space: nowrap;
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-base);

  &.is-placeholder {
    font-weight: 400;
    color: var(--el-text-color-placeholder);
  }
}

.chapter-body {
  padding: 12px;
}

.section-item {
  padding: 8px 12px;
  border-left: 2px solid var(--el-border-color-light);

  & + & {
    margin-top: 12px;
  }
}

.section-toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.section-title-text {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0;
  font-size: 14px;
  font-weight: 500;

  &.is-placeholder {
    font-weight: 400;
    color: var(--el-text-color-placeholder);
  }
}

.para-row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  margin-bottom: 8px;
  margin-left: 12px;
}

.para-content {
  flex: 1;
  min-width: 0;
}

.para-text {
  padding: 5px 0;
  font-size: 14px;
  line-height: 1.5;
  word-break: break-word;
  white-space: pre-wrap;
}

.para-table-wrapper {
  position: relative;
  width: 100%;
}

.para-table {
  width: 100%;
  border-collapse: collapse;
}

.para-table-cell {
  padding: 4px;
  vertical-align: top;
  border: 1px solid var(--el-border-color);
  transition: background-color 0.2s;

  &.is-active {
    background: var(--el-color-primary-light-8);
  }
}

// 行/列控制条（参考表格头部灰条样式）
.handle-corner {
  width: 18px;
  height: 18px;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color);
}

.col-handle {
  height: 18px;
  cursor: pointer;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color);
  transition: background-color 0.2s;

  &:hover {
    background: var(--el-fill-color-dark);
  }

  &.is-active {
    background: var(--el-color-primary);
    border-color: var(--el-color-primary);
  }
}

.row-handle {
  width: 18px;
  cursor: pointer;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color);
  transition: background-color 0.2s;

  &:hover {
    background: var(--el-fill-color-dark);
  }

  &.is-active {
    background: var(--el-color-primary);
    border-color: var(--el-color-primary);
  }
}

.para-table-text {
  display: inline-block;
  width: 100%;
  padding: 5px 8px;
  font-size: 14px;
  line-height: 1.5;
  word-break: break-word;
  white-space: pre-wrap;

  &.is-bold {
    font-weight: 700;
  }

  &.is-align-left {
    text-align: left;
  }

  &.is-align-center {
    text-align: center;
  }
}

.para-table-cell-input {
  width: 100%;

  &.is-bold :deep(.el-input__inner) {
    font-weight: 700;
  }

  &.is-align-left :deep(.el-input__inner) {
    text-align: left;
  }

  &.is-align-center :deep(.el-input__inner) {
    text-align: center;
  }
}

.cell-menu {
  position: absolute;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: stretch;
  padding: 6px 8px;
  white-space: nowrap;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  box-shadow: var(--el-box-shadow-light);
  transform: translate(-50%, calc(-100% - 8px));

  :deep(.el-button) {
    justify-content: flex-start;
    margin-left: 0;
  }

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}

.cell-menu-divider {
  height: 1px;
  margin: 4px 0;
  background: var(--el-border-color-light);
}

.title-input {
  width: 220px;
}

.content-input {
  flex: 1;
  min-width: 240px;
}

.style-select {
  flex: none;
  width: 140px;
}

.rich-preview {
  width: 100%;
  min-height: 200px;
  padding: 12px;
  overflow: auto;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
}
</style>
