<script setup lang="ts">
import {
  type SplashScreenAddFormData,
  type SplashScreenEditFormData,
  SplashScreenListItem,
  SplashScreenStatusEnum
} from '../types'
import {
  addSplashScreen,
  editSplashScreen
} from '@/api/eventConfig/splashScreen'
import { jumpTypeOptions, regionOptions } from '../columnsConfig'

import { computed, ref } from 'vue'
import type { FormRules } from 'element-plus'
import UploadImage from './UploadImage.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'SplashScreenModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const type = ref<'add' | 'edit'>('add')
const modalTitle = computed(
  () =>
    `${type.value === 'add' ? t('buttons.add') : t('buttons.edit')} ${t('menus.splashScreen')}`
)

const formRef = ref<ElFormInstance>()
const formData = ref<SplashScreenAddFormData | SplashScreenEditFormData>({
  title: '',
  content: '',
  lang: undefined,
  linkType: undefined,
  link: '',
  imgUrl: '',
  imgMap: {},
  useFlag: SplashScreenStatusEnum.ENABLED,
  isFullscreen: false,
  isInnerBrowser: false,
  sort: undefined
})
const rules: FormRules = {
  title: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  content: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  lang: [{ required: true, message: t('validator.required'), trigger: 'blur' }],
  linkType: [
    { required: true, message: t('validator.required'), trigger: 'change' }
  ]
}

const langList = ['en', 'ar', 'tr'] as const

const resetForm = () => {
  formRef.value?.resetFields()
}

const open = (modalType: 'add' | 'edit', row?: SplashScreenListItem) => {
  visible.value = true
  type.value = modalType
  if (modalType === 'edit' && row) {
    formData.value = {
      id: row.id,
      title: row.title,
      content: row.content,
      lang: row.lang,
      linkType: row.linkType,
      link: row.link,
      imgUrl: row.imgUrl,
      imgMap: row.imgMap,
      useFlag: row.useFlag,
      isFullscreen: row.isFullScreen,
      isInnerBrowser: row.isInnerBrowser,
      sort: row.sort
    }
  }
}

const close = () => {
  resetForm()
  formData.value = {
    title: '',
    content: '',
    lang: undefined,
    linkType: undefined,
    link: '',
    imgUrl: '',
    imgMap: {},
    useFlag: SplashScreenStatusEnum.ENABLED,
    isFullscreen: false,
    isInnerBrowser: false,
    sort: 0
  }
  visible.value = false
}

const handleConfirm = async () => {
  try {
    loading.value = true
    await formRef.value?.validate()
    if (type.value === 'add') {
      await addSplashScreen(formData.value as SplashScreenAddFormData)
    } else {
      await editSplashScreen(formData.value as SplashScreenEditFormData)
    }
    close()
    emits('confirm')
  } catch (error) {
    message(t('tips.operateFailed'), {
      type: 'error'
    })
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  close()
  emits('cancel')
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="800px"
    :title="modalTitle"
    :close-on-click-modal="false"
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
        <el-col :span="12">
          <el-form-item
            :label="t('common.title')"
            prop="title"
          >
            <el-input v-model="formData.title" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="$t('eventConfig.splashScreen.content')"
            prop="content"
          >
            <el-input v-model="formData.content" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('eventConfig.splashScreen.effectiveRegion')"
            prop="lang"
          >
            <el-select
              v-model="formData.lang"
              :placeholder="t('eventConfig.splashScreen.effectiveRegion')"
              style="width: 100%"
            >
              <el-option
                v-for="option in regionOptions()"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('eventConfig.splashScreen.jumpType')"
            prop="linkType"
          >
            <el-select
              v-model="formData.linkType"
              :placeholder="t('eventConfig.splashScreen.jumpType')"
              style="width: 100%"
            >
              <el-option
                v-for="option in jumpTypeOptions()"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('eventConfig.splashScreen.jumpAddress')"
            prop="link"
          >
            <el-input
              v-model="formData.link"
              :placeholder="t('eventConfig.splashScreen.jumpAddress')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('eventConfig.splashScreen.uploadImage.default')"
            prop="imageUrl"
          >
            <UploadImage v-model="formData.imgUrl" />
          </el-form-item>
        </el-col>

        <el-col
          v-for="lang in langList"
          :key="lang"
          :span="24"
        >
          <el-form-item
            :label="t(`eventConfig.splashScreen.uploadImage.${lang}`)"
            prop="imgMap[lang]"
          >
            <UploadImage v-model="formData.imgMap[lang]" />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item :label="t('common.status')">
            <el-switch
              v-model="formData.useFlag"
              :active-value="SplashScreenStatusEnum.ENABLED"
              :inactive-value="SplashScreenStatusEnum.DISABLED"
              :active-text="t('status.enabled')"
              :inactive-text="t('status.disabled')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item :label="t('eventConfig.splashScreen.isFullScreen')">
            <el-switch
              v-model="formData.isFullscreen"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item :label="t('eventConfig.splashScreen.isInnerBrowser')">
            <el-switch
              v-model="formData.isInnerBrowser"
              :active-text="t('eventConfig.splashScreen.boolean.yes')"
              :inactive-text="t('eventConfig.splashScreen.boolean.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('eventConfig.splashScreen.sort')"
            prop="sort"
          >
            <el-input-number
              v-model="formData.sort"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="handleCancel"
      >
        {{ t('buttons.cancel') }}
      </el-button>

      <el-button
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.upload-demo {
  display: inline-block;
}

.rich-text-editor {
  width: 100%;
}
</style>
