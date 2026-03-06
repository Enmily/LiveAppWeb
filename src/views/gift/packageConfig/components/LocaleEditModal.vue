<script setup lang="ts">
import { ref } from 'vue'

import type { FormInstance } from 'element-plus'
import { ILocale } from '../type'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({ name: 'LocaleEditModal' })

const emit = defineEmits<{
  (e: 'save', payload: ILocale): void
}>()

const isShow = ref(false)
const formRef = ref<FormInstance>()

// 通过 show 传入，默认值如下
const dialogTitle = ref<string>(t('gift.packageConfig.modal.title.i18n'))
const maxLen = ref<number>(20)

const initForm = () => ({
  en: '',
  tr: '',
  ar: '',
  cn: '',
  ru: ''
})
const LANG_LIST = ['tr', 'ar', 'cn', 'ru', 'en']
// 统一表单（固定语言）
const form = ref<ILocale>(initForm())

// 自定义项（左侧显示“自定义N”，右侧填写 key 与翻译值）
const customItems = ref<Array<{ key: string; value: string }>>([])

const reset = () => {
  form.value = initForm()
  customItems.value = []
}

// show 支持传入初始数据、标题与最大长度
type ShowConfig = {
  data?: ILocale
  title?: string
  maxLength?: number
}
const show = (config?: ShowConfig) => {
  reset()

  if (config?.data) {
    const nextForm: ILocale = initForm()
    const nextCustomItems: Array<{ key: string; value: string }> = []

    Object.entries(config.data).forEach(([key, value]) => {
      if (LANG_LIST.includes(key)) {
        nextForm[key] = value ?? ''
      } else {
        nextCustomItems.push({ key, value: value ?? '' })
      }
    })
    form.value = nextForm
    customItems.value = nextCustomItems
  }

  if (typeof config?.maxLength === 'number') {
    maxLen.value = config.maxLength
  }
  if (config?.title) {
    dialogTitle.value = config.title
  }

  isShow.value = true
}

const addCustom = () => {
  customItems.value = [...customItems.value, { key: '', value: '' }]
}

const handleCustomKeyInput = (index: number, newKey: string) => {
  const trimmed = newKey.trim()

  if (!trimmed) {
    message(t('gift.packageConfig.localeEditModal.validation.fieldEmpty'), {
      type: 'warning'
    })
    return
  }
  const exists =
    customItems.value.some((item, i) => i !== index && item.key === trimmed) ||
    LANG_LIST.includes(trimmed)

  if (exists) {
    message(t('gift.packageConfig.localeEditModal.validation.fieldExists'), {
      type: 'warning'
    })
    return
  }
  const next = [...customItems.value]

  next[index] = { ...next[index], key: trimmed }
  customItems.value = next
}

const removeCustom = (index: number) => {
  customItems.value = customItems.value.filter((_, i) => i !== index)
}

const buildResult = (): ILocale => {
  const result: ILocale = initForm()

  LANG_LIST.forEach(k => {
    const v = (form.value[k] ?? '').trim()

    if (v) {
      result[k] = v
    }
  })
  customItems.value.forEach(({ key, value }) => {
    const k = key?.trim()
    const v = value?.trim()

    if (k && v) {
      result[k] = v
    }
  })
  return result
}

const handleSave = () => {
  emit('save', buildResult())
  isShow.value = false
}

const handleClose = () => {
  isShow.value = false
}

defineExpose({ show, reset })
</script>

<template>
  <el-dialog
    v-model="isShow"
    :title="dialogTitle"
    width="600px"
    destroy-on-close
    :close-on-click-modal="false"
    class="LocaleEditModal"
  >
    <el-form
      ref="formRef"
      label-width="auto"
      class="pr-[8px]"
    >
      <el-form-item
        :label="t('gift.packageConfig.localeEditModal.labels.turkish')"
      >
        <el-input
          v-model="form.tr"
          :maxlength="maxLen"
          show-word-limit
          :placeholder="
            t('gift.packageConfig.localeEditModal.placeholders.enterTurkish')
          "
        />
      </el-form-item>

      <el-form-item
        :label="t('gift.packageConfig.localeEditModal.labels.arabic')"
      >
        <el-input
          v-model="form.ar"
          :maxlength="maxLen"
          show-word-limit
          :placeholder="
            t('gift.packageConfig.localeEditModal.placeholders.enterArabic')
          "
        />
      </el-form-item>

      <el-form-item
        :label="t('gift.packageConfig.localeEditModal.labels.chinese')"
      >
        <el-input
          v-model="form.cn"
          :maxlength="maxLen"
          show-word-limit
          :placeholder="
            t('gift.packageConfig.localeEditModal.placeholders.enterChinese')
          "
        />
      </el-form-item>

      <el-form-item
        :label="t('gift.packageConfig.localeEditModal.labels.russian')"
      >
        <el-input
          v-model="form.ru"
          :maxlength="maxLen"
          show-word-limit
          :placeholder="
            t('gift.packageConfig.localeEditModal.placeholders.enterRussian')
          "
        />
      </el-form-item>

      <el-form-item
        v-for="(item, idx) in customItems"
        :key="idx"
        :label="`${t('gift.packageConfig.localeEditModal.labels.customPrefix')}${idx + 1}`"
      >
        <div class="flex items-center gap-[8px] w-full">
          <el-input
            :model-value="item.key"
            :maxlength="20"
            class="w-[200px]"
            :placeholder="
              t(
                'gift.packageConfig.localeEditModal.placeholders.enterLanguageCode'
              )
            "
            @update:model-value="val => handleCustomKeyInput(idx, val)"
          />

          <el-input
            v-model="item.value"
            :maxlength="maxLen"
            show-word-limit
            class="flex-1"
            :placeholder="
              t(
                'gift.packageConfig.localeEditModal.placeholders.enterTranslation'
              )
            "
          />

          <el-button
            type="danger"
            plain
            @click="removeCustom(idx)"
          >
            {{ t('gift.packageConfig.localeEditModal.buttons.delete') }}
          </el-button>
        </div>
      </el-form-item>

      <el-button
        type="primary"
        plain
        @click="addCustom"
      >
        {{ t('gift.packageConfig.localeEditModal.buttons.addCustom') }}
      </el-button>
    </el-form>

    <template #footer>
      <el-button @click="handleClose">
        {{ t('gift.packageConfig.localeEditModal.buttons.close') }}
      </el-button>

      <el-button
        type="primary"
        @click="handleSave"
      >
        {{ t('gift.packageConfig.localeEditModal.buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
