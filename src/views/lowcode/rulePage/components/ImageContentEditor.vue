<script setup lang="ts">
/* eslint-disable sort-imports -- aligned with sibling modal import grouping */
import type { RuleImageItem } from '../types'
import { readImageAspectRatio, roundAspectRatio } from '../utils/imageContent'
import type { UploadProps } from 'element-plus'
import { computed, ref } from 'vue'

import { formatToken, getToken } from '@/utils/auth'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import AxiosUpload from '@/components/common/AxiosUpload.vue'
import UploadPlaceholder from '@/components/common/UploadPlaceholder.vue'

defineOptions({
  name: 'ImageContentEditor'
})

const images = defineModel<RuleImageItem[]>({ default: () => [] })

const props = withDefaults(
  defineProps<{
    editable?: boolean
  }>(),
  {
    editable: false
  }
)

type PendingUploadAction =
  | { type: 'append' }
  | { type: 'insertBefore'; index: number }
  | { type: 'insertAfter'; index: number }
  | { type: 'replace'; index: number }

const UPLOAD_ACTION = '/kiti-newadmin/api/admin/file/upload/v2'

const selectedIndex = ref<number | null>(null)
const uploadRef = ref<InstanceType<typeof AxiosUpload>>()
const uploadTriggerRef = ref<HTMLButtonElement>()
const pendingUploadAction = ref<PendingUploadAction | null>(null)
const pendingAspectRatio = ref<number | null>(null)
const uploading = ref(false)
const loadedUrls = ref<Record<string, boolean>>({})

const uploadHeaders = {
  Authorization: formatToken(getToken().token || '')
}

const uploadData = { type: 'common' }

const hasSelection = computed(
  () =>
    selectedIndex.value !== null &&
    selectedIndex.value >= 0 &&
    selectedIndex.value < images.value.length
)

const canMoveUp = computed(() => hasSelection.value && selectedIndex.value! > 0)

const canMoveDown = computed(
  () => hasSelection.value && selectedIndex.value! < images.value.length - 1
)

const loadingInsertIndex = computed(() => {
  if (!uploading.value || !pendingUploadAction.value) {
    return null
  }

  const action = pendingUploadAction.value

  if (action.type === 'append') {
    return images.value.length
  }

  if (action.type === 'insertBefore') {
    return action.index
  }

  if (action.type === 'insertAfter') {
    return action.index + 1
  }

  return null
})

const isReplacingSelected = computed(
  () =>
    uploading.value &&
    pendingUploadAction.value?.type === 'replace' &&
    hasSelection.value
)

const isImageLoaded = (url: string) => !!loadedUrls.value[url]

const getMediaStyle = (item: RuleImageItem) => {
  if (item.aspectRatio > 0) {
    return { aspectRatio: `${1 / item.aspectRatio}` }
  }

  return undefined
}

const markImageLoaded = (url: string) => {
  if (loadedUrls.value[url]) {
    return
  }

  loadedUrls.value = { ...loadedUrls.value, [url]: true }
}

const selectImage = (index: number) => {
  if (!props.editable || uploading.value) {
    return
  }

  selectedIndex.value = index
}

const clearSelection = () => {
  selectedIndex.value = null
}

const beforeUpload: UploadProps['beforeUpload'] = async file => {
  const isImage = file.type.startsWith('image/')

  if (!isImage) {
    message(t('tips.uploadImageOnly'))
    return false
  }

  uploading.value = true
  pendingAspectRatio.value = null

  try {
    pendingAspectRatio.value = await readImageAspectRatio(file)
  } catch {
    pendingAspectRatio.value = 1
  }

  return true
}

const finishUpload = () => {
  uploading.value = false
  pendingUploadAction.value = null
  pendingAspectRatio.value = null
  uploadRef.value?.clearFiles()
}

const triggerUpload = (action: PendingUploadAction) => {
  pendingUploadAction.value = action
  uploadTriggerRef.value?.click()
}

const createImageItem = (url: string, aspectRatio: number): RuleImageItem => ({
  url,
  aspectRatio: roundAspectRatio(aspectRatio)
})

const applyUploadedImage = (url: string, aspectRatio: number) => {
  const action = pendingUploadAction.value

  if (!action) {
    return
  }

  const item = createImageItem(url, aspectRatio)

  if (action.type === 'append') {
    images.value = [...images.value, item]
    selectedIndex.value = images.value.length - 1
  } else if (action.type === 'insertBefore') {
    const next = [...images.value]

    next.splice(action.index, 0, item)
    images.value = next
    selectedIndex.value = action.index
  } else if (action.type === 'insertAfter') {
    const next = [...images.value]

    next.splice(action.index + 1, 0, item)
    images.value = next
    selectedIndex.value = action.index + 1
  } else if (action.type === 'replace') {
    const next = [...images.value]

    next[action.index] = item
    images.value = next
    selectedIndex.value = action.index
  }
}

const handleImageLoad = (index: number, event: Event) => {
  const item = images.value[index]
  const img = event.target as HTMLImageElement | null

  if (!item || !img || img.naturalWidth <= 0) {
    return
  }

  markImageLoaded(item.url)

  if (item.aspectRatio > 0) {
    return
  }

  images.value[index] = {
    ...item,
    aspectRatio: roundAspectRatio(img.naturalHeight / img.naturalWidth)
  }
}

const checkImageCached = (el: Element | null, index: number) => {
  const img = el as HTMLImageElement | null

  if (!img?.complete || img.naturalWidth <= 0) {
    return
  }

  handleImageLoad(index, { target: img } as Event)
}

const handleUploadSuccess = (res: { result?: { url?: string } }) => {
  const url = res.result?.url

  if (!url) {
    message(t('operation.failed'), { type: 'error' })
    finishUpload()
    return
  }

  applyUploadedImage(url, pendingAspectRatio.value ?? 1)
  finishUpload()
}

const handleUploadError = () => {
  finishUpload()
  message(t('operation.failed'), { type: 'error' })
}

const handleAppend = () => {
  if (uploading.value) {
    return
  }

  triggerUpload({ type: 'append' })
}

const handleInsertBefore = () => {
  if (!hasSelection.value) {
    return
  }

  triggerUpload({ type: 'insertBefore', index: selectedIndex.value! })
}

const handleInsertAfter = () => {
  if (!hasSelection.value) {
    return
  }

  triggerUpload({ type: 'insertAfter', index: selectedIndex.value! })
}

const handleReplace = () => {
  if (!hasSelection.value) {
    return
  }

  triggerUpload({ type: 'replace', index: selectedIndex.value! })
}

const handleDelete = () => {
  if (!hasSelection.value) {
    return
  }

  const index = selectedIndex.value!
  const next = [...images.value]

  next.splice(index, 1)
  images.value = next

  if (!next.length) {
    clearSelection()
    return
  }

  selectedIndex.value = Math.min(index, next.length - 1)
}

const handleMoveUp = () => {
  if (!canMoveUp.value) {
    return
  }

  const index = selectedIndex.value!
  const next = [...images.value]
  const temp = next[index - 1]

  next[index - 1] = next[index]
  next[index] = temp
  images.value = next
  selectedIndex.value = index - 1
}

const handleMoveDown = () => {
  if (!canMoveDown.value) {
    return
  }

  const index = selectedIndex.value!
  const next = [...images.value]
  const temp = next[index + 1]

  next[index + 1] = next[index]
  next[index] = temp
  images.value = next
  selectedIndex.value = index + 1
}
</script>

<template>
  <div
    class="image-content-editor"
    :class="{ 'is-editable': editable }"
  >
    <div class="image-list">
      <div
        v-if="images.length || loadingInsertIndex !== null"
        class="image-stack"
      >
        <template
          v-for="(item, index) in images"
          :key="`${index}-${item.url}`"
        >
          <div
            v-if="loadingInsertIndex === index"
            v-loading="true"
            class="image-item image-item-loading"
            :element-loading-text="t('lowcodeRulePage.imageEditor.uploading')"
          />

          <div
            class="image-item"
            @click="selectImage(index)"
          >
            <div
              class="image-item-media"
              :class="{ 'has-aspect-ratio': item.aspectRatio > 0 }"
              :style="getMediaStyle(item)"
            >
              <div
                v-if="!isImageLoaded(item.url)"
                class="image-skeleton"
              >
                <el-skeleton
                  animated
                  class="image-skeleton-inner"
                  :rows="4"
                />
              </div>

              <img
                :ref="el => checkImageCached(el as Element | null, index)"
                class="image-preview"
                :class="{ 'is-loaded': isImageLoaded(item.url) }"
                :src="item.url"
                alt=""
                @load="handleImageLoad(index, $event)"
              />
            </div>

            <div
              v-if="editable && selectedIndex === index"
              class="image-item-selected-mask"
            />

            <div
              v-if="isReplacingSelected && selectedIndex === index"
              v-loading="true"
              class="image-item-upload-mask"
              :element-loading-text="t('lowcodeRulePage.imageEditor.uploading')"
            />
          </div>
        </template>

        <div
          v-if="loadingInsertIndex === images.length"
          v-loading="true"
          class="image-item image-item-loading"
          :element-loading-text="t('lowcodeRulePage.imageEditor.uploading')"
        />
      </div>

      <button
        v-if="editable"
        type="button"
        class="image-add-slot"
        :disabled="uploading"
        @click="handleAppend"
      >
        <UploadPlaceholder
          height="h-20"
          width="w-full"
        />
      </button>
    </div>

    <div
      v-if="editable"
      class="image-actions"
    >
      <CustomButton
        type="danger"
        :disabled="!hasSelection || uploading"
        @click="handleDelete"
      >
        {{ t('lowcodeRulePage.imageEditor.deleteImage') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :disabled="!hasSelection || uploading"
        @click="handleInsertBefore"
      >
        {{ t('lowcodeRulePage.imageEditor.insertBefore') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :disabled="!hasSelection || uploading"
        @click="handleInsertAfter"
      >
        {{ t('lowcodeRulePage.imageEditor.insertAfter') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :disabled="!canMoveUp || uploading"
        @click="handleMoveUp"
      >
        {{ t('lowcodeRulePage.imageEditor.moveUp') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :disabled="!canMoveDown || uploading"
        @click="handleMoveDown"
      >
        {{ t('lowcodeRulePage.imageEditor.moveDown') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :disabled="!hasSelection || uploading"
        @click="handleReplace"
      >
        {{ t('lowcodeRulePage.imageEditor.replaceImage') }}
      </CustomButton>
    </div>

    <AxiosUpload
      ref="uploadRef"
      class="image-upload-hidden"
      :action="UPLOAD_ACTION"
      accept="image/*"
      :before-upload="beforeUpload"
      :data="uploadData"
      :headers="uploadHeaders"
      :limit="1"
      :show-file-list="false"
      @error="handleUploadError"
      @success="handleUploadSuccess"
    >
      <button
        ref="uploadTriggerRef"
        type="button"
        class="image-upload-trigger"
      />
    </AxiosUpload>
  </div>
</template>

<style scoped lang="scss">
.image-content-editor {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  min-height: 240px;
}

.image-list {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 12px;
  width: 440px;
  max-width: 100%;
}

.image-stack {
  overflow: hidden;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
}

.image-item {
  position: relative;
  width: 100%;
  line-height: 0;
  cursor: default;

  & + & {
    margin-top: 0;
  }
}

.image-item-media {
  position: relative;
  width: 100%;

  &:not(.has-aspect-ratio) {
    min-height: 120px;
  }
}

.image-skeleton {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: flex;
  align-items: center;
  padding: 16px;
  background: var(--el-fill-color-blank);
}

.image-skeleton-inner {
  width: 100%;

  :deep(.el-skeleton__paragraph) {
    margin-top: 12px;
  }
}

.image-item-selected-mask {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background-color: var(--el-color-primary);
  opacity: 0.35;
}

.image-item-loading {
  min-height: 120px;
}

.image-item-upload-mask {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.is-editable .image-item {
  cursor: pointer;
}

.image-preview {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: auto;
  vertical-align: top;
  opacity: 0;
  transition: opacity 0.2s ease;

  &.is-loaded {
    opacity: 1;
  }
}

.image-add-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 8px;
  cursor: pointer;
  background: var(--el-fill-color-blank);
  border: 1px dashed var(--el-border-color);
  border-radius: 8px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
}

.image-actions {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 8px;
  align-self: flex-start;
  min-width: 140px;
  padding: 8px;
  background: var(--el-bg-color);

  :deep(.el-button) {
    margin-left: 0;
  }
}

.image-upload-hidden {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0;
}

.image-upload-trigger {
  width: 0;
  height: 0;
  padding: 0;
  border: 0;
}
</style>
