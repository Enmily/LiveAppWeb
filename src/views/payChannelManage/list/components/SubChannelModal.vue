<script setup lang="ts">
import type { ChannelData, SubChannelData } from '../types'
import {
  buildCountrySelectionPaths,
  getAreaCodeByCountryCode
} from '@/utils/country'
import { computed, ref } from 'vue'

import type { FormInstance } from 'element-plus'

import CountryCascader from '@/components/common/CountryCascader.vue'
import ImageUpload from '@/components/common/ImageUpload.vue'

import {
  PostPayChannelSubInsertRequest,
  postPayChannelSubInsertOrUpdate
} from '@/api/payChannelSub'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

interface Emits {
  (_e: 'success'): void
}

const emit = defineEmits<Emits>()
const visible = ref(false)
const formRef = ref<FormInstance>()
const isEdit = ref(false)
const modalTitle = computed(() =>
  isEdit.value
    ? t('payChannelManage.subChannelModal.title.edit')
    : t('payChannelManage.subChannelModal.title.add')
)

// 表单数据
const formData = ref<PostPayChannelSubInsertRequest>({
  payChannelId: 0,
  name: '',
  code: '',
  previewUrl: '',
  countryList: [],
  appId: '',
  status: 0
})
const channelName = ref('')

// 表单规则
const rules = {
  name: [
    {
      required: true,
      message: t(
        'payChannelManage.subChannelModal.validation.subChannelNameRequired'
      ),
      trigger: 'blur'
    }
  ],
  code: [
    {
      required: true,
      message: t(
        'payChannelManage.subChannelModal.validation.subChannelCodeRequired'
      ),
      trigger: 'blur'
    }
  ],
  previewUrl: [
    {
      required: true,
      message: t(
        'payChannelManage.subChannelModal.validation.subChannelImageRequired'
      ),
      trigger: 'change'
    }
  ],
  countryList: [
    {
      required: true,
      message: t(
        'payChannelManage.subChannelModal.validation.onlineCountriesRequired'
      ),
      trigger: 'change'
    }
  ]
}

// 国家选择数据
const countrySelection = ref<string[][]>([])

// 重置表单
const resetForm = () => {
  formData.value = {
    payChannelId: 0,
    name: '',
    code: '',
    previewUrl: '',
    countryList: [],
    appId: '',
    status: 0
  }
  countrySelection.value = []
}

// 打开模态框（支持编辑回显）
const open = (channelData: ChannelData | null, sub?: SubChannelData | null) => {
  visible.value = true
  if (channelData) {
    isEdit.value = true
    formData.value.payChannelId = Number(channelData.channelId)
    channelName.value = channelData.channelName
    formData.value.appId = channelData.appId
    formData.value.status = Number(channelData.status)
    formData.value.platform = Number(channelData.platform)
  } else {
    isEdit.value = false
    resetForm()
  }

  // 子渠道编辑回显
  if (sub) {
    isEdit.value = true
    formData.value.id = sub.id
    formData.value.name = sub.name
    formData.value.code = sub.code
    formData.value.previewUrl = sub.previewUrl
    formData.value.countryList = sub.countryList
    formData.value.status = sub.status
    // 根据国家代码构建级联选择器的路径
    countrySelection.value = buildCountrySelectionPaths(sub?.countryList || [])
  }
}

// 国家选择变化处理
const handleCountryChange = (countries: string[]) => {
  formData.value.countryList = countries.map(countryCode => ({
    country: countryCode,
    area: getAreaCodeByCountryCode(countryCode)
  }))
}
// PNG图片上传验证
const handlePngUpload = (file: File) => {
  const isPng = file.type === 'image/png'

  if (!isPng) {
    message(t('payChannelManage.subChannelModal.message.imageFormatError'), {
      type: 'error'
    })
    return false
  }
  return true
}

// 保存
const confirmLoading = ref(false)
const handleSave = async () => {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true
    const res = await postPayChannelSubInsertOrUpdate({
      ...formData.value,
      type: 2
    })

    if (res.resultCode === 1) {
      // 这里应该调用保存API
      message(t('payChannelManage.subChannelModal.message.addSuccess'), {
        type: 'success'
      })

      emit('success')
      visible.value = false
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message(t('payChannelManage.subChannelModal.message.operationFailed'), {
      type: 'error'
    })
  } finally {
    confirmLoading.value = false
  }
}

// 关闭弹窗
const handleClose = () => {
  visible.value = false
  resetForm()
  formRef.value?.resetFields()
}

// 暴露方法给父组件
defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="modalTitle"
    width="600px"
    @close="handleClose"
  >
    <div class="sub-channel-modal">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="auto"
      >
        <el-form-item
          :label="t('payChannelManage.subChannelModal.form.channelId')"
        >
          <el-input
            v-model="formData.payChannelId"
            disabled
            :placeholder="
              t('payChannelManage.subChannelModal.form.channelIdPlaceholder')
            "
          />
        </el-form-item>

        <el-form-item
          :label="t('payChannelManage.subChannelModal.form.channel')"
        >
          <el-input
            v-model="channelName"
            disabled
            :placeholder="
              t('payChannelManage.subChannelModal.form.channelPlaceholder')
            "
          />
        </el-form-item>

        <el-form-item
          :label="t('payChannelManage.subChannelModal.form.subChannelCode')"
          prop="code"
          required
        >
          <el-input
            v-model="formData.code"
            :placeholder="
              t(
                'payChannelManage.subChannelModal.form.subChannelCodePlaceholder'
              )
            "
          />
        </el-form-item>

        <el-form-item
          :label="t('payChannelManage.subChannelModal.form.subChannel')"
          prop="name"
          required
        >
          <el-input
            v-model="formData.name"
            :placeholder="
              t('payChannelManage.subChannelModal.form.subChannelPlaceholder')
            "
          />
        </el-form-item>

        <ImageUpload
          v-model="formData.previewUrl"
          :label="t('payChannelManage.subChannelModal.form.subChannelImage')"
          :upload-button-text="
            t('payChannelManage.subChannelModal.buttons.upload')
          "
          :before-upload="handlePngUpload"
          accept="image/png"
          prop="previewUrl"
          required
        />

        <el-form-item
          :label="t('payChannelManage.subChannelModal.form.onlineCountries')"
          prop="countryList"
          required
        >
          <CountryCascader
            v-model="countrySelection"
            label=""
            @change="handleCountryChange"
          />
        </el-form-item>

        <el-form-item
          :label="t('payChannelManage.channelModal.form.channelStatus')"
          required
        >
          <el-radio-group v-model="formData.status">
            <el-radio :value="0">
              {{ t('payChannelManage.channelModal.status.offline') }}
            </el-radio>

            <el-radio :value="1">
              {{ t('payChannelManage.channelModal.status.online') }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <CustomButton
        preset="close"
        @click="handleClose"
      />

      <CustomButton
        preset="confirm"
        :loading="confirmLoading"
        @click="handleSave"
      />
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
/* 子渠道模态框样式 */
</style>
