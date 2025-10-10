<script setup lang="ts">
import { ElMessageBox, genFileId } from 'element-plus'
import type { UploadInstance, UploadProps, UploadRawFile } from 'element-plus'
import { addMessage, editMessage } from '@/api/contentManage/messageList'
import { computed, nextTick, ref } from 'vue'
import ImageUpload from '@/components/common/ImageUpload.vue'
import { Upload } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const {
  messageTypeOptions,
  innerJumpTypeOptions,
  jumpTypeOptions,
  langOptions,
  regionCodeOptions
} = getPageConfig()

const props = defineProps<{
  isEdit: boolean
  handlePageList: () => void
}>()

const formRef = ref()
const visible = ref(false)
const title = ref()
const confirmLoading = ref(false)

const filterDefaults = () => ({
  messageType: 1,
  imgUrl: '',
  title: '',
  content: '',
  jumpType: 1,
  innerJumpType: null,
  outUrl: '',
  regionCode: '',
  sendTime: dayjs().add(1, 'hour').format('YYYY-MM-DD HH:mm:ss'),
  languageLang: '',
  fileUrl: []
})
const formData = ref(filterDefaults())

const isLinkType = computed(() => formData.value.messageType === 2)

const newMessageTypeOption = computed(() =>
  messageTypeOptions.filter(item => item.value !== -1)
)
const upload = ref<UploadInstance>()

const rules = {
  messageType: [
    {
      required: true,
      message: t('messageList.rules.selectMessageType'),
      trigger: 'change'
    }
  ],
  title: [
    {
      required: true,
      message: t('messageList.rules.inputTitle'),
      trigger: 'blur'
    },
    {
      max: 100,
      message: t('messageList.rules.titleMaxLength'),
      trigger: 'blur'
    }
  ],
  content: [
    {
      required: true,
      message: t('messageList.rules.inputContent'),
      trigger: 'blur'
    }
  ],
  jumpType: [
    {
      required: true,
      message: t('messageList.rules.selectJumpLinkType'),
      trigger: 'change'
    }
  ],
  innerJumpType: [
    {
      required: true,
      message: t('messageList.rules.selectInnerJumpType'),
      trigger: 'change'
    }
  ],
  outUrl: [
    {
      required: true,
      message: t('messageList.rules.inputJumpLink'),
      trigger: 'blur'
    },
    {
      validator: (rule, value, callback) => {
        if (!(value.startsWith('http://') || value.startsWith('https://'))) {
          callback(new Error(t('messageList.rules.rightJumpLink')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  regionCode: [
    {
      validator: (rule, value, callback) => {
        if (!formData.value.fileUrl.length && !value) {
          callback(new Error(t('messageList.rules.selectSendCountry')))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ],
  sendTime: [
    {
      required: true,
      message: t('messageList.rules.selectSendTime'),
      trigger: 'change'
    }
  ],
  languageLang: [
    {
      validator: (rule, value, callback) => {
        if (!formData.value.fileUrl.length && !value) {
          callback(new Error(t('messageList.rules.selectSendLanguage')))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

const resetForm = () => {
  formData.value = filterDefaults()
  nextTick(() => {
    formRef.value?.resetFields()
    formRef.value?.clearValidate()
  })
}

const handleAdd = () => {
  title.value = t('buttons.add')
  resetForm() // 先重置表单数据
  visible.value = true
  confirmLoading.value = false
}

const handleEdit = record => {
  title.value = t('buttons.edit')
  visible.value = true

  confirmLoading.value = false
  resetForm()

  nextTick(() => {
    if (record.fileUrl && record.fileUrl.length) {
      record.fileUrl = [
        {
          name: getFileName(record.fileUrl),
          url: record.fileUrl
        }
      ]
    } else {
      record.fileUrl = []
    }
    formData.value = { ...record }
  })
}

const close = () => {
  resetForm()
  visible.value = false
}

const onJumpTypeChange = () => {
  formData.value.innerJumpType = null
  formData.value.outUrl = ''
  if (formRef.value) {
    formRef.value.clearValidate(['innerJumpType', 'outUrl'])
  }
}

const handleFileSuccess = res => {
  formData.value.fileUrl = [
    {
      name: getFileName(res.message),
      url: res.message
    }
  ]
}

const getFileName = url => {
  if (!url) {
    return ''
  }
  return url?.split('/').pop() || ''
}

const handleOk = async () => {
  try {
    await formRef.value.validate()

    confirmLoading.value = true

    // 处理表单数据
    const submitData: any = { ...formData.value }

    if (!isLinkType.value) {
      delete submitData.imgUrl
      delete submitData.jumpType
      delete submitData.innerJumpType
      delete submitData.outUrl
    } else {
      if (submitData.jumpType === 0 && submitData.innerJumpType !== 8) {
        delete submitData.outUrl
      } else if (submitData.jumpType === 1) {
        delete submitData.innerJumpType
      }
    }

    if (submitData.fileUrl?.[0]?.url) {
      submitData.fileUrl = submitData.fileUrl?.[0]?.url
    } else {
      submitData.fileUrl = ''
    }

    const url = props.isEdit ? editMessage : addMessage
    const res = await url(submitData)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      props.handlePageList()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    confirmLoading.value = false
  }
}

const handleCancel = () => {
  ElMessageBox.confirm(
    t('messageList.tips.confirmClose'),
    t('messageList.tip'),
    {
      confirmButtonText: t('buttons.confirm'),
      cancelButtonText: t('buttons.cancel'),
      type: 'warning'
    }
  )
    .then(() => {
      close()
    })
    .catch(() => {
      // 用户取消，不关闭弹窗
    })
}

// 处理弹窗的 before-close 事件
const handleBeforeClose = (done: () => void) => {
  ElMessageBox.confirm(
    t('messageList.tips.confirmClose'),
    t('messageList.tip'),
    {
      confirmButtonText: t('buttons.confirm'),
      cancelButtonText: t('buttons.cancel'),
      type: 'warning'
    }
  )
    .then(() => {
      close()
      done() // 确认后关闭弹窗
    })
    .catch(() => {
      // 用户取消，不执行 done()，弹窗保持打开
    })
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

const handleRemove = () => {
  formData.value.fileUrl = []
}

const handleExceed: UploadProps['onExceed'] = files => {
  upload.value!.clearFiles()
  const file = files[0] as UploadRawFile

  file.uid = genFileId()
  upload.value!.handleStart(file)
}

defineExpose({ handleEdit, handleAdd })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="800px"
    :before-close="handleBeforeClose"
    destroy-on-close
  >
    <el-form
      ref="formRef"
      v-loading="confirmLoading"
      :model="formData"
      :rules="rules"
      label-width="120px"
    >
      <!-- 消息类型 -->
      <el-form-item
        :label="t('messageList.messageTypeLabel')"
        prop="messageType"
      >
        <el-radio-group
          v-model="formData.messageType"
          :disabled="isEdit"
        >
          <el-radio
            v-for="item in newMessageTypeOption"
            :key="item.value"
            :value="item.value"
          >
            {{ item.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <ImageUpload
        v-if="isLinkType"
        v-model="formData.imgUrl"
        :label="t('messageList.cover')"
        :headers="tokenHeader"
        action="/kiti-newadmin/zhongben-admin/sys/common/uploadAli"
        prop="imgUrl"
        :data="{ biz: 'temp' }"
      />

      <el-form-item
        :label="t('common.title')"
        prop="title"
      >
        <el-input
          v-model.trim="formData.title"
          :placeholder="t('messageList.rules.inputTitle')"
          maxlength="100"
          show-word-limit
        />
      </el-form-item>

      <el-form-item
        :label="t('messageList.content')"
        prop="content"
      >
        <el-input
          v-model.trim="formData.content"
          type="textarea"
          :placeholder="t('messageList.rules.inputContent')"
          :rows="4"
        />
      </el-form-item>

      <!-- 跳转链接-链接类型 -->
      <template v-if="isLinkType">
        <el-form-item
          :label="t('messageList.jumpLinkType')"
          prop="jumpType"
        >
          <el-select
            v-model="formData.jumpType"
            :placeholder="t('messageList.rules.select')"
            @change="onJumpTypeChange"
          >
            <el-option
              v-for="item in jumpTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          v-if="formData.jumpType === 0"
          :label="t('messageList.innerJumpType')"
          prop="innerJumpType"
        >
          <el-select
            v-model="formData.innerJumpType"
            :placeholder="t('messageList.rules.select')"
          >
            <el-option
              v-for="item in innerJumpTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          v-if="formData.jumpType === 1 || formData.innerJumpType === 8"
          :label="t('messageList.jumpLinkLabel')"
          prop="outUrl"
        >
          <el-input
            v-model.trim="formData.outUrl"
            :placeholder="t('messageList.rules.inputJumpLink')"
          />

          <div v-if="formData.jumpType === 1">
            {{ t('messageList.tips.jumpLinkTip') }}
          </div>
        </el-form-item>
      </template>

      <el-form-item
        :class="{
          'required-field': formData.fileUrl && formData.fileUrl.length === 0
        }"
        :label="t('messageList.sendCountry')"
        prop="regionCode"
      >
        <el-select
          v-model="formData.regionCode"
          :placeholder="t('messageList.rules.select')"
          :disabled="!!formData.fileUrl.length"
        >
          <el-option
            v-for="item in regionCodeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('messageList.publishTime')"
        prop="sendTime"
      >
        <el-date-picker
          v-model="formData.sendTime"
          type="datetime"
          :placeholder="t('messageList.rules.selectSendTime')"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />

        <div>
          {{ t('messageList.tips.sendTip') }}
        </div>
      </el-form-item>

      <!-- 发送语种 -->
      <el-form-item
        :class="{
          'required-field': formData.fileUrl && formData.fileUrl.length === 0
        }"
        :label="t('messageList.sendLanguage')"
        prop="languageLang"
      >
        <el-select
          v-model="formData.languageLang"
          :disabled="!!formData.fileUrl.length"
        >
          <el-option
            v-for="item in langOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('messageList.uploadPackage')"
        prop="fileUrl"
        class="package-file-upload"
      >
        <el-upload
          ref="upload"
          :file-list="formData.fileUrl"
          action="/kiti-newadmin/zhongben-admin/sys/common/uploadAli"
          :data="{ biz: 'temp' }"
          :headers="tokenHeader"
          :limit="1"
          :on-success="handleFileSuccess"
          :on-remove="handleRemove"
          :on-exceed="handleExceed"
          accept=".xls,.xlsx"
        >
          <el-button
            type="primary"
            :icon="Upload"
          >
            {{ t('messageList.buttons.upload') }}
          </el-button>
        </el-upload>

        <el-link
          v-if="!formData.fileUrl.length"
          href="https://img.kitichat.com/20250524/17480727073067241.xlsx"
          target="_blank"
          type="primary"
        >
          {{ t('messageList.downloadPackageTemplate') }}
        </el-link>

        <div>
          {{ t('messageList.tips.uploadTip') }}
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleCancel">{{ t('buttons.close') }}</el-button>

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

<style scoped>
.package-file-upload :deep(.el-form-item__content) {
  flex-direction: column;
  align-items: flex-start;
}

.required-field :deep(.el-form-item__label)::before {
  margin-right: 4px;
  color: #f56c6c;
  content: '*';
}
</style>
