<script setup lang="ts">
import {
  DressTagTypeEnum,
  DressTypeEnum,
  DressUpFormData,
  type DressUpListItem,
  I18nData,
  I18nModalTypeEnum,
  UploadTypeEnum,
  UseFlagEnum
} from '../types'
import { addDressUp, updateDressUp } from '@/api/dressUp/list'
import { computed, ref, useTemplateRef, watch } from 'vue'
import {
  getDressTagTypeOptions,
  getDressTypeOptions,
  getMedalShapeTypeOptions
} from '../columnsConfig'
import DocumentChecked from '~icons/ep/document-checked'
import type { FormRules } from 'element-plus'
import I18nModal from './I18nModal.vue'
import Plus from '~icons/ep/plus'
import PreviewEffect from './PreviewEffect.vue'
import PreviewImg from './PreviewImg.vue'
import Question from '~icons/ep/question-filled'
import X from '~icons/ep/close'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { usePreview } from '../hooks/usePreview'
import { useTags } from '../hooks/useTags'
import { useUpload } from '../hooks/useUpload'

defineOptions({
  name: 'DressUpListModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const showFileIcon = ref(false)
const type = ref<'add' | 'edit' | 'copy'>('add')

// 可以上传图片作为标签
const canUploadTag = computed(
  () =>
    DressTagTypeEnum.OTHER === formData.value.dressTagType &&
    formData.value.dressType
)
const isMedalType = computed(
  () => formData.value.dressType === DressTypeEnum.MEDAL
)

const modalTitle = computed(() => {
  switch (type.value) {
    case 'add':
      return t('dressUp.list.modal.title.add')
    case 'edit':
      return t('dressUp.list.modal.title.edit')
    case 'copy':
      return t('dressUp.list.modal.title.copy')
    default:
      return t('dressUp.list.modal.title.manage')
  }
})

const formRef = ref<ElFormInstance>()
const i18nModalRef = useTemplateRef('i18nModal')
const formData = ref<DressUpFormData>({
  dressType: undefined,
  textColor: '#000000',
  dressName: undefined,
  dressDesc: undefined,
  dressImg: '',
  dressTagType: undefined,
  useFlag: undefined,
  remark: ''
})

// 标签固定类别
const { getTagDict } = useTags()

type ResourceMap = {
  [key: string]: string | undefined | ResourceMap
}

// T793需求，预览动效后台兼容
const T793_RESOURCE_SOURCE = 'static793'
const T793_RESOURCE_TARGET = 'dynamic793-origin'

const replaceResourceMapOssHost = (resourceMap: ResourceMap) => {
  Object.entries(resourceMap).forEach(([key, value]) => {
    if (typeof value === 'string') {
      resourceMap[key] = value.replaceAll(
        T793_RESOURCE_SOURCE,
        T793_RESOURCE_TARGET
      )
      return
    }

    if (value && typeof value === 'object') {
      replaceResourceMapOssHost(value)
    }
  })
}

// 内容上传hook
const {
  uploadRef,
  progress: uploadProgress,
  loading: _uploadLoading,
  handleUpload: uploadContent,
  clearFiles: _clearContentFiles,
  reset: resetContentUpload
} = useUpload({
  parseType: UploadTypeEnum.DRESS_CONTENT,
  getDressType: () => formData.value.dressType,
  showProgress: true,
  onSuccess: result => {
    replaceResourceMapOssHost(result.resourceMap)
    Object.assign(formData.value, result.resourceMap)
  },
  onError: error => {
    console.error('Content upload error:', error)
  }
})

// 标签上传hook
const {
  uploadRef: uploadTagRef,
  loading: uploadTagLoading,
  handleUpload: uploadTag,
  clearFiles: _clearTagFiles,
  reset: resetTagUpload
} = useUpload({
  parseType: UploadTypeEnum.DRESS_TAG,
  getDressType: () => formData.value.dressType,
  showProgress: false,
  onSuccess: result => {
    showFileIcon.value = true
    formData.value.dressTagI18n = result.resourceMap
  },
  onError: error => {
    console.error('Tag upload error:', error)
  }
})

const validateDressImg = (rule: any, value: any, callback: any) => {
  // 气泡预览字段 dressImg
  if (value) {
    callback()
  }
  if (!value && hasContent.value) {
    callback()
  }
  callback(new Error(t('validator.required')))
}

const validateMedalShapeType = (rule: any, value: any, callback: any) => {
  if (!isMedalType.value || value) {
    callback()
    return
  }

  callback(new Error(t('validator.required')))
}

const rules: FormRules = {
  dressName: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  dressType: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  dressImg: [{ validator: validateDressImg, trigger: 'blur' }],
  medalShapeType: [{ validator: validateMedalShapeType, trigger: 'change' }],
  useFlag: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const resetForm = () => {
  formRef.value?.resetFields()
}

const {
  PREVIEW_KEYS,
  KEY_TEXT_MAP,
  getSrc,
  removePreview,
  classifyPreviewKey
} = usePreview(formData)
const hasContent = computed(() => PREVIEW_KEYS.some(key => getSrc(key)))
// PreviewEffect组件实例refs
const effectRefs = ref<Record<string, any>>({})
// 清除所有PreviewEffect组件实例中的pagView
const cleanupEffects = () => {
  Object.values(effectRefs.value).forEach(r => {
    try {
      ;(r as any)?.destroyPag?.()
    } catch {}
  })
  effectRefs.value = {}
}

const open = (modalType: 'add' | 'edit' | 'copy', row?: DressUpListItem) => {
  visible.value = true
  type.value = modalType

  // 编辑模式：填充所有数据包括 id
  if (modalType === 'edit' && row) {
    formData.value = { ...row }
    return
  }

  // 复制模式：填充除 id 外的所有数据，是否上架默认为否
  if (modalType === 'copy' && row) {
    formData.value = {
      ...row,
      id: undefined,
      dressId: undefined,
      useFlag: UseFlagEnum.DISABLE
    }
    return
  }

  // 新增模式：使用默认值
  if (modalType === 'add') {
    formData.value = {
      textColor: '#000000',
      dressType: undefined,
      dressName: '',
      dressImg: '',
      dressTagType: undefined,
      useFlag: UseFlagEnum.DISABLE,
      remark: ''
    }
  }
}

const close = () => {
  cleanupEffects()
  resetForm()
  formData.value = {
    dressType: undefined,
    dressName: '',
    dressImg: '',
    dressTagType: undefined,
    useFlag: undefined,
    remark: ''
  }
  resetContentUpload()
  resetTagUpload()
  visible.value = false
}

// 当内容为空时，重置上传进度
watch(hasContent, () => {
  if (!hasContent.value) {
    resetContentUpload()
  }
})

// 当标签类型选择后，点击清空，同步清空I18n数据
watch(
  () => formData.value.dressTagType,
  newTagType => {
    if (newTagType === undefined) {
      formData.value.dressTagType = null
      formData.value.dressTagI18n = {}
    }
  }
)

// 勋章形态只对勋章类型生效
watch(
  () => formData.value.dressType,
  newDressType => {
    if (newDressType !== DressTypeEnum.MEDAL) {
      formData.value.medalShapeType = undefined
    }
  }
)

const handleSelectTagType = async (tagType: DressTagTypeEnum) => {
  const tagI18n = await getTagDict(tagType)

  formData.value.dressTagI18n = tagI18n
}

const handleConfirm = async () => {
  try {
    await formRef.value?.validate()
    loading.value = true

    const submitData = { ...formData.value }

    if (submitData.dressType !== DressTypeEnum.MEDAL) {
      delete submitData.medalShapeType
    }

    if (type.value === 'add' || type.value === 'copy') {
      // 新增或复制都调用新增接口
      const { id: _id, ...addData } = submitData

      await addDressUp(addData)
    } else {
      // 编辑调用更新接口
      await updateDressUp(submitData as DressUpListItem)
    }

    emits('confirm')
    close()
    message(t('tips.operateSuccess'), { type: 'success' })
  } catch (error) {
    message(t('tips.operateFailed'), { type: 'error' })
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  close()
  emits('cancel')
}

const openI18nModal = (
  fieldType: I18nModalTypeEnum,
  props?: { maxLength?: number }
) => {
  const currentData =
    fieldType === I18nModalTypeEnum.DRESS_NAME
      ? formData.value.dressNameI18n
      : formData.value.dressDescI18n

  i18nModalRef.value?.open(currentData, fieldType, props)
}

const handleI18nConfirm = (data: I18nData, fieldType?: I18nModalTypeEnum) => {
  if (fieldType === I18nModalTypeEnum.DRESS_NAME) {
    formData.value.dressNameI18n = data
  } else if (fieldType === I18nModalTypeEnum.DRESS_DESC) {
    formData.value.dressDescI18n = data
  }
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="600px"
    :title="modalTitle"
    :close-on-click-modal="false"
    destroy-on-close
    @closed="close"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-position="right"
      label-width="auto"
    >
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form-item
            :label="t('dressUp.list.modal.fields.dressType')"
            prop="dressType"
          >
            <el-select
              v-model="formData.dressType"
              :placeholder="
                t('dressUp.list.modal.placeholders.selectDressType')
              "
              style="flex: 1"
            >
              <el-option
                v-for="option in getDressTypeOptions()"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col
          v-if="isMedalType"
          :span="24"
        >
          <el-form-item
            :label="t('dressUp.list.modal.fields.medalShapeType')"
            prop="medalShapeType"
          >
            <el-select
              v-model="formData.medalShapeType"
              :placeholder="
                t('dressUp.list.modal.placeholders.selectMedalShapeType')
              "
              style="flex: 1"
            >
              <el-option
                v-for="option in getMedalShapeTypeOptions()"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('dressUp.list.modal.fields.dressName')"
            prop="dressName"
          >
            <el-input
              v-model="formData.dressName"
              :placeholder="t('dressUp.list.modal.placeholders.enterDressName')"
              style="flex: 1"
            />

            <CustomButton
              scene="suffix"
              type="primary"
              @click="
                openI18nModal(I18nModalTypeEnum.DRESS_NAME, { maxLength: 20 })
              "
            >
              {{ t('dressUp.list.modal.buttons.i18n') }}
            </CustomButton>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('dressUp.list.modal.fields.dressDesc')"
            prop="dressDesc"
          >
            <el-input
              v-model="formData.dressDesc"
              :placeholder="t('dressUp.list.modal.placeholders.enterDressDesc')"
              :maxlength="40"
              show-word-limit
              style="flex: 1"
            />

            <CustomButton
              scene="suffix"
              type="primary"
              @click="
                openI18nModal(I18nModalTypeEnum.DRESS_DESC, { maxLength: 40 })
              "
            >
              {{ t('dressUp.list.modal.buttons.i18n') }}
            </CustomButton>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item required>
            <template #label>
              <div class="flex items-center justify-center gap-1">
                {{ t('dressUp.list.modal.fields.content') }}
                <el-tooltip>
                  <template #content>
                    <div class="flex flex-col gap-1">
                      <div>
                        {{ t('dressUp.list.modal.tooltip.content.line1') }}
                      </div>

                      <div>
                        {{ t('dressUp.list.modal.tooltip.content.line2') }}
                      </div>

                      <div>
                        {{ t('dressUp.list.modal.tooltip.content.line3') }}
                      </div>
                    </div>
                  </template>

                  <Question />
                </el-tooltip>
              </div>
            </template>

            <template v-if="!hasContent">
              <section class="w-full flex flex-col gap-2">
                <el-upload
                  ref="uploadRef"
                  :disabled="!formData.dressType"
                  :show-file-list="false"
                  :limit="1"
                  :http-request="uploadContent"
                  accept=".zip"
                >
                  <template #trigger>
                    <div
                      class="w-28 h-28 flex items-center justify-center bg-white rounded-2xl border"
                    >
                      <el-icon style="font-size: 30px"><Plus /></el-icon>
                    </div>
                  </template>
                </el-upload>

                <el-progress
                  v-show="uploadProgress > 0"
                  style="width: 75%"
                  :percentage="uploadProgress"
                  :stroke-width="10"
                />
              </section>
            </template>

            <!-- 预览 -->
            <template v-else>
              <section class="w-full flex gap-2 items-center flex-wrap">
                <template
                  v-for="key in PREVIEW_KEYS"
                  :key="key"
                >
                  <PreviewImg
                    v-if="classifyPreviewKey(key) === 'img'"
                    :src="getSrc(key)"
                    :text="KEY_TEXT_MAP[key]"
                    @remove="removePreview(key)"
                  />

                  <PreviewEffect
                    v-if="classifyPreviewKey(key) === 'effect'"
                    :ref="el => (effectRefs[key] = el as any)"
                    :src="getSrc(key)"
                    :text="KEY_TEXT_MAP[key]"
                    @remove="removePreview(key)"
                  />
                </template>
              </section>
            </template>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('dressUp.list.modal.fields.tagType')"
            prop="dressTagType"
          >
            <el-select
              v-model="formData.dressTagType"
              :placeholder="t('dressUp.list.modal.placeholders.selectTagType')"
              style="flex: 1"
              clearable
            >
              <el-option
                v-for="option in getDressTagTypeOptions()"
                :key="option.value"
                :label="option.label"
                :value="option.value"
                @click="handleSelectTagType(option.value)"
              />
            </el-select>

            <el-upload
              v-if="!showFileIcon"
              ref="uploadTagRef"
              :show-file-list="false"
              :limit="1"
              accept=".zip"
              :http-request="uploadTag"
            >
              <template #trigger>
                <CustomButton
                  type="primary"
                  :loading="uploadTagLoading"
                  :disabled="!canUploadTag"
                >
                  {{ t('dressUp.list.modal.buttons.uploadFile') }}
                </CustomButton>
              </template>
            </el-upload>

            <section
              v-else
              class="flex items-center justify-center relative"
            >
              <el-icon
                size="36"
                color="#67c23a"
              >
                <DocumentChecked />
              </el-icon>

              <div
                class="absolute -top-1 -right-1 rounded-full bg-red-500 cursor-pointer p-px"
                @click="() => (showFileIcon = false)"
              >
                <X
                  color="white"
                  font-size="10px"
                />
              </div>
            </section>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('dressUp.list.modal.fields.textColor')"
            prop="textColor"
          >
            <el-color-picker
              v-model="formData.textColor"
              color-format="hex"
              :placeholder="
                t('dressUp.list.modal.placeholders.selectTextColor')
              "
              style="width: 20%"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('dressUp.list.modal.fields.useFlag')"
            prop="useFlag"
          >
            <el-switch
              v-model="formData.useFlag"
              inline-prompt
              :active-value="1"
              :inactive-value="0"
              :active-text="t('dressUp.list.tips.online')"
              :inactive-text="t('dressUp.list.tips.offline')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('dressUp.list.modal.fields.remark')"
            prop="remark"
          >
            <el-input
              v-model="formData.remark"
              type="textarea"
              :rows="3"
              :placeholder="t('dressUp.list.modal.placeholders.enterRemark')"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="handleCancel"
      />

      <CustomButton
        preset="confirm"
        :loading="loading"
        @click="handleConfirm"
      />
    </template>

    <I18nModal
      ref="i18nModal"
      @confirm="handleI18nConfirm"
    />
  </el-dialog>
</template>

<style lang="scss" scoped>
:deep(.el-form-item__content) {
  gap: 16px;
}
</style>
