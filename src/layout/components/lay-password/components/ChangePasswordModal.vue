<script setup lang="ts">
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { updatePassword } from '@/api/user'
import { useUserStoreHook } from '@/store/modules/user'

defineOptions({
  name: 'ChangePasswordModal'
})

const formRef = ref<ElFormInstance>()
const userStore = useUserStoreHook()

const isShow = ref(false)
const loading = ref(false)

const formData = ref({
  newPassword: '',
  confirmPassword: ''
})

// 表单验证规则
const rules: ElFormRules = {
  newPassword: [
    { required: true, message: t('login.newPasswordReg'), trigger: 'blur' },
    { min: 6, message: t('login.passwordRuleReg'), trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: t('login.confirmPasswordReg'), trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== formData.value.newPassword) {
          callback(new Error(t('login.passwordNotSame')))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const show = () => {
  isShow.value = true
  resetForm()
}

const resetForm = () => {
  formData.value.newPassword = ''
  formData.value.confirmPassword = ''
  formRef.value?.clearValidate()
}

const onClose = () => {
  isShow.value = false
  resetForm()
}

const submit = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
    loading.value = true

    await updatePassword({
      // username: userStore.userInfo.username,
      password: formData.value.newPassword
    })

    message(t('common.editSuccess'), { type: 'success' })
    onClose()
    setTimeout(() => {
      userStore.logOut()
    }, 1500)
  } catch (error) {
    console.error(error)
    message(t('common.editFailed'), { type: 'error' })
  } finally {
    loading.value = false
  }
}

defineExpose({
  show
})
</script>

<template>
  <el-dialog
    v-model="isShow"
    class="update-password-modal"
    top="20vh"
    width="400px"
    :title="t('buttons.changePassword')"
    draggable
    :close-on-click-modal="false"
    @close="onClose"
  >
    <div class="p-4">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
        label-position="top"
      >
        <el-form-item
          :label="t('login.newPassword')"
          prop="newPassword"
        >
          <el-input
            v-model="formData.newPassword"
            type="password"
            :placeholder="t('login.newPasswordReg')"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item
          :label="t('login.confirmPassword')"
          prop="confirmPassword"
        >
          <el-input
            v-model="formData.confirmPassword"
            type="password"
            :placeholder="t('login.confirmPasswordReg')"
            show-password
            clearable
          />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="flex justify-end gap-3">
        <el-button @click="onClose">
          {{ t('buttons.cancel') }}
        </el-button>

        <el-button
          type="primary"
          :loading="loading"
          @click="submit"
        >
          {{ t('buttons.confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
