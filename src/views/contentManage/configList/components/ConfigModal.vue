<script setup lang="ts">
import { addConfig, editConfig } from '@/api/contentManage/configList'
import { nextTick, ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import RichTextEditor from '@/components/common/RichTextEditor.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const props = defineProps<{
  isEdit: boolean
  handlePageList: () => void
}>()

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref()
const title = ref()
const type = ref(1)
const defaultDefaults = () => ({
  id: '',
  configName: '',
  configGroup: '',
  title: '',
  description: '',
  configValue: '',
  configValueEn: '',
  configValueTr: ''
})

const formData = ref(defaultDefaults())

const validatorRules = {
  configName: [
    {
      required: true,
      message: t('configList.inputConfigName'),
      trigger: 'blur'
    }
  ],
  title: [
    { required: true, message: t('configList.inputTitle'), trigger: 'blur' }
  ],
  configValue: [
    { required: true, message: t('configList.inputValue'), trigger: 'blur' }
  ]
}

const resetForm = () => {
  Object.assign(formData.value, defaultDefaults())
  formRef.value?.resetFields()
}

const handleAdd = () => {
  title.value = t('configList.addConfig')
  visible.value = true
  resetForm()
}

const handleEdit = record => {
  title.value = t('configList.editConfig')
  visible.value = true
  resetForm()
  type.value = record.type
  nextTick(() => {
    Object.assign(formData.value, record)
  })
}

const close = () => {
  resetForm()
  visible.value = false
}

const submitForm = async values => {
  try {
    confirmLoading.value = true
    const formDataToSubmit = { ...values }
    const urlApi = props.isEdit ? editConfig : addConfig

    const res = await urlApi(formDataToSubmit)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      props.handlePageList()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    confirmLoading.value = false
  }
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  const values = formData.value

  // 检查是否需要二次确认
  const needConfirm =
    (values.configName === 'login_phone_total_switch' ||
      values.configName === 'register_phone_switch') &&
    values.configValue === '0'

  const text =
    values.configName === 'login_phone_total_switch'
      ? '关闭会导致大量用户无法通过【手机号验证码】登录，请谨慎操作!'
      : '关闭会导致大量用户无法通过【手机号验证码】注册，请谨慎操作!'

  if (needConfirm) {
    ElMessageBox.confirm(text, '确认操作', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        submitForm(values)
      })
      .catch(() => {
        // 用户取消操作，不做任何处理
      })
  } else {
    submitForm(values)
  }
}

const handleCancel = () => {
  resetForm()
  visible.value = false
}

defineExpose({ handleEdit, handleAdd })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="800px"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form
      ref="formRef"
      v-loading="confirmLoading"
      :model="formData"
      :rules="validatorRules"
      label-width="120px"
    >
      <el-form-item
        :label="t('configList.configName')"
        prop="configName"
      >
        <el-input
          v-model="formData.configName"
          :placeholder="t('configList.inputConfigName')"
        />
      </el-form-item>

      <el-form-item
        :label="t('configList.configGroup')"
        prop="configGroup"
      >
        <el-input
          v-model="formData.configGroup"
          :placeholder="t('configList.inputConfigGroup')"
        />
      </el-form-item>

      <el-form-item
        :label="t('configList.title')"
        prop="title"
      >
        <el-input
          v-model="formData.title"
          :placeholder="t('configList.inputTitle')"
        />
      </el-form-item>

      <el-form-item
        :label="t('configList.description')"
        prop="description"
      >
        <el-input
          v-model="formData.description"
          :placeholder="t('configList.inputDescription')"
        />
      </el-form-item>

      <el-form-item
        :label="t('configList.value')"
        prop="configValue"
      >
        <el-input
          v-model="formData.configValue"
          :placeholder="t('configList.inputValue')"
        />

        <!-- 增加 v-if 在弹窗关闭的时候销毁内部组件 -->
        <RichTextEditor
          v-if="visible && type === 2"
          v-model="formData.configValue"
          :placeholder="t('configList.inputValue')"
        />

        <el-input-number
          v-if="type === 3"
          v-model="formData.configValue"
          :placeholder="t('configList.inputValue')"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item
        :label="t('configList.valueEn')"
        prop="configValueEn"
      >
        <el-input
          v-model="formData.configValueEn"
          :placeholder="t('configList.inputValue')"
        />

        <RichTextEditor
          v-if="visible && type === 2"
          v-model="formData.configValueEn"
          :placeholder="t('configList.pleaseInputContent')"
        />

        <el-input-number
          v-if="type === 3"
          v-model="formData.configValueEn"
          :placeholder="t('configList.inputValueEn')"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item
        :label="t('configList.valueTr')"
        prop="configValueTr"
      >
        <el-input
          v-model="formData.configValueTr"
          :placeholder="t('configList.inputValue')"
        />

        <RichTextEditor
          v-if="visible && type === 2"
          v-model="formData.configValueTr"
          :placeholder="t('configList.pleaseInputContent')"
        />

        <el-input-number
          v-if="type === 3"
          v-model="formData.configValueTr"
          :placeholder="t('configList.inputValueTr')"
          style="width: 100%"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton @click="handleCancel">
        {{ t('buttons.cancel') }}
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
