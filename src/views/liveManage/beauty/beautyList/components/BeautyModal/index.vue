<script setup lang="ts">
import { Connection, SetUp, Setting, Upload } from '@element-plus/icons-vue'
import type { UploadInstance, UploadRawFile } from 'element-plus'
import {
  addBeautyApi,
  ajaxGetDictItems,
  editBeautyApi,
  getSelectTag
} from '@/api/liveManage/beautyList'
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { formatToken, getToken } from '@/utils/auth'
import { EditBeautyParamsType } from '../../types'
import { filterEmptyParams } from '@kiti/utils'
import { genFileId } from 'element-plus'
import { getFileName } from './utils'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const {
  typeOptions,
  platformOptions,
  intensityTypeOptions,
  kindOptions,
  resourceTypeOptions
} = getPageConfig()

const requiredLangList = [
  { value: 'en', text: t('beautyList.beautyListColumn.en') },
  { value: 'tr', text: t('beautyList.beautyListColumn.tr') },
  { value: 'ar', text: t('beautyList.beautyListColumn.ar') },
  { value: 'ru', text: t('beautyList.beautyListColumn.ru') }
]

const normalizeLangList = (langOptions = []) => {
  const langMap = new Map((langOptions || []).map(item => [item.value, item]))

  return requiredLangList.map(item => ({
    ...item,
    ...(langMap.get(item.value) || {})
  }))
}

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref()
const langList = ref<Record<string, any>>([])
const isEdit = ref(false)
const iconUpload = ref<UploadInstance>()
const fileUpload = ref<UploadInstance>()

const defaultValues = () => ({
  resourceId: null,
  sort: null,
  resourceSort: null,
  type: null,
  remark: null,
  fileList: [],
  useFlag: false,
  tabNameMap: {},
  resourceNameMap: {},
  fileIconList: [],
  resourceType: null,
  tagId: null,
  tagOptions: [],
  platform: null,
  keyValue: null,
  path: null,
  rValue: null,
  gValue: null,
  bValue: null,
  intensityType: null,
  defaultValue: null,
  kind: null
})

const formFields = reactive<EditBeautyParamsType>(defaultValues())
// 默认表单字段值
const defaultFormFields = reactive<EditBeautyParamsType>(defaultValues())

const dynamicLabel = computed(() => {
  const typeMap = {
    0: t('beautyList.uploadTypeLabel.filterZip'),
    1: t('beautyList.uploadTypeLabel.beautyZip'),
    2: t('beautyList.uploadTypeLabel.stickerZip'),
    3: t('beautyList.uploadTypeLabel.handZip'),
    4: t('beautyList.uploadTypeLabel.makeupZip')
  }

  return typeMap[formFields.type] || t('beautyList.uploadTypeLabel.materialZip')
})

const handleResourceTypeChange = val => {
  // 资源类别切换逻辑
  formFields.resourceType = val
  formFields.type = null
}

// 获取标签选项
const getTagOptions = async value => {
  try {
    const res = await getSelectTag({ type: value })

    if (res.success) {
      formFields.tagOptions = res.result || []
      formRef.value.resetFields(['tagId'])
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('beautyList.tips.getTagOptionFailed') + ': ' + error.message, {
      type: 'error'
    })
  }
}

const handleTypeChange = val => {
  formFields.tagId = null
  formFields.tagOptions = []

  formFields.type = val
  if (val) {
    getTagOptions(val)
  }
}

// 重置表单
const resetForm = () => {
  try {
    // 重置表单字段
    formRef.value?.resetFields()

    // 重置 formFields 到默认值
    Object.keys(defaultFormFields).forEach(key => {
      if (Array.isArray(defaultFormFields[key])) {
        formFields[key] = []
      } else if (
        typeof defaultFormFields[key] === 'object' &&
        defaultFormFields[key] !== null
      ) {
        formFields[key] = {}
      } else {
        formFields[key] = defaultFormFields[key]
      }
    })

    // 特别处理 resourceId
    formFields.resourceId = null

    // 重置多语言映射
    if (langList.value && langList.value.length > 0) {
      langList.value.forEach(item => {
        formFields.tabNameMap[item.value] = ''
        formFields.resourceNameMap[item.value] = ''
      })
    }
  } catch (error) {
    message(t('beautyList.tips.resetFormFailed') + ': ' + error.message, {
      type: 'error'
    })
    console.error('表单重置失败:', error)
  }
}

const close = () => {
  resetForm()
  visible.value = false
}

// 格式化表单数据
const formatFormData = values => {
  const formData = { ...values }

  if (formData.resourceType === '1') {
    // 老接口仍使用 resource_en/resource_tr/resource_ar，RU 单独走 resourceRu
    for (const key in formData.resourceNameMap) {
      if (key === 'ru') {
        formData.resourceRu = formData.resourceNameMap[key]
      } else {
        formData[`resource_${key}`] = formData.resourceNameMap[key]
      }
    }
    formData.resouceSort = formData.resourceSort
    delete formData.sort
  } else if (formData.resourceType === '0') {
    // 老接口仍使用 tab_en/tab_tr/tab_ar，RU 单独走 tabRu
    for (const key in formData.tabNameMap) {
      if (key === 'ru') {
        formData.tabRu = formData.tabNameMap[key]
      } else {
        formData[`tab_${key}`] = formData.tabNameMap[key]
      }
    }
  }

  formData.useFlag = formData.useFlag ? 1 : 0

  // 添加 resourceId
  if (formData.resourceId) {
    formData.resourceId = formFields.resourceId
  }

  // 处理文件数据
  formData.fileUrl = formData.fileList[0]?.url || ''
  formData.fileIconUrl = formData.fileIconList[0]?.url || ''

  // 删除临时字段
  delete formData.resourceSort
  delete formData.fileList
  delete formData.fileIconList
  delete formData.tagOptions
  delete formData.resourceNameMap
  delete formData.tabNameMap
  return filterEmptyParams(formData)
}

const props = defineProps<{
  fetchData: () => void
}>()

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
  } catch (err) {
    console.error('表单校验失败:', err)
    return
  }
  confirmLoading.value = true

  try {
    const params = formatFormData(formFields)

    const res = isEdit.value
      ? await editBeautyApi(params)
      : await addBeautyApi(params)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      await props.fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

const handleCancel = () => {
  visible.value = false
}

const addBeauty = () => {
  resetForm()
  visible.value = true
  isEdit.value = false
}

const editBeauty = record => {
  visible.value = true
  isEdit.value = true
  resetForm()

  // 使用 nextTick 确保所有表单字段的更新都在 DOM 更新后进行
  nextTick(() => {
    // 准备多语言字段数据
    const tabNameMap = {}
    const resourceNameMap = {}

    ;['en', 'tr', 'ar', 'ru'].forEach(lang => {
      tabNameMap[lang] =
        record[`tab${lang.charAt(0).toUpperCase() + lang.slice(1)}`] || ''
      resourceNameMap[lang] =
        record[`resource${lang.charAt(0).toUpperCase() + lang.slice(1)}`] || ''
    })

    // 准备文件列表数据
    const fileList = record.fileUrl
      ? [{ url: record.fileUrl, name: getFileName(record.fileUrl) }]
      : []
    const fileIconList = record.fileIconUrl
      ? [{ url: record.fileIconUrl, name: getFileName(record.fileIconUrl) }]
      : []

    Object.assign(formFields, {
      resourceId: record.resourceId,
      tagId: record.tagId,
      version: record.version,
      type: record.type.toString(),
      resourceSort: record.resourceSort,
      remark: record.remark,
      tabNameMap,
      resourceNameMap,
      fileList,
      fileIconList,
      resourceType: '1',
      useFlag: record.useFlag === 1,
      rValue: record.rValue,
      gValue: record.gValue,
      bValue: record.bValue,
      keyValue: record.keyValue,
      path: record.path,
      platform: record.platform,
      defaultValue: record.defaultValue,
      tagOptions: [
        {
          id: record.tagId,
          tag_name_en: record.tabEn
        }
      ],
      intensityType: record.intensityType?.toString(),
      kind: record.kind.toString()
    })
  })
}

const initDictData = async () => {
  try {
    const res = await ajaxGetDictItems()

    if (res.success) {
      langList.value = normalizeLangList(res.result || [])
      langList.value.forEach(item => {
        formFields.tabNameMap[item.value] = ''
        formFields.resourceNameMap[item.value] = ''
      })
    } else {
      langList.value = normalizeLangList()
      langList.value.forEach(item => {
        formFields.tabNameMap[item.value] = ''
        formFields.resourceNameMap[item.value] = ''
      })
      message(t('beautyList.tips.getDictDataFailed') + ': ' + res.message, {
        type: 'error'
      })
    }
  } catch (err) {
    langList.value = normalizeLangList()
    langList.value.forEach(item => {
      formFields.tabNameMap[item.value] = ''
      formFields.resourceNameMap[item.value] = ''
    })
    message(t('beautyList.tips.getDictDataFailed') + ': ' + err.message, {
      type: 'error'
    })
  }
}

// 监听 resourceType 变化，当为 0 时重置相关字段
watch(
  () => formFields.resourceType,
  newVal => {
    if (newVal === '0') {
      formFields.type = null
      formFields.fileList = []
      formFields.fileIconList = []
      formFields.tagId = null
      formFields.tagOptions = []
      formRef.value?.resetFields(['type', 'fileList', 'fileIconList', 'tagId'])
    }
  }
)

// 监听 type 变化，确保 tag 相关字段正确重置
watch(
  () => formFields.type,
  newVal => {
    if (!newVal) {
      formFields.tagId = null
      formFields.tagOptions = []
    }
  }
)

// 根据 langList 动态生成验证规则
const formRules = computed(() => {
  const rules: any = {}

  // 为每种语言生成对应的验证规则
  langList.value.forEach(item => {
    rules[`tab_${item.value}`] = [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (!formFields.tabNameMap[item.value]) {
            callback(new Error(t('beautyList.rules.inputTabName')))
          } else {
            callback()
          }
        },
        trigger: 'blur'
      },
      { max: 50, message: t('beautyList.rules.inputTabNameLength') }
    ]

    // 修改验证规则，使用自定义验证器检查 resourceNameMap 中的值
    rules[`resource_${item.value}`] = [
      {
        required: true,
        validator: (rule, value, callback) => {
          // 检查 resourceNameMap 中对应语言的值是否存在
          if (!formFields.resourceNameMap[item.value]) {
            callback(new Error(t('beautyList.rules.inputResourceName')))
          } else {
            callback()
          }
        },
        trigger: 'blur'
      },
      { max: 50, message: t('beautyList.rules.inputResourceNameLength') }
    ]
  })

  // 基础字段验证规则
  rules.sort = [
    { required: true, message: t('beautyList.rules.inputTabShowOrder') }
  ]
  rules.resourceSort = [
    { required: true, message: t('beautyList.rules.inputResourceShowOrder') }
  ]
  rules.type = [
    {
      required: true,
      message: t('beautyList.rules.inputBeautyType'),
      trigger: 'blur'
    }
  ]
  rules.remark = [
    {
      required: false,
      message: t('beautyList.rules.inputRemark'),
      trigger: 'blur'
    }
  ]
  rules.path = [
    {
      required: true,
      message: t('beautyList.rules.inputPath'),
      trigger: 'blur'
    }
  ]
  rules.keyValue = [
    {
      required: false,
      message: t('beautyList.rules.inputKeyValue'),
      trigger: 'blur'
    }
  ]

  // 文件上传验证规则
  rules.fileList = [
    {
      required: true,
      validator: (rule, value, callback) => {
        if (!formFields.fileList || formFields.fileList.length === 0) {
          callback(new Error(t('beautyList.tips.pleaseUploadFile')))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]

  rules.fileIconList = [
    {
      required: true,
      validator: (rule, value, callback) => {
        if (!formFields.fileIconList || formFields.fileIconList.length === 0) {
          callback(new Error(t('beautyList.tips.pleaseUploadIcon')))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]

  // 其他字段验证规则
  rules.resourceType = [
    {
      required: true,
      message: t('beautyList.rules.inputBeautyType'),
      trigger: 'blur'
    }
  ]
  rules.tagId = [
    {
      required: true,
      message: t('beautyList.rules.inputBeautyTag'),
      trigger: 'blur'
    }
  ]
  rules.platform = [
    {
      required: true,
      message: t('beautyList.rules.inputMaterialModel'),
      trigger: 'blur'
    }
  ]
  rules.useFlag = [
    {
      required: true,
      message: t('beautyList.rules.inputUseFlag'),
      trigger: 'blur'
    }
  ]
  rules.kind = [
    {
      required: true,
      message: t('beautyList.rules.inputMaterialType'),
      trigger: 'blur'
    }
  ]

  return rules
})

const handleExceedIcon = (files, uploadType) => {
  if (uploadType === 'material') {
    fileUpload.value!.clearFiles()
  } else {
    iconUpload.value!.clearFiles()
  }
  const file = files[0] as UploadRawFile

  file.uid = genFileId()
  if (uploadType === 'material') {
    fileUpload.value!.handleStart(file)
  } else {
    iconUpload.value!.handleStart(file)
  }
}

const handleIconUrl = (res, uploadType) => {
  const fileInfo = {
    name: getFileName(res.result?.url || ''),
    url: res.result?.url || ''
  }

  // 根据上传类型设置不同的表单字段
  if (uploadType === 'material') {
    formFields.fileList = [fileInfo]
  } else if (uploadType === 'icon') {
    formFields.fileIconList = [fileInfo]
  }
}

const handleRemoveIcon = (file, uploadType) => {
  // 根据上传类型清空不同的表单字段
  if (uploadType === 'material') {
    formFields.fileList = []
  } else if (uploadType === 'icon') {
    formFields.fileIconList = []
  }
}

const title = computed(
  () => `${isEdit.value ? t('buttons.edit') : t('buttons.add')}`
)

const cpuSort = computed({
  get() {
    return Number(formFields.sort)
  },
  set(value) {
    formFields.sort = value?.toString() || '0'
  }
})

const cpuResourceSort = computed({
  get() {
    return Number(formFields.resourceSort)
  },
  set(value) {
    formFields.resourceSort = value?.toString() || '0'
  }
})

onMounted(async () => {
  await initDictData()
})
defineExpose({ addBeauty, editBeauty })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="800"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formFields"
      label-width="120px"
      :rules="formRules"
      label-position="top"
    >
      <!-- 资源类别选择区域 -->
      <div class="form-section">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item
              :label="t('beautyList.beautyModal.kind')"
              prop="resourceType"
            >
              <el-select
                v-model="formFields.resourceType"
                :placeholder="t('beautyList.rules.inputBeautyType')"
                size="large"
                @change="handleResourceTypeChange"
              >
                <el-option
                  v-for="item in resourceTypeOptions"
                  :key="item.value"
                  :value="item.value"
                  :label="item.label"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col
            v-if="formFields.resourceType !== null"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyModal.type')"
              prop="type"
            >
              <el-select
                v-model="formFields.type"
                :placeholder="t('beautyList.rules.inputMaterialType')"
                size="large"
                @change="handleTypeChange"
              >
                <el-option
                  v-for="item in typeOptions"
                  :key="item.value"
                  :value="item.value"
                  :label="item.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </div>
      <!-- 多语言表单区域 -->
      <div
        v-if="langList.length > 0"
        class="form-section"
      >
        <el-divider>
          <Connection />{{ t('beautyList.multiLanguage') }}
        </el-divider>

        <template v-if="formFields.resourceType === '0'">
          <el-row :gutter="16">
            <el-col
              v-for="item in langList"
              :key="`tab_${item.value}`"
              :span="24"
            >
              <el-form-item
                :label="`Tab名称 (${item.text})`"
                :prop="`tab_${item.value}`"
              >
                <el-input
                  v-model="formFields.tabNameMap[item.value]"
                  :placeholder="t('beautyList.rules.inputTabName')"
                  maxlength="50"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <template
          v-if="formFields.resourceType === '1' && formFields.type !== null"
        >
          <el-form-item
            :label="t('beautyList.beautyModal.tagType')"
            prop="tagId"
          >
            <el-select
              v-model="formFields.tagId"
              :placeholder="t('beautyList.rules.inputBeautyTag')"
              size="large"
            >
              <el-option
                v-for="item in formFields.tagOptions"
                :key="item.id"
                :value="item.id"
                :label="item.tag_name_en"
              />
            </el-select>
          </el-form-item>

          <el-row :gutter="16">
            <el-col
              v-for="item in langList"
              :key="`resource_${item.value}`"
              :span="24"
            >
              <el-form-item
                :label="`素材名称 (${item.text})`"
                :prop="`resource_${item.value}`"
              >
                <el-input
                  v-model="formFields.resourceNameMap[item.value]"
                  :placeholder="t('beautyList.rules.inputResourceName')"
                  maxlength="50"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
        </template>
      </div>
      <!-- 排序设置区域 -->
      <div class="form-section">
        <el-divider> <SetUp />{{ t('beautyList.sort') }}</el-divider>

        <el-row :gutter="16">
          <el-col
            v-if="formFields.resourceType === '0'"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyModal.tabShowOrder')"
              prop="sort"
            >
              <el-input-number
                v-model="cpuSort"
                :min="0"
                size="large"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col
            v-if="formFields.type !== null && formFields.resourceType === '1'"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyModal.resourceShowOrder')"
              prop="resourceSort"
            >
              <el-input-number
                v-model="cpuResourceSort"
                :min="0"
                size="large"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
      <!-- 文件上传区域 -->
      <div
        v-if="formFields.type !== null && formFields.resourceType === '1'"
        class="form-section"
      >
        <el-divider>
          <Upload /> {{ t('beautyList.btns.uploadFile') }}
        </el-divider>

        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item
              :label="dynamicLabel"
              prop="fileList"
            >
              <el-upload
                ref="fileUpload"
                action="/kiti-newadmin/api/admin/file/upload/v2"
                :data="{ type: 'common' }"
                :headers="{
                  Authorization: formatToken(getToken().token || '')
                }"
                :limit="1"
                :file-list="formFields.fileList"
                :on-exceed="files => handleExceedIcon(files, 'material')"
                :on-success="res => handleIconUrl(res, 'material')"
                :on-remove="file => handleRemoveIcon(file, 'material')"
              >
                <template #trigger>
                  <CustomButton scene="toolbar">
                    {{ t('beautyList.btns.uploadMaterial') }}
                  </CustomButton>
                </template>
              </el-upload>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item
              :label="t('beautyList.beautyModal.icon')"
              prop="fileIconList"
            >
              <el-upload
                ref="iconUpload"
                action="/kiti-newadmin/api/admin/file/upload/v2"
                :data="{ type: 'common' }"
                :headers="{
                  Authorization: formatToken(getToken().token || '')
                }"
                :limit="1"
                :file-list="formFields.fileIconList"
                :on-exceed="files => handleExceedIcon(files, 'icon')"
                :on-success="res => handleIconUrl(res, 'icon')"
                :on-remove="file => handleRemoveIcon(file, 'icon')"
              >
                <template #trigger>
                  <CustomButton scene="toolbar">
                    {{ t('beautyList.btns.uploadIcon') }}
                  </CustomButton>
                </template>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <div class="form-section">
        <el-divider>
          <Setting /> {{ t('beautyList.colorSetting') }}
        </el-divider>

        <el-row
          v-if="formFields.type !== null && formFields.resourceType === '1'"
          :gutter="16"
        >
          <el-col :span="12">
            <el-form-item
              :label="t('beautyList.beautyModal.rValue')"
              prop="rValue"
            >
              <el-input
                v-model="formFields.rValue"
                :placeholder="t('beautyList.rules.inputRValue')"
                size="large"
              />
            </el-form-item>

            <el-form-item
              :label="t('beautyList.beautyModal.gValue')"
              prop="gValue"
            >
              <el-input
                v-model="formFields.gValue"
                :placeholder="t('beautyList.rules.inputGValue')"
                size="large"
              />
            </el-form-item>

            <el-form-item
              :label="t('beautyList.beautyModal.bValue')"
              prop="bValue"
            >
              <el-input
                v-model="formFields.bValue"
                :placeholder="t('beautyList.rules.inputBValue')"
                size="large"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
      <!-- 其他设置区域 -->
      <div class="form-section">
        <el-divider>
          <Setting /> {{ t('beautyList.otherSetting') }}
        </el-divider>

        <el-row :gutter="16">
          <el-col
            v-if="formFields.type !== null && formFields.resourceType === '1'"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyModal.path')"
              prop="path"
            >
              <el-input
                v-model="formFields.path"
                :placeholder="t('beautyList.rules.inputPath')"
                size="large"
              />
            </el-form-item>
          </el-col>

          <el-col
            v-if="formFields.type !== null && formFields.resourceType === '1'"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyModal.materialModel')"
              prop="platform"
            >
              <el-select
                v-model="formFields.platform"
                :placeholder="t('beautyList.rules.inputMaterialModel')"
                size="large"
              >
                <el-option
                  v-for="item in platformOptions"
                  :key="item.value"
                  :value="item.value"
                  :label="item.label"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col
            v-if="formFields.type !== null && formFields.resourceType === '1'"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyModal.materialType')"
              prop="kind"
            >
              <el-select
                v-model="formFields.kind"
                :placeholder="t('beautyList.rules.inputMaterialFromType')"
                size="large"
              >
                <el-option
                  v-for="item in kindOptions"
                  :key="item.value"
                  :value="item.value"
                  :label="item.label"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col
            v-if="formFields.type !== null && formFields.resourceType === '1'"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyModal.intensityType')"
              prop="intensityType"
            >
              <el-select
                v-model="formFields.intensityType"
                :placeholder="t('beautyList.rules.inputIntensityType')"
                size="large"
              >
                <el-option
                  v-for="item in intensityTypeOptions"
                  :key="item.value"
                  :value="item.value"
                  :label="item.label"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col
            v-if="formFields.type !== null && formFields.resourceType === '1'"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyModal.keyValue')"
              prop="keyValue"
            >
              <el-input
                v-model="formFields.keyValue"
                :placeholder="t('beautyList.rules.inputKeyValue')"
                size="large"
              />
            </el-form-item>
          </el-col>

          <el-col
            v-if="formFields.type !== null && formFields.resourceType === '1'"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyModal.defaultValue')"
              prop="defaultValue"
            >
              <el-input
                v-model="formFields.defaultValue"
                :placeholder="t('beautyList.rules.inputDefaultValue')"
                size="large"
              />
            </el-form-item>
          </el-col>

          <el-col
            v-if="formFields.type !== null && formFields.resourceType === '1'"
            :span="12"
          >
            <el-form-item
              :label="t('beautyList.beautyListSearch.useFlag')"
              prop="useFlag"
            >
              <el-switch
                v-model="formFields.useFlag"
                inline-prompt
                :active-text="t('common.yes')"
                :inactive-text="t('common.no')"
              />
            </el-form-item>
          </el-col>

          <el-col
            v-if="formFields.type !== null && formFields.resourceType === '1'"
            :span="24"
          >
            <el-form-item
              :label="t('common.remark')"
              prop="remark"
            >
              <el-input
                v-model="formFields.remark"
                type="textarea"
                :placeholder="t('beautyList.rules.inputRemark')"
                :rows="4"
                maxlength="200"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="handleCancel"
      />

      <CustomButton
        preset="confirm"
        :loading="confirmLoading"
        @click="handleOk"
      />
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
:deep(.el-divider__text) {
  font-size: 16px;
  font-weight: 500;
  color: #1890ff;
  background: #fafafa;
}

:deep(.el-divider__text svg) {
  display: inline-block;
  width: 20px;
  margin-right: 10px;
  vertical-align: text-top;
  color: #1890ff;
}

.form-section {
  padding: 16px;
  margin-bottom: 24px;
  background: #fafafa;
  border-radius: 4px;
}

:deep(.el-upload-list) {
  width: 300px;
}
</style>
