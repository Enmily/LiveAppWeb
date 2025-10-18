<script setup lang="ts">
import { addPush, checkLength, editPush } from '@/api/activityConfig/pushList'
import { computed, nextTick, ref, watch } from 'vue'
import CountryCascader from '@/components/common/CountryCascader.vue'
import ImageUpload from '@/components/common/ImageUpload.vue'
import LanguageModal from './LanguageModal.vue'
import { PushOperationType } from '../types'
import { countryOptions } from '../pageConfig'
import { debounce } from '@pureadmin/utils'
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

// 根据当前编辑字段确定 type
const currentFieldType = computed(() =>
  currentEditField.value === 'pushTitle' ? 'title' : 'content'
)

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

// 存储长度信息的对象
const lengthInfo = ref({
  pushTitle: { currentLength: 0, maxLength: 0 },
  pushContent: { currentLength: 0, maxLength: 0 }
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
  // 清空长度信息
  lengthInfo.value = {
    pushTitle: { currentLength: 0, maxLength: 0 },
    pushContent: { currentLength: 0, maxLength: 0 }
  }
}

// 自定义字符长度统计函数（通过接口调用统计）
const getCustomLength = async (str: string, type: 'title' | 'content') => {
  if (!str) {
    return 0
  }

  try {
    const response = await checkLength({
      text: str.trim(),
      type: type
    })

    if (response.success && response.result) {
      return response.result.currentLength
    }

    return 0
  } catch (error) {
    console.error('获取字符长度失败:', error)
    return 0
  }
}

// 智能截断函数 - 通过二分查找找到合适的截断位置
const truncateToMaxLength = async (
  text: string,
  field: 'title' | 'content',
  maxLength: number
): Promise<string> => {
  if (!text) {
    return text
  }

  let left = 0
  let right = text.length
  let result = text

  // 二分查找最大可用长度
  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    const substring = text.substring(0, mid)
    const length = await getCustomLength(substring, field)

    if (length <= maxLength) {
      result = substring
      left = mid + 1
    } else {
      right = mid - 1
    }
  }

  return result
}

// 处理pushTitle输入
const handleTitleInput = async (value: string) => {
  if (!value || value.trim() === '') {
    lengthInfo.value.pushTitle.currentLength = 0
    return
  }

  const maxLength = lengthInfo.value.pushTitle.maxLength

  if (maxLength > 0) {
    const currentLength = await getCustomLength(value, 'title')

    if (currentLength > maxLength) {
      // 自动截断到合适长度
      const truncatedValue = await truncateToMaxLength(
        value,
        'title',
        maxLength
      )

      formModel.value.pushTitle = truncatedValue

      // 更新长度显示
      lengthInfo.value.pushTitle.currentLength = await getCustomLength(
        truncatedValue,
        'title'
      )

      // 提示用户
      message(t('pushList.titleTruncated', { maxLength }), {
        type: 'warning'
      })
      return
    }

    // 更新显示的当前长度
    lengthInfo.value.pushTitle.currentLength = currentLength
  } else {
    // 如果没有长度限制，仍然更新显示
    const currentLength = await getCustomLength(value, 'title')

    lengthInfo.value.pushTitle.currentLength = currentLength
  }
}

// 处理pushContent输入
const handleContentInput = async (value: string) => {
  if (!value || value.trim() === '') {
    lengthInfo.value.pushContent.currentLength = 0
    return
  }

  const maxLength = lengthInfo.value.pushContent.maxLength

  if (maxLength > 0) {
    const currentLength = await getCustomLength(value, 'content')

    if (currentLength > maxLength) {
      // 自动截断到合适长度
      const truncatedValue = await truncateToMaxLength(
        value,
        'content',
        maxLength
      )

      formModel.value.pushContent = truncatedValue

      // 更新长度显示
      lengthInfo.value.pushContent.currentLength = await getCustomLength(
        truncatedValue,
        'content'
      )

      // 提示用户
      message(t('pushList.contentTruncated', { maxLength }), {
        type: 'warning'
      })
      return
    }

    // 更新显示的当前长度
    lengthInfo.value.pushContent.currentLength = currentLength
  } else {
    // 如果没有长度限制，仍然更新显示
    const currentLength = await getCustomLength(value, 'content')

    lengthInfo.value.pushContent.currentLength = currentLength
  }
}

// 检查内容长度的函数
const checkContentLength = async (
  content: string,
  field: 'pushTitle' | 'pushContent'
) => {
  if (!content || content.trim() === '') {
    lengthInfo.value[field] = { currentLength: 0, maxLength: 0 }
    return
  }

  try {
    // 先调用接口获取最大长度限制
    const response = await checkLength({
      text: content.trim(),
      type: field === 'pushTitle' ? 'title' : 'content'
    })

    if (response.success && response.result) {
      // 使用自定义长度统计
      const customCurrentLength = await getCustomLength(
        content.trim(),
        field === 'pushTitle' ? 'title' : 'content'
      )

      lengthInfo.value[field] = {
        currentLength: customCurrentLength,
        maxLength: response.result.maxLength
      }
    }
  } catch (error) {
    console.error('检查长度失败:', error)
  }
}

// 创建防抖版本的长度检查函数
const debouncedCheckTitleLength: any = debounce(
  (content: string) => checkContentLength(content, 'pushTitle'),
  100
)

const debouncedCheckContentLength: any = debounce(
  (content: string) => checkContentLength(content, 'pushContent'),
  100
)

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

    // 多语言处理 - 优先检查表单值是否已更改
    // pushTitle处理
    if (formModel.value.pushTitle && formModel.value.pushTitle.trim()) {
      // 检查表单值是否与multiLanguageData中的default值不同
      const isFormChanged =
        !multiLanguageData.value.pushTitle ||
        formModel.value.pushTitle !== multiLanguageData.value.pushTitle.default

      if (isFormChanged) {
        // 表单值已更改，使用表单新值
        submitData.pushTitle = JSON.stringify({
          default: formModel.value.pushTitle,
          en: '',
          ar: '',
          tr: ''
        })
      } else if (multiLanguageData.value.pushTitle) {
        // 表单值未更改，使用原有多语言数据
        submitData.pushTitle = JSON.stringify(multiLanguageData.value.pushTitle)
      }
    } else if (multiLanguageData.value.pushTitle) {
      submitData.pushTitle = JSON.stringify(multiLanguageData.value.pushTitle)
    }

    // pushContent处理
    if (formModel.value.pushContent && formModel.value.pushContent.trim()) {
      // 检查表单值是否与multiLanguageData中的default值不同
      const isFormChanged =
        !multiLanguageData.value.pushContent ||
        formModel.value.pushContent !==
          multiLanguageData.value.pushContent.default

      if (isFormChanged) {
        // 表单值已更改，使用表单新值
        submitData.pushContent = JSON.stringify({
          default: formModel.value.pushContent,
          en: '',
          ar: '',
          tr: ''
        })
      } else if (multiLanguageData.value.pushContent) {
        // 表单值未更改，使用原有多语言数据
        submitData.pushContent = JSON.stringify(
          multiLanguageData.value.pushContent
        )
      }
    } else if (multiLanguageData.value.pushContent) {
      submitData.pushContent = JSON.stringify(
        multiLanguageData.value.pushContent
      )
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

  // 准备要传递给 LanguageModal 的数据
  let dataToPass = null

  if (multiLanguageData.value[fieldName]) {
    // 如果已经编辑过多语言数据，使用当前的数据作为基础
    dataToPass = { ...multiLanguageData.value[fieldName] }

    // 但是如果当前表单字段有新值，更新默认值
    if (
      formModel.value[fieldName] &&
      formModel.value[fieldName] !== dataToPass.default
    ) {
      dataToPass.default = formModel.value[fieldName]
    }
  } else if (formModel.value[fieldName]) {
    // 如果当前表单字段有值，使用当前表单的值作为默认值
    dataToPass = { default: formModel.value[fieldName] }
  } else if (props.isEdit && recordVal.value[fieldName]) {
    // 如果是编辑模式且有原始数据，使用原始数据
    dataToPass = recordVal.value[fieldName]
  }

  if (dataToPass) {
    languageModalRef.value.parse(dataToPass)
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

// 监听表单字段变化，实时检查长度
watch(
  () => formModel.value.pushTitle,
  newValue => {
    if (newValue !== undefined) {
      debouncedCheckTitleLength(newValue || '')
    }
  },
  { immediate: true }
)

watch(
  () => formModel.value.pushContent,
  newValue => {
    if (newValue !== undefined) {
      debouncedCheckContentLength(newValue || '')
    }
  },
  { immediate: true }
)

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
          <div style="position: relative; display: inline-block; width: 70%">
            <el-input
              v-model="formModel.pushTitle"
              style="width: 100%"
              @input="handleTitleInput"
            />

            <div
              v-if="lengthInfo.pushTitle.maxLength > 0"
              class="length-display"
            >
              {{ lengthInfo.pushTitle.currentLength }}/{{
                lengthInfo.pushTitle.maxLength
              }}
            </div>
          </div>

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
          <div style="position: relative; display: inline-block; width: 70%">
            <el-input
              v-model="formModel.pushContent"
              style="width: 100%"
              type="textarea"
              @input="handleContentInput"
            />

            <div
              v-if="lengthInfo.pushContent.maxLength > 0"
              class="length-display"
            >
              {{ lengthInfo.pushContent.currentLength }}/{{
                lengthInfo.pushContent.maxLength
              }}
            </div>
          </div>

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
      :type="currentFieldType"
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

.length-display {
  position: absolute;
  right: 10px;
  bottom: 0;
  padding: 2px 4px;
  font-size: 12px;
  color: #909399;
  pointer-events: none;
  border-radius: 2px;
}
</style>
