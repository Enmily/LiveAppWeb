<script setup lang="ts">
import { type FormData, type ListItem, StatusEnum } from '../types'
import {
  addLiveBanner,
  addSplashScreenBanner,
  editLiveBanner,
  editSplashScreenBanner
} from '@/api/activityConfig/banner'
import { computed, ref } from 'vue'
import ImageUpload from '@/components/common/ImageUpload.vue'
import RichTextEditor from '@/components/common/RichTextEditor.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useBanner } from '../hooks'

defineOptions({
  name: 'BannerModal'
})

const props = defineProps<{
  isSplashScreen: boolean
}>()

const emit = defineEmits<{
  submit: []
}>()

const visible = ref(false)
const loading = ref(false)
const type = ref<'add' | 'edit'>('add')
const modalTitle = computed(() => {
  const menuKey = props.isSplashScreen
    ? 'menus.bannerSplashScreen'
    : 'menus.bannerLiveRoom'

  return `${type.value === 'add' ? t('buttons.add') : t('buttons.edit')} ${t(menuKey)}`
})
const failedTips = computed(() => {
  const add = props.isSplashScreen
    ? t('banner.error.addSplashScreenFailed')
    : t('banner.error.addFailed')
  const edit = props.isSplashScreen
    ? t('banner.error.editSplashScreenFailed')
    : t('banner.error.editFailed')

  return {
    add,
    edit
  }
})

const { regionOptions, jumpTypeOptions } = useBanner()

const formRef = ref<ElFormInstance>()
const formData = ref<FormData>({
  title: '',
  content: '',
  lang: undefined,
  linkType: undefined,
  link: '',
  imgUrl: '',
  imgMap: {},
  description: '',
  useFlag: StatusEnum.ENABLED,
  isFullscreen: false,
  isInnerBrowser: false
})
const rules: ElFormRules = {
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

const langList = ['en', 'ar', 'tr', 'ru'] as const

const resetForm = () => {
  formRef.value?.resetFields()
}

const open = (modalType: 'add' | 'edit', row?: ListItem) => {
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
      description: row.description || '',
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
    description: '',
    useFlag: StatusEnum.ENABLED,
    isFullscreen: false,
    isInnerBrowser: false,
    sort: 0
  }
  visible.value = false
}

const handleSubmit = async () => {
  try {
    loading.value = true
    await formRef.value?.validate()

    const add = props.isSplashScreen ? addSplashScreenBanner : addLiveBanner
    const edit = props.isSplashScreen ? editSplashScreenBanner : editLiveBanner
    const request = type.value === 'add' ? add : edit

    await request(formData.value)

    message(t('tips.operateSuccess'), {
      type: 'success'
    })
    close()
    emit('submit')
  } catch (error) {
    message(failedTips.value[type.value], {
      type: 'error'
    })
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  close()
}

defineExpose({
  open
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
      label-width="150px"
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
            :label="$t('banner.content')"
            prop="content"
          >
            <el-input v-model="formData.content" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('banner.effectiveRegion')"
            prop="lang"
          >
            <el-select
              v-model="formData.lang"
              :placeholder="t('banner.effectiveRegion')"
              style="width: 100%"
            >
              <el-option
                v-for="option in regionOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('banner.jumpType')"
            prop="linkType"
          >
            <el-select
              v-model="formData.linkType"
              :placeholder="t('banner.jumpType')"
              style="width: 100%"
            >
              <el-option
                v-for="option in jumpTypeOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('banner.jumpAddress')"
            prop="link"
          >
            <el-input
              v-model="formData.link"
              :placeholder="t('banner.jumpAddress')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <ImageUpload
            v-model="formData.imgUrl"
            :label="t('banner.uploadImage.default')"
            prop="imageUrl"
          />
        </el-col>

        <el-col
          v-for="lang in langList"
          :key="lang"
          :span="24"
        >
          <ImageUpload
            v-model="formData.imgMap[lang]"
            :label="t(`banner.uploadImage.${lang}`)"
          />
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('banner.description')"
            prop="description"
          >
            <!-- 增加 v-if 在弹窗关闭的时候销毁内部组件 -->
            <RichTextEditor
              v-if="visible"
              ref="richTextEditorRef"
              v-model="formData.description"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item :label="t('common.status')">
            <el-switch
              v-model="formData.useFlag"
              :active-value="StatusEnum.ENABLED"
              :inactive-value="StatusEnum.DISABLED"
              :active-text="t('status.enabled')"
              :inactive-text="t('status.disabled')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item :label="t('banner.isFullScreen')">
            <el-switch
              v-model="formData.isFullscreen"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <!-- 好像没用 -->
        <el-col :span="24">
          <el-form-item :label="t('banner.isInnerBrowser')">
            <el-switch
              v-model="formData.isInnerBrowser"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('banner.sort')"
            prop="sort"
          >
            <el-input-number
              v-model="formData.sort"
              :min="0"
              style="width: 100%"
              controls-position="right"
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
        @click="handleSubmit"
      >
        {{ t('buttons.submit') }}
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
