<script setup lang="ts">
import * as XLSX from 'xlsx'
import type { UploadFile } from 'element-plus'
import { checkLength } from '@/api/activityConfig/pushList'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

// 定义 props
const props = defineProps<{
  type?: 'title' | 'content'
}>()

const isShow = ref(false)
const emit = defineEmits(['save'])
const uploadKey = ref(0)

const defaults = () => ({
  en: '',
  tr: '',
  ar: '',
  ru: '',
  default: ''
})

const form = ref(defaults())

// 存储长度信息的对象
const lengthInfo = ref({
  default: { currentLength: 0, maxLength: 0 },
  en: { currentLength: 0, maxLength: 0 },
  ar: { currentLength: 0, maxLength: 0 },
  tr: { currentLength: 0, maxLength: 0 },
  ru: { currentLength: 0, maxLength: 0 }
})

// 初始化所有字段的长度检查
const initializeLengthCheck = async () => {
  await Promise.all([
    checkContentLength(form.value.default, 'default'),
    checkContentLength(form.value.en, 'en'),
    checkContentLength(form.value.ar, 'ar'),
    checkContentLength(form.value.tr, 'tr'),
    checkContentLength(form.value.ru, 'ru')
  ])
}

const show = async () => {
  isShow.value = true
  // 弹窗打开时初始化长度检查
  await initializeLengthCheck()
}

const getValue = () => form.value

const parse = async data => {
  try {
    let parsedData = data

    // 如果传入的是字符串，尝试解析JSON
    if (typeof data === 'string') {
      parsedData = JSON.parse(data)
    }

    // 将解析后的数据填充到表单中
    form.value = {
      default: parsedData.default || '',
      en: parsedData.en || '',
      ar: parsedData.ar || '',
      tr: parsedData.tr || '',
      ru: parsedData.ru || ''
    }

    // 数据解析后初始化长度检查
    await initializeLengthCheck()
  } catch (error) {
    console.error('解析多语言数据失败:', error)
    // 如果解析失败，使用默认值
    form.value = {
      default: '',
      en: '',
      ar: '',
      tr: '',
      ru: ''
    }
    // 即使解析失败也要初始化长度检查
    await initializeLengthCheck()
  }
}

const downloadTemplate = () => {
  const templateUrl = 'https://img.kitichat.com/20250825/17561227382083148.xlsx'

  window.open(templateUrl, '_blank')
}

/**
 * 文件选择回调
 */
const handleFileChange = (file: UploadFile) => {
  if (!file.raw) {
    message(t('pushList.fileUploadTips.noContent'), { type: 'error' })
    return
  }

  const reader = new FileReader()

  reader.onload = async e => {
    try {
      const data = new Uint8Array(e.target.result as ArrayBuffer)
      const workbook = XLSX.read(data, { type: 'array' })
      const sheetName = workbook.SheetNames[0]

      if (!sheetName) {
        message(t('pushList.fileUploadTips.noSheet'), { type: 'error' })
        return
      }

      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1 })

      if (jsonData.length < 2) {
        message(t('pushList.fileUploadTips.contentInsufficient'), {
          type: 'error'
        })
        return
      }

      const obj: any = {}

      for (let i = 1; i < jsonData.length; i++) {
        const row = jsonData[i]

        if (!row || row.length < 2) {
          continue
        }

        const key = String(row[0]).trim()
        const value = String(row[1]).trim()

        if (key) {
          obj[key] = value
        }
      }
      form.value = obj

      // 文件上传成功后初始化长度检查
      await initializeLengthCheck()

      // 更新 uploadKey 以确保下次可以选择相同文件
      uploadKey.value++
    } catch (err) {
      console.error(err)
      message(t('pushList.fileUploadTips.parseFailed'), { type: 'error' })
      // 即使出错也要更新 uploadKey
      uploadKey.value++
    }
  }

  reader.onerror = () => {
    message(t('pushList.fileUploadTips.readFailed'), { type: 'error' })
    // 读取失败也要更新 uploadKey
    uploadKey.value++
  }
  reader.readAsArrayBuffer(file.raw)
}

const handleSave = () => {
  emit('save', form.value)
  isShow.value = false
}

const resetForm = () => {
  form.value = defaults()
  uploadKey.value++
  // 清空长度信息
  lengthInfo.value = {
    default: { currentLength: 0, maxLength: 0 },
    en: { currentLength: 0, maxLength: 0 },
    ar: { currentLength: 0, maxLength: 0 },
    tr: { currentLength: 0, maxLength: 0 },
    ru: { currentLength: 0, maxLength: 0 }
  }
}

// 智能截断函数，使用二分查找来截断文本到合适长度
const truncateToMaxLength = async (
  text: string,
  maxLength: number,
  type: 'title' | 'content'
): Promise<string> => {
  if (!text || maxLength <= 0) {
    return text
  }

  let left = 0
  let right = text.length
  let result = text

  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    const substring = text.substring(0, mid)

    try {
      const response = await checkLength({
        text: substring,
        type: type
      })

      if (response.success && response.result) {
        const currentLength = response.result.currentLength

        if (currentLength <= maxLength) {
          result = substring
          left = mid + 1
        } else {
          right = mid - 1
        }
      } else {
        break
      }
    } catch (error) {
      console.error('截断过程中检查长度失败:', error)
      break
    }
  }

  return result
}

// 检查内容长度的函数
const checkContentLength = async (
  content: string,
  field: 'default' | 'en' | 'ar' | 'tr' | 'ru'
) => {
  if (!content || content.trim() === '') {
    lengthInfo.value[field] = { currentLength: 0, maxLength: 0 }
    return
  }

  try {
    const response = await checkLength({
      text: content.trim(),
      type: props.type || 'content'
    })

    if (response.success && response.result) {
      lengthInfo.value[field] = {
        currentLength: response.result.currentLength,
        maxLength: response.result.maxLength
      }
    }
  } catch (error) {
    console.error('检查长度失败:', error)
  }
}

// 各语言字段的输入处理函数
// 通用的输入处理函数
const handleLanguageInput = async (
  value: string,
  language: 'default' | 'en' | 'ar' | 'tr' | 'ru'
) => {
  if (!value || value.trim() === '') {
    lengthInfo.value[language] = { currentLength: 0, maxLength: 0 }
    return
  }

  try {
    const response = await checkLength({
      text: value.trim(),
      type: props.type || 'content'
    })

    if (response.success && response.result) {
      const { currentLength, maxLength } = response.result

      lengthInfo.value[language] = { currentLength, maxLength }

      // 如果超出最大长度，进行智能截断
      if (currentLength > maxLength && maxLength > 0) {
        const truncatedText = await truncateToMaxLength(
          value.trim(),
          maxLength,
          props.type || 'content'
        )

        form.value[language] = truncatedText

        // 重新获取截断后的长度信息
        const truncatedResponse = await checkLength({
          text: truncatedText,
          type: props.type || 'content'
        })

        if (truncatedResponse.success && truncatedResponse.result) {
          lengthInfo.value[language] = {
            currentLength: truncatedResponse.result.currentLength,
            maxLength: truncatedResponse.result.maxLength
          }
        }

        if (props.type === 'content') {
          message(t('pushList.contentTruncated', { maxLength }), {
            type: 'warning'
          })
        } else {
          message(t('pushList.titleTruncated', { maxLength }), {
            type: 'warning'
          })
        }
      }
    }
  } catch (error) {
    console.error(`检查${language}字段长度失败:`, error)
  }
}

// 各语言的输入处理函数
const handleDefaultInput = (value: string) =>
  handleLanguageInput(value, 'default')

const handleEnInput = (value: string) => handleLanguageInput(value, 'en')
const handleArInput = (value: string) => handleLanguageInput(value, 'ar')
const handleTrInput = (value: string) => handleLanguageInput(value, 'tr')
const handleRuInput = (value: string) => handleLanguageInput(value, 'ru')

const handleClose = () => {
  resetForm()
  isShow.value = false
}

defineExpose({
  show,
  getValue,
  parse
})
</script>

<template>
  <el-dialog
    v-model="isShow"
    :title="t('pushList.multiLanguage')"
    width="600px"
    append-to-body
    :close-on-click-modal="false"
    @close="isShow = false"
  >
    <el-space style="margin-bottom: 20px; margin-left: 288px">
      <el-button
        type="primary"
        @click="downloadTemplate"
      >
        {{ t('pushList.templateDownload') }}
      </el-button>

      <el-upload
        :key="uploadKey"
        action=""
        :auto-upload="false"
        :limit="1"
        accept=".xlsx,.xls,.csv"
        :on-change="handleFileChange"
        :show-file-list="false"
        :before-upload="() => false"
      >
        <el-button> {{ t('pushList.uploadFile') }} </el-button>
      </el-upload>
    </el-space>

    <el-form
      :model="form"
      label-width="100px"
    >
      <el-form-item
        label="default"
        class="lang-default"
      >
        <div style="position: relative; display: inline-block; width: 100%">
          <el-input
            v-model="form.default"
            :placeholder="t('pushList.languageModal.placeholder.default')"
            @input="handleDefaultInput"
          />

          <div
            v-if="lengthInfo.default.maxLength > 0"
            class="length-display"
          >
            {{ lengthInfo.default.currentLength }}/{{
              lengthInfo.default.maxLength
            }}
          </div>
        </div>
      </el-form-item>

      <el-form-item :label="t('pushList.languageModal.label.ar')">
        <div style="position: relative; display: inline-block; width: 100%">
          <el-input
            v-model="form.ar"
            :placeholder="t('pushList.languageModal.placeholder.ar')"
            @input="handleArInput"
          />

          <div
            v-if="lengthInfo.ar.maxLength > 0"
            class="length-display"
          >
            {{ lengthInfo.ar.currentLength }}/{{ lengthInfo.ar.maxLength }}
          </div>
        </div>
      </el-form-item>

      <el-form-item :label="t('pushList.languageModal.label.tr')">
        <div style="position: relative; display: inline-block; width: 100%">
          <el-input
            v-model="form.tr"
            :placeholder="t('pushList.languageModal.placeholder.tr')"
            @input="handleTrInput"
          />

          <div
            v-if="lengthInfo.tr.maxLength > 0"
            class="length-display"
          >
            {{ lengthInfo.tr.currentLength }}/{{ lengthInfo.tr.maxLength }}
          </div>
        </div>
      </el-form-item>

      <el-form-item :label="t('pushList.languageModal.label.en')">
        <div style="position: relative; display: inline-block; width: 100%">
          <el-input
            v-model="form.en"
            :placeholder="t('pushList.languageModal.placeholder.en')"
            @input="handleEnInput"
          />

          <div
            v-if="lengthInfo.en.maxLength > 0"
            class="length-display"
          >
            {{ lengthInfo.en.currentLength }}/{{ lengthInfo.en.maxLength }}
          </div>
        </div>
      </el-form-item>

      <el-form-item :label="t('pushList.languageModal.label.ru')">
        <div style="position: relative; display: inline-block; width: 100%">
          <el-input
            v-model="form.ru"
            :placeholder="t('pushList.languageModal.placeholder.ru')"
            @input="handleRuInput"
          />

          <div
            v-if="lengthInfo.ru.maxLength > 0"
            class="length-display"
          >
            {{ lengthInfo.ru.currentLength }}/{{ lengthInfo.ru.maxLength }}
          </div>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="handleClose"
      >
        {{ t('buttons.close') }}
      </el-button>

      <el-button
        type="primary"
        @click="handleSave"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.length-display {
  position: absolute;
  right: 10px;
  bottom: 0;
  padding: 2px 4px;
  font-size: 12px;
  color: #999;
  pointer-events: none;
  border-radius: 3px;
}
</style>
