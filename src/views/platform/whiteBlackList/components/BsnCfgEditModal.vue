<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

import { AttributeTypeEnum, ListCategoryEnum } from '../types'
import { BusinessConfigRecord } from '../types'
import { addBusiness } from '@/api/platform/whiteBlackList'

// v-model for visibility
const visible = defineModel<boolean>({ default: false })

// emits
const emit = defineEmits<{
  ok: []
  cancel: []
}>()

// form state
const formRef = ref()
const confirmLoading = ref(false)
const form = ref<BusinessConfigRecord>({
  businessGroup: '',
  businessName: '',
  listCategory: ListCategoryEnum.WHITELIST,
  businessDescription: '',
  attributeType: AttributeTypeEnum.ID_NUM_ACCOUNT
})

const rules = ref({
  businessGroup: [
    {
      required: true,
      message: t('whiteBlackList.messages.pleaseInputBusinessGroup'),
      trigger: 'blur'
    }
  ],
  businessName: [
    {
      required: true,
      message: t('whiteBlackList.messages.pleaseInputBusinessName'),
      trigger: 'blur'
    }
  ],
  listCategory: [
    {
      required: true,
      message: t('whiteBlackList.messages.pleaseSelectListCategory'),
      trigger: 'change'
    }
  ]
})

const isEdit = ref(false)

// 名单类型选项
const listCategoryOptions = [
  {
    label: t('whiteBlackList.listCategory.whiteList'),
    value: 'WHITELIST'
  },
  {
    label: t('whiteBlackList.listCategory.blackList'),
    value: 'BLACKLIST'
  }
]

const open = (record?: BusinessConfigRecord) => {
  visible.value = true
  isEdit.value = !!record?.id

  nextTick(() => {
    if (record) {
      form.value = record
    } else {
      resetForm()
    }
  })
}

const resetForm = () => {
  form.value = {
    businessGroup: '',
    businessName: '',
    listCategory: ListCategoryEnum.WHITELIST,
    businessDescription: '',
    attributeType: AttributeTypeEnum.ID_NUM_ACCOUNT
  }
}

const title = computed(() =>
  isEdit.value
    ? t('whiteBlackList.editBusiness')
    : t('whiteBlackList.addBusiness')
)

const close = () => {
  visible.value = false
  resetForm()
}

const handleCancel = () => {
  emit('cancel')
  close()
}

// 构建提交数据
const buildSubmitData = () => ({
  ...form.value
})

// 提交数据
const submitData = async (formData: any) => {
  try {
    await formRef.value?.validate()
    const res = await addBusiness(formData)

    if (res.success) {
      message(t('operation.success'), {
        type: 'success'
      })
      emit('ok')
      return true
    }
    message(t('operation.failed'), {
      type: 'warning'
    })
    return false
  } catch (error) {
    console.error(error)
    message(t('operation.pleaseRetry'), {
      type: 'error'
    })
    return false
  }
}

// 主处理函数
const handleOk = async () => {
  try {
    // Element Plus 表单验证
    await formRef.value?.validate()
    confirmLoading.value = true

    // 构建提交数据
    const formData = buildSubmitData()

    // 提交数据
    const success = await submitData(formData)

    if (success) {
      emit('ok')
      close()
    }
  } catch (error) {
    console.error(error)
    message(t('operation.pleaseRetry'), {
      type: 'error'
    })
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="800"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item
        :label="t('whiteBlackList.label.businessGroup')"
        prop="businessGroup"
      >
        <el-input
          v-model="form.businessGroup"
          :placeholder="t('placeholder.enterBusinessGroup')"
          :disabled="isEdit"
        />
      </el-form-item>

      <el-form-item
        :label="t('whiteBlackList.label.businessName')"
        prop="businessName"
      >
        <el-input
          v-model="form.businessName"
          :placeholder="t('placeholder.enterBusinessName')"
          :disabled="isEdit"
        />
      </el-form-item>

      <el-form-item
        :label="t('whiteBlackList.label.listCategory')"
        prop="listCategory"
      >
        <el-select
          v-model="form.listCategory"
          :placeholder="t('placeholder.selectListCategory')"
          :disabled="isEdit"
          style="width: 100%"
        >
          <el-option
            v-for="option in listCategoryOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('whiteBlackList.label.businessDescription')"
        prop="businessDescription"
      >
        <el-input
          v-model="form.businessDescription"
          type="textarea"
          :rows="3"
          :placeholder="t('placeholder.description')"
          :disabled="isEdit"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton @click="handleCancel">
        {{ t('buttons.close') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :loading="confirmLoading"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>
