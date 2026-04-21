<script setup lang="ts">
import { CustomLanguageItem, I18nData, I18nModalTypeEnum } from '../types'
import { computed, ref, watch } from 'vue'
import type { FormRules } from 'element-plus'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'I18nModal'
})

const emits = defineEmits<{
  confirm: [data: I18nData, fieldType?: I18nModalTypeEnum]
  cancel: []
}>()

const props = defineProps<{
  title?: string
  maxLength?: number
  requiredLanguages?: Array<'tr' | 'ar' | 'en' | 'ru'>
}>()

const visible = ref(false)
const loading = ref(false)
const formRef = ref<ElFormInstance>()
const maxLength = ref(props.maxLength || 20)
const currentFieldType = ref<I18nModalTypeEnum>()

const requiredLanguageSet = computed(
  () => new Set(props.requiredLanguages || [])
)

const rules = computed<FormRules>(() => {
  const requiredRule = {
    required: true,
    message: t('validator.required'),
    trigger: 'blur'
  }

  return {
    tr: requiredLanguageSet.value.has('tr') ? [requiredRule] : [],
    ar: requiredLanguageSet.value.has('ar') ? [requiredRule] : [],
    en: requiredLanguageSet.value.has('en') ? [requiredRule] : [],
    ru: requiredLanguageSet.value.has('ru') ? [requiredRule] : []
  }
})

// 表单数据
const formData = ref<I18nData>({
  en: '',
  tr: '',
  ar: '',
  ru: ''
})

// 自定义语言项
const customLanguages = ref<CustomLanguageItem[]>([])

// 重置表单
const resetForm = () => {
  formRef.value?.resetFields()
  customLanguages.value = []
}

// 打开Modal
const open = (
  data?: I18nData,
  fieldType?: I18nModalTypeEnum,
  props?: { maxLength?: number }
) => {
  visible.value = true
  currentFieldType.value = fieldType

  if (props?.maxLength) {
    maxLength.value = props.maxLength
  }

  if (data) {
    // 分离固定语言和自定义语言
    const { en, tr, ar, ru, ...customData } = data || {}

    formData.value = {
      en: en || '',
      tr: tr || '',
      ar: ar || '',
      ru: ru || ''
    }

    // 处理自定义语言
    customLanguages.value = Object.entries(customData)
      .filter(([_, value]) => value !== undefined)
      .map(([code, content], index) => ({
        id: `${Date.now()}_${index}`,
        code: code.toUpperCase(),
        content: content as string
      }))
  } else {
    formData.value = {
      en: '',
      tr: '',
      ar: '',
      ru: ''
    }
    customLanguages.value = []
  }
}

// 关闭Modal
const close = () => {
  resetForm()
  formData.value = {
    en: '',
    tr: '',
    ar: '',
    ru: ''
  }
  customLanguages.value = []
  currentFieldType.value = undefined
  visible.value = false
}

// 添加自定义语言项
const addCustomLanguage = () => {
  customLanguages.value.push({
    id: `${Date.now()}_${customLanguages.value.length}`,
    code: '',
    content: ''
  })
}

// 删除自定义语言项
const removeCustomLanguage = (index: number) => {
  customLanguages.value.splice(index, 1)
}

// 确认操作
const handleConfirm = async () => {
  try {
    loading.value = true
    await formRef.value?.validate()

    // 合并固定语言和自定义语言数据
    const result: I18nData = {
      en: formData.value.en,
      tr: formData.value.tr,
      ar: formData.value.ar,
      ru: formData.value.ru
    }

    // 添加自定义语言数据
    customLanguages.value.forEach(item => {
      if (item.code && item.content) {
        result[item.code.toLowerCase()] = item.content
      }
    })
    emits('confirm', result, currentFieldType.value)
    close()
  } catch (error) {
    console.error('[i18n failed]', error)
  } finally {
    loading.value = false
  }
}

// 取消操作
const handleCancel = () => {
  close()
  emits('cancel')
}

// 监听自定义语言变化，动态更新表单验证
watch(
  customLanguages,
  () => {
    // 触发表单重新验证
    formRef.value?.clearValidate()
  },
  { deep: true }
)

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="600px"
    :title="$t('dressUp.list.modal.title.i18n')"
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
      <!-- 固定语言字段 -->
      <el-form-item
        :label="$t('dressUp.list.modal.i18nModal.labels.turkish')"
        prop="tr"
        :required="requiredLanguageSet.has('tr')"
      >
        <el-input
          v-model="formData.tr"
          :placeholder="
            $t('dressUp.list.modal.i18nModal.placeholders.enterTurkish')
          "
          :maxlength="maxLength"
          show-word-limit
        />
      </el-form-item>

      <el-form-item
        :label="$t('dressUp.list.modal.i18nModal.labels.arabic')"
        prop="ar"
        :required="requiredLanguageSet.has('ar')"
      >
        <el-input
          v-model="formData.ar"
          :placeholder="
            $t('dressUp.list.modal.i18nModal.placeholders.enterArabic')
          "
          :maxlength="maxLength"
          show-word-limit
        />
      </el-form-item>

      <el-form-item
        :label="$t('dressUp.list.modal.i18nModal.labels.english')"
        prop="en"
        :required="requiredLanguageSet.has('en')"
      >
        <el-input
          v-model="formData.en"
          :placeholder="
            $t('dressUp.list.modal.i18nModal.placeholders.enterEnglish')
          "
          :maxlength="maxLength"
          show-word-limit
        />
      </el-form-item>

      <el-form-item
        :label="$t('dressUp.list.modal.i18nModal.labels.russian')"
        prop="ru"
        :required="requiredLanguageSet.has('ru')"
      >
        <el-input
          v-model="formData.ru"
          :placeholder="
            $t('dressUp.list.modal.i18nModal.placeholders.enterRussian')
          "
          :maxlength="maxLength"
          show-word-limit
        />
      </el-form-item>

      <!-- 自定义语言字段 -->
      <template
        v-for="(item, index) in customLanguages"
        :key="item.id"
      >
        <el-form-item
          :label="`${$t('dressUp.list.modal.i18nModal.labels.custom')}${index + 1}`"
          class="custom-language-item"
        >
          <div class="custom-language-row">
            <el-input
              v-model="item.code"
              :placeholder="
                $t(
                  'dressUp.list.modal.i18nModal.placeholders.enterLanguageCode'
                )
              "
              style="width: 150px"
              :prop="`custom_${item.id}_code`"
              maxlength="2"
              @input="item.code = item.code.toUpperCase()"
            />

            <el-input
              v-model="item.content"
              :placeholder="
                $t('dressUp.list.modal.i18nModal.placeholders.enterTranslation')
              "
              style="flex: 1"
              :prop="`custom_${item.id}_content`"
              :maxlength="maxLength"
              show-word-limit
            />

            <CustomButton
              type="danger"
              text
              @click="removeCustomLanguage(index)"
            >
              {{ $t('buttons.delete') }}
            </CustomButton>
          </div>
        </el-form-item>
      </template>

      <!-- 添加自定义项按钮 -->
      <el-form-item>
        <CustomButton
          type="primary"
          @click="addCustomLanguage"
        >
          {{ $t('dressUp.list.modal.buttons.addCustomLanguage') }}
        </CustomButton>
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        type="info"
        @click="handleCancel"
      >
        {{ $t('buttons.close') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ $t('buttons.confirm') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.custom-language-item {
  :deep(.el-form-item__content) {
    flex-direction: column;
    align-items: stretch;
  }
}

.custom-language-row {
  display: flex;
  gap: 12px;
  align-items: center;
  width: 100%;
}
</style>
