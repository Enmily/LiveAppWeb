<script setup lang="ts">
import type { CustomLangItem, GiftNameItem } from '@/types/gift'
import { ref } from 'vue'

defineOptions({
  name: 'LanguageModal'
})

const isShow = ref(false)

const defaults = () => ({
  tr: '',
  ar: '',
  cn: '',
  ru: '',
  custom: [] as CustomLangItem[]
})
const form = ref(defaults())

const addCustom = () => {
  form.value.custom.push({ name: '', value: '' })
}
const removeCustom = (index: number) => {
  form.value.custom.splice(index, 1)
}
const parse = (
  origin: { language: string; translation: string }[] | undefined
) => {
  form.value = defaults()

  if (!origin) {
    return
  }

  for (const { language, translation } of origin) {
    const lang = language.toLowerCase()

    if (['en', 'tr', 'ar', 'cn', 'ru'].includes(lang)) {
      form.value[lang] = translation
      continue
    }

    form.value.custom.push({ name: language, value: translation })
  }
}
const show = () => {
  isShow.value = true
}
const getValue = (): GiftNameItem[] => {
  const values: GiftNameItem[] = []

  if (form.value.tr) {
    values.push({ language: 'TR', translation: form.value.tr })
  }
  if (form.value.ar) {
    values.push({ language: 'AR', translation: form.value.ar })
  }
  if (form.value.cn) {
    values.push({ language: 'CN', translation: form.value.cn })
  }
  if (form.value.ru) {
    values.push({ language: 'RU', translation: form.value.ru })
  }

  for (const { name, value } of form.value.custom) {
    if (name && value) {
      values.push({ language: name, translation: value })
    }
  }

  return values
}

defineExpose({
  show,
  parse,
  getValue
})
</script>

<template>
  <el-dialog
    v-model="isShow"
    class="gift-config-language-modal"
    title="多语言内容"
    width="520px"
    top="30vh"
    draggable
    append-to-body
    :close-on-click-modal="false"
    @close="isShow = false"
  >
    <el-form
      :model="form"
      label-width="100px"
    >
      <el-form-item
        label="土耳其语 TR"
        class="lang-tr"
      >
        <el-input
          v-model="form.tr"
          placeholder="请输入土耳其语内容"
          maxlength="20"
          show-word-limit
        />
      </el-form-item>

      <el-form-item
        label="阿拉伯语 AR"
        class="lang-ar"
      >
        <el-input
          v-model="form.ar"
          placeholder="请输入阿拉伯语内容"
          maxlength="20"
          show-word-limit
        />
      </el-form-item>

      <el-form-item
        label="简体中文 CN"
        class="lang-zh-cn"
      >
        <el-input
          v-model="form.cn"
          placeholder="请输入简体中文内容"
          maxlength="20"
          show-word-limit
        />
      </el-form-item>

      <el-form-item
        label="俄语 RU"
        class="lang-ru"
      >
        <el-input
          v-model="form.ru"
          placeholder="请输入俄语内容"
          maxlength="20"
          show-word-limit
        />
      </el-form-item>

      <template
        v-for="(item, idx) in form.custom"
        :key="idx"
      >
        <el-form-item
          :label="'自定义' + (idx + 1)"
          class="lang-custom"
        >
          <el-input
            v-model="item.name"
            class="lang-custom-name"
            style="width: 40%; margin-right: 5px"
            maxlength="20"
            placeholder="请输入字段(如 CN)"
          />

          <el-input
            v-model="item.value"
            class="lang-custom-value"
            style="width: 45%; margin-right: 5px"
            maxlength="20"
            placeholder="请输入翻译内容"
          />

          <el-button
            type="danger"
            size="small"
            @click="removeCustom(idx)"
          >
            删除
          </el-button>
        </el-form-item>
      </template>

      <el-form-item>
        <el-button
          type="primary"
          @click="addCustom"
        >
          新增自定义项
        </el-button>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="isShow = false"
      >
        关闭
      </el-button>

      <el-button
        type="primary"
        @click="isShow = false"
      >
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.gift-config-language-modal {
  .el-form-item {
    margin-bottom: 16px;
  }
}
</style>
