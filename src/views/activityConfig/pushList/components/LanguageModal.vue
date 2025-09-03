<script setup lang="ts">
import * as XLSX from 'xlsx'
import type { UploadFile } from 'element-plus'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const isShow = ref(false)
const emit = defineEmits(['save'])
const uploadKey = ref(0)

const defaults = () => ({
  en: '',
  tr: '',
  ar: '',
  default: ''
})

const form = ref(defaults())

const show = () => {
  isShow.value = true
}

const getValue = () => form.value

const parse = data => {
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
      tr: parsedData.tr || ''
    }
  } catch (error) {
    console.error('解析多语言数据失败:', error)
    // 如果解析失败，使用默认值
    form.value = {
      default: '',
      en: '',
      ar: '',
      tr: ''
    }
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

  reader.onload = e => {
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
}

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
    width="520px"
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
        <el-input
          v-model="form.default"
          :placeholder="t('pushList.languageModal.placeholder.default')"
        />
      </el-form-item>

      <el-form-item :label="t('pushList.languageModal.label.ar')">
        <el-input
          v-model="form.ar"
          :placeholder="t('pushList.languageModal.placeholder.ar')"
        />
      </el-form-item>

      <el-form-item :label="t('pushList.languageModal.label.tr')">
        <el-input
          v-model="form.tr"
          :placeholder="t('pushList.languageModal.placeholder.tr')"
        />
      </el-form-item>

      <el-form-item :label="t('pushList.languageModal.label.en')">
        <el-input
          v-model="form.en"
          :placeholder="t('pushList.languageModal.placeholder.en')"
        />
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
