<script setup lang="ts">
import { addPush, editPush } from '@/api/activityConfig/pushList'
import { computed, nextTick, ref } from 'vue'
import CountryCascader from '@/components/common/CountryCascader.vue'
import ImageUpload from '@/components/common/ImageUpload.vue'
import LanguageModal from './LanguageModal.vue'
import { PushOperationType } from '../types'
import { countryOptions } from '../pageConfig'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()
const recordVal = ref({})
const { jumpTypeOptions } = getPageConfig()
const countries = ref<string[][]>([])
const languageModalRef = ref<typeof LanguageModal>()
const currentEditField = ref('')

const filterDefaults = () => ({
  pushTitle: '',
  pushContent: '',
  pushImage: '',
  packageUrl: [],
  jumpLink: '',
  jumpType: null,
  sendTime: null,
  sendCountry: null
})

const formModel = ref<PushOperationType>(filterDefaults())

// 存储多语言数据的对象
const multiLanguageData = ref({
  pushTitle: null,
  pushContent: null
})

const getFileName = path => {
  if (!path) {
    return ''
  }
  if (path.lastIndexOf('\\') >= 0) {
    let reg = new RegExp('\\\\', 'g')

    path = path.replace(reg, '/')
  }
  return path.substring(path.lastIndexOf('/') + 1)
}

// 将后端返回的最后一级值转换为完整的层级路径
const convertCountriesToCascaderFormat = (
  countryValues: string[]
): string[][] => {
  if (!countryValues || countryValues.length === 0) {
    return []
  }

  const result: string[][] = []

  countryValues.forEach(value => {
    // 如果是顶级选项（TR、OTHER、ALL），直接返回单级数组
    if (value === 'TR' || value === 'OTHER' || value === 'ALL') {
      result.push([value])
      return
    }

    // 查找该值属于哪个父级
    for (const parentOption of countryOptions) {
      if (parentOption.children) {
        const childOption = parentOption.children.find(
          child => child.value === value
        )

        if (childOption) {
          result.push([parentOption.value, childOption.value])
          break
        }
      }
    }
  })

  return result
}

const formRules = {
  pushTitle: [
    {
      required: true,
      message: t('pushList.pushOperateRule.pushTitle')
    }
  ],
  pushContent: [
    {
      required: true,
      message: t('pushList.pushOperateRule.pushContent')
    }
  ],
  sendTime: [
    {
      required: true,
      message: t('pushList.pushOperateRule.sendTime')
    }
  ],
  jumpType: [
    {
      required: true,
      message: t('pushList.pushOperateRule.jumpType')
    }
  ],
  jumpLink: [
    {
      validator: (rule, value, callback) => {
        if (
          (formModel.value.jumpType === 8 || formModel.value.jumpType === 51) &&
          (!value || value.trim() === '')
        ) {
          callback(new Error(t('pushList.pushOperateRule.jumpLink')))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ],
  sendCountry: [
    {
      required: true,
      message: t('pushList.pushOperateRule.sendCountry'),
      trigger: 'change'
    }
  ]
}

const props = defineProps<{
  isEdit: boolean
  handlePageList: () => void
}>()

const modalTitle = computed(() =>
  props.isEdit ? t('buttons.edit') : t('buttons.add')
)

const resetForm = () => {
  formRef.value?.resetFields()
  countries.value = []
  // 清空多语言数据
  multiLanguageData.value = {
    pushTitle: null,
    pushContent: null
  }
}

const handleEdit = record => {
  resetForm()
  visible.value = true
  nextTick(() => {
    // 保存原始数据的副本
    recordVal.value = { ...record }
    // 创建表单数据的副本并解析JSON字段
    formModel.value = { ...record }
    if (record.pushTitle) {
      try {
        const parsedTitle = JSON.parse(record.pushTitle)

        formModel.value.pushTitle = parsedTitle.default

        // 存储原始多语言数据
        multiLanguageData.value.pushTitle = parsedTitle
      } catch (error) {
        console.error('解析pushTitle失败:', error)
        formModel.value.pushTitle = record.pushTitle
      }
    }
    if (record.pushContent) {
      try {
        const parsedContent = JSON.parse(record.pushContent)

        formModel.value.pushContent = parsedContent.default

        // 存储原始多语言数据
        multiLanguageData.value.pushContent = parsedContent
      } catch (error) {
        console.error('解析pushContent失败:', error)
        formModel.value.pushContent = record.pushContent
      }
    }
    if (record.packageUrl) {
      formModel.value.packageUrl = [
        {
          name: getFileName(record.packageUrl),
          url: record.packageUrl
        }
      ]
    } else {
      formModel.value.packageUrl = []
    }

    // 处理countries字段，将后端返回的最后一级值转换为完整的层级路径
    if (record.sendCountry && Array.isArray(record.sendCountry)) {
      countries.value = convertCountriesToCascaderFormat(record.sendCountry)
    } else {
      countries.value = []
    }
  })
}

const handleAdd = () => {
  visible.value = true
  resetForm()
}

const handleCancel = () => {
  resetForm()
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
    // 准备提交数据，将 packageUrl 数组转换为字符串
    const submitData = {
      ...formModel.value,
      packageUrl:
        formModel.value.packageUrl.length > 0
          ? formModel.value.packageUrl[0].url
          : ''
    }

    // 多语言处理 - 检查是否有多语言数据需要stringify
    if (multiLanguageData.value.pushTitle) {
      submitData.pushTitle = JSON.stringify(multiLanguageData.value.pushTitle)
    } else if (formModel.value.pushTitle && formModel.value.pushTitle.trim()) {
      // 用户直接在表单填写内容，转换为多语言格式
      submitData.pushTitle = JSON.stringify({
        default: formModel.value.pushTitle,
        en: '',
        ar: '',
        tr: ''
      })
    }

    if (multiLanguageData.value.pushContent) {
      submitData.pushContent = JSON.stringify(
        multiLanguageData.value.pushContent
      )
    } else if (
      formModel.value.pushContent &&
      formModel.value.pushContent.trim()
    ) {
      // 用户直接在表单填写内容，转换为多语言格式
      submitData.pushContent = JSON.stringify({
        default: formModel.value.pushContent,
        en: '',
        ar: '',
        tr: ''
      })
    }

    const res = props.isEdit
      ? await editPush({ ...recordVal.value, ...submitData })
      : await addPush(submitData)

    if (res.success) {
      message(res.message, { type: 'success' })
      handleCancel()
      props.handlePageList()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error('API调用失败:', e)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

const handlePackageUrl = res => {
  formModel.value.packageUrl = [
    {
      name: getFileName(res.message),
      url: res.message
    }
  ]
}

const showLanguageModal = fieldName => {
  currentEditField.value = fieldName

  languageModalRef.value.show()

  // 优先使用当前已编辑的多语言数据，如果没有则使用原始数据
  if (multiLanguageData.value[fieldName]) {
    // 如果已经编辑过多语言数据，使用当前的数据
    languageModalRef.value.parse(multiLanguageData.value[fieldName])
  } else if (props.isEdit && recordVal.value[fieldName]) {
    // 如果是编辑模式且有原始数据，使用原始数据
    languageModalRef.value.parse(recordVal.value[fieldName])
  }
}

const handleLanguageSave = val => {
  if (currentEditField.value === 'pushTitle') {
    formModel.value.pushTitle = val?.default
    multiLanguageData.value.pushTitle = val
  } else if (currentEditField.value === 'pushContent') {
    formModel.value.pushContent = val?.default
    multiLanguageData.value.pushContent = val
  }
}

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

const handleRemove = (file, fileList) => {
  formModel.value.packageUrl = []
}

const handleDownloadTpl = () => {
  const url = 'https://img.kitichat.com/20250902/17567973514381824.txt'

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a')

      link.href = URL.createObjectURL(blob)
      link.download = '模板.txt'
      link.style.display = 'none'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(link.href)
    })
    .catch(() => {
      window.open(url, '_blank')
    })
}

defineExpose({ handleEdit, handleAdd })
</script>

<template>
  <div>
    <el-dialog
      v-model="visible"
      :title="modalTitle"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formModel"
        :rules="formRules"
        label-width="200"
      >
        <el-form-item
          :label="t('pushList.pushTitle')"
          prop="pushTitle"
        >
          <el-input
            v-model="formModel.pushTitle"
            style="width: 70%"
          />

          <el-button
            style="width: 25%; margin-left: 5%"
            type="primary"
            @click="showLanguageModal('pushTitle')"
          >
            {{ t('pushList.multiLanguage') }}
          </el-button>
        </el-form-item>

        <el-form-item
          :label="t('pushList.pushContent')"
          prop="pushContent"
        >
          <el-input
            v-model="formModel.pushContent"
            style="width: 70%"
            type="textarea"
          />

          <el-button
            style="width: 25%; margin-left: 5%"
            type="primary"
            @click="showLanguageModal('pushContent')"
          >
            {{ t('pushList.multiLanguage') }}
          </el-button>
        </el-form-item>

        <ImageUpload
          v-model="formModel.pushImage"
          :label="t('pushList.pushImage')"
          :headers="tokenHeader"
          action="/kiti-newadmin/zhongben-admin/sys/common/uploadAli"
          item-class="gift-config-modal-form-gift-img"
          prop="pushImage"
          :data="{ biz: 'temp' }"
        />

        <el-form-item
          :label="t('pushList.jumpPosition')"
          prop="jumpType"
        >
          <el-select v-model="formModel.jumpType">
            <el-option
              v-for="item in jumpTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          :class="{
            'required-field':
              formModel.jumpType === 8 || formModel.jumpType === 51
          }"
          :label="t('pushList.jumpUrl')"
          prop="jumpLink"
        >
          <el-input
            v-model="formModel.jumpLink"
            :placeholder="t('common.pleaseInput')"
          />
        </el-form-item>

        <el-form-item
          :label="t('pushList.publishCountry')"
          prop="sendCountry"
        >
          <CountryCascader
            v-model="countries"
            :label="''"
            item-style="width: 220px"
            :maxTags="1"
            :options="countryOptions"
            @change="(val: string[]) => (formModel.sendCountry = val)"
          />
        </el-form-item>

        <el-form-item
          :label="t('pushList.publishDate')"
          prop="sendTime"
        >
          <el-date-picker
            v-model="formModel.sendTime"
            :placeholder="t('pushList.pleaseSelect')"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item
          :label="t('pushList.publishUserPackage')"
          prop="packageUrl"
        >
          <el-upload
            action="/kiti-newadmin/zhongben-admin/sys/common/uploadAli"
            :data="{ biz: 'temp' }"
            :headers="tokenHeader"
            :class="{ 'no-upload-btn': formModel.packageUrl.length >= 1 }"
            accept=".txt"
            :limit="1"
            :file-list="formModel.packageUrl"
            :on-success="handlePackageUrl"
            :on-remove="handleRemove"
          >
            <template
              v-if="!formModel.packageUrl.length"
              #trigger
            >
              <el-button type="primary">
                {{ t('pushList.uploadFile') }}
              </el-button>
            </template>
          </el-upload>

          <el-button
            class="download-tpl-btn"
            @click="handleDownloadTpl"
          >
            {{ t('pushList.templateDownload') }}
          </el-button>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="info"
            @click="handleCancel"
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
        </div>
      </template>
    </el-dialog>

    <LanguageModal
      ref="languageModalRef"
      @save="handleLanguageSave"
    />
  </div>
</template>

<style scoped>
.no-upload-btn :deep(.el-upload-list) {
  margin-top: -32px;
}

.required-field :deep(.el-form-item__label)::before {
  margin-right: 4px;
  color: #f56c6c;
  content: '*';
}

.download-tpl-btn {
  margin-top: -10px;
  margin-left: 10px;
}
</style>
