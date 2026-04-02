<script setup lang="ts">
import type { UserForm, UserInfo } from '../../types'
import { isEmail, isPhone } from '@pureadmin/utils'
import { registerUser, updateUser } from '@/api/system'
import ReCol from '@/components/ReCol'
import { filterEmptyParams } from '@kiti/utils'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'UserModal'
})

const emit = defineEmits<{ refresh: [] }>()
const ruleFormRef = ref()

const switchStyle = {
  '--el-switch-on-color': '#6abe39',
  '--el-switch-off-color': '#e84749'
}
const formRules: ElFormRules = {
  nickname: [{ required: true, message: '用户昵称为必填项', trigger: 'blur' }],
  username: [{ required: true, message: '用户名为必填项', trigger: 'blur' }],
  password: [
    { required: true, message: t('login.passwordReg'), trigger: 'blur' },
    { min: 6, message: t('login.passwordRuleReg'), trigger: 'blur' }
  ],
  phone: [
    {
      validator: (rule, value, callback) => {
        if (value === '') {
          callback()
        } else if (!isPhone(value)) {
          callback(new Error('请输入正确的手机号码格式'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  email: [
    {
      validator: (rule, value, callback) => {
        if (value === '') {
          callback()
        } else if (!isEmail(value)) {
          callback(new Error('请输入正确的邮箱格式'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const defaults = (): UserForm => ({
  userId: '',
  nickname: '',
  username: '',
  password: ''
  // phone: '',
  // email: '',
  // sex: 0,
  // status: 1
})
const form = ref<UserForm>(defaults())
const title = ref('')
const visible = ref(false)
const isEdit = ref(false)
const loading = ref(false)

const showAdd = () => {
  title.value = '新增用户'
  form.value = defaults()
  loading.value = false
  isEdit.value = false
  visible.value = true
}
const showEdit = (row: UserInfo) => {
  title.value = '修改用户'
  form.value = {
    userId: row.userId,
    username: row.username,
    nickname: row.nickname
  }
  loading.value = false
  isEdit.value = true
  visible.value = true
}
const submit = async () => {
  const valid = await ruleFormRef.value.validate()

  if (!valid) {
    return
  }

  loading.value = true
  try {
    let res = null

    if (isEdit.value) {
      const data = { ...form.value }

      res = await updateUser(filterEmptyParams(data) as UserInfo)
    } else {
      const data = {
        nickname: form.value.nickname,
        username: form.value.username,
        password: form.value.password
        // phone: form.value.phone,
        // email: form.value.email,
        // sex: form.value.sex,
        // status: form.value.status
      }

      res = await registerUser(filterEmptyParams(data) as UserInfo)
    }

    message(t('submit.success'), { type: 'success' })
    emit('refresh')
    visible.value = false
  } catch (e) {
    console.error(e)
    message(t('submit.failed'), { type: 'error' })
  } finally {
    loading.value = false
  }
}

defineExpose({ showAdd, showEdit })
</script>

<template>
  <el-dialog
    v-model="visible"
    width="45%"
    class="system-user-modal"
    draggable
    :title="title"
    :close-on-click-modal="false"
  >
    <el-form
      ref="ruleFormRef"
      :model="form"
      :rules="formRules"
      label-width="auto"
    >
      <el-row :gutter="30">
        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            :label="t('field.username')"
            prop="username"
          >
            <el-input
              v-model="form.username"
              :disabled="isEdit"
              clearable
              autocomplete="off"
              :placeholder="t('system.user.usernamePlaceholder')"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            :label="t('common.userNickname')"
            prop="nickname"
          >
            <el-input
              v-model="form.nickname"
              clearable
              autocomplete="off"
              :placeholder="t('system.user.nicknamePlaceholder')"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-if="!isEdit"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            :label="t('login.password')"
            prop="password"
          >
            <el-input
              v-model="form.password"
              type="password"
              :placeholder="t('login.passwordReg')"
              autocomplete="off"
              clearable
            />
          </el-form-item>
        </ReCol>

        <!-- <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            label="手机号"
            prop="phone"
          >
            <el-input
              v-model="form.phone"
              clearable
              placeholder="请输入手机号"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            label="邮箱"
            prop="email"
          >
            <el-input
              v-model="form.email"
              clearable
              placeholder="请输入邮箱"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item label="用户性别">
            <el-switch
              v-model="form.sex"
              inline-prompt
              :active-value="1"
              :inactive-value="0"
              active-text="男"
              inactive-text="女"
              :style="switchStyle"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item label="用户状态">
            <el-switch
              v-model="form.status"
              inline-prompt
              :active-value="1"
              :inactive-value="0"
              :active-text="t('status.enabled')"
              :inactive-text="t('status.disabled')"
              :style="switchStyle"
            />
          </el-form-item>
        </ReCol> -->
      </el-row>
    </el-form>

    <template #footer>
      <CustomButton @click="visible = false">{{
        t('buttons.close')
      }}</CustomButton>

      <CustomButton
        type="primary"
        :loading="loading"
        @click="submit"
      >
        {{ t('buttons.submit') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>
