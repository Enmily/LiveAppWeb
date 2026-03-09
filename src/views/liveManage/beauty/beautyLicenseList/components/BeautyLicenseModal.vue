<script setup lang="ts">
import type { UploadInstance, UploadRawFile } from 'element-plus'
import {
  addLicenseApi,
  editLicenseApi
} from '@/api/liveManage/beautyLicenseList'
import { computed, nextTick, ref } from 'vue'
import { formLicenseParamsType } from '../types'
import { genFileId } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const isEdit = ref(false)
const visible = ref(false)
const formRef = ref<ElFormInstance>()
const confirmLoading = ref(false)
const upload = ref<UploadInstance>()

const formModel = ref<formLicenseParamsType>({
  remark: '',
  fileUrl: []
})

const formRules: ElFormRules = {
  name: [
    {
      required: true,
      message: t('beautyLicenseList.formRulesTips.name')
    }
  ],
  platform: [
    {
      required: true,
      message: t('beautyLicenseList.formRulesTips.platform')
    }
  ],
  type: [
    {
      required: true,
      message: t('beautyLicenseList.formRulesTips.type')
    }
  ]
}

const getFileName = path => {
  if (!path) {
    return ''
  }

  // 处理 URL 格式，移除查询参数和锚点
  let cleanPath = path.split('?')[0].split('#')[0]

  // 处理反斜杠，转换为正斜杠
  if (cleanPath.lastIndexOf('\\') >= 0) {
    let reg = new RegExp('\\\\', 'g')

    cleanPath = cleanPath.replace(reg, '/')
  }

  // 提取最后一个斜杠后的文件名
  return cleanPath.substring(cleanPath.lastIndexOf('/') + 1)
}

const addLicense = () => {
  reset()
  visible.value = true
  isEdit.value = false
}

const editLicense = row => {
  reset()
  visible.value = true
  isEdit.value = true
  nextTick(() => {
    // 仅保留编辑需要的字段，避免把冗余字段（如 enabled）带入提交参数
    formModel.value = {
      id: row.id,
      name: row.name,
      platform: row.platform,
      type: row.type,
      remark: row.remark,
      useFlag: row.useFlag === 1,
      fileUrl:
        row.fileUrl && Array.isArray(row.fileUrl)
          ? [...row.fileUrl]
          : row.fileUrl
            ? [
                {
                  url: row.fileUrl,
                  name: getFileName(row.fileUrl)
                }
              ]
            : []
    }
  })
}

const props = defineProps<{
  fetchData: () => void
}>()

const reset = () => {
  formRef.value?.resetFields()
  formModel.value = {
    remark: '',
    fileUrl: []
  }
}

const close = () => {
  reset()
  visible.value = false
}

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }
  confirmLoading.value = true
  try {
    const params = {
      id: formModel.value.id,
      name: formModel.value.name,
      platform: formModel.value.platform,
      type: formModel.value.type,
      remark: formModel.value.remark,
      useFlag: formModel.value.useFlag ? 1 : 0,
      fileUrl: formModel.value.fileUrl.length
        ? formModel.value.fileUrl[0].url
        : ''
    }
    const res = isEdit.value
      ? await editLicenseApi(params)
      : await addLicenseApi(params)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      await props.fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

const title = computed(
  () => `${isEdit.value ? t('buttons.edit') : t('buttons.add')}`
)

const platformOption = [
  {
    label: t('beautyLicenseList.platformOption.common'),
    value: '0'
  },
  {
    label: 'Android',
    value: '1'
  },
  {
    label: 'IOS',
    value: '2'
  }
]

const typeOption = [
  {
    label: 'Licence',
    value: 0
  },
  {
    label: t('beautyLicenseList.typeOption.model'),
    value: 1
  }
]

const getCookies = () => {
  const cookies = {}

  if (typeof document !== 'undefined') {
    document.cookie.split(';').forEach(cookie => {
      const [name, value] = cookie.split('=').map(c => c.trim())

      cookies[name] = decodeURIComponent(value)
    })
  }
  return cookies
}

const getTokenFromCookies = () => {
  try {
    const authToken = getCookies()['authorized-token']

    if (!authToken) {
      return ''
    }
    return JSON.parse(authToken).token || ''
  } catch (e) {
    console.error('解析 token 失败:', e)
    return ''
  }
}

const tokenHeader = ref({
  TOKEN: getTokenFromCookies()
})

const handleLicenseUrl = res => {
  formModel.value.fileUrl = [
    {
      name: getFileName(res.message),
      url: res.message
    }
  ]
}

const handleRemove = () => {
  formModel.value.fileUrl = []
}

const handleExceed = files => {
  upload.value!.clearFiles()
  const file = files[0] as UploadRawFile

  file.uid = genFileId()
  upload.value!.handleStart(file)
}

defineExpose({ addLicense, editLicense })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="900"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="200px"
    >
      <el-form-item
        prop="name"
        :label="t('beautyLicenseList.name')"
      >
        <el-input
          v-model="formModel.name"
          :placeholder="t('beautyLicenseList.formRulesTips.name')"
        />
      </el-form-item>

      <el-form-item
        :label="t('beautyLicenseList.platform')"
        prop="platform"
      >
        <el-select
          v-model="formModel.platform"
          clearable
        >
          <el-option
            v-for="item in platformOption"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('beautyLicenseList.type')"
        prop="type"
      >
        <el-select
          v-model="formModel.type"
          clearable
        >
          <el-option
            v-for="item in typeOption"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item :label="t('beautyLicenseList.isEnabled')">
        <el-switch v-model="formModel.useFlag" />
      </el-form-item>

      <el-form-item
        :label="t('beautyLicenseList.licenseFile')"
        prop="packageUrl"
      >
        <el-upload
          ref="upload"
          action="/kiti-newadmin/zhongben-admin/sys/common/uploadAli"
          :data="{ biz: 'temp' }"
          :headers="tokenHeader"
          :limit="1"
          :file-list="formModel.fileUrl"
          :on-exceed="handleExceed"
          :on-success="handleLicenseUrl"
          :on-remove="handleRemove"
        >
          <template #trigger>
            <el-button type="primary">
              {{ t('beautyLicenseList.clickUpload') }}
            </el-button>
          </template>
        </el-upload>
      </el-form-item>

      <el-form-item
        :label="t('common.remark')"
        prop="remark"
      >
        <el-input
          v-model="formModel.remark"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="close"
      >
        {{ t('buttons.close') }}
      </el-button>

      <el-button
        type="primary"
        :loading="confirmLoading"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
