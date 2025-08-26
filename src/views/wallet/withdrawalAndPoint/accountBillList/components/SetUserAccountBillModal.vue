<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { AddAccountBillFilter } from '../types'
import UserListModal from './UserListModal.vue'
import type { UserListTableRow } from '@/views/user/list/types'
import { addUserAccount } from '@/api/wallet/accountBillList'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = ref(false)
const formRef = ref<ElFormInstance>()
const confirmLoading = ref(false)
const formModel = reactive<AddAccountBillFilter>({
  sign: '',
  scoreType: null,
  changeGoldBean: null,
  title: ''
})
const userSelectModalRef = ref<typeof UserListModal>()
const userInfo = ref({
  nickname: '',
  userId: ''
})
const formRules: ElFormRules = {
  sign: [
    {
      required: true,
      message: `${t('wallet.accountBillList.creditsStatus')} ${t('validator.required')}`
    }
  ],
  scoreType: [
    {
      required: true,
      message: `${t('wallet.accountBillList.creditsType')} ${t('validator.required')}`
    }
  ],
  changeGoldBean: [
    {
      required: true,
      message: `${t('common.increase')}/${t('common.decrease')} ${t('common.credits')} ${t('validator.required')}`
    }
  ],
  title: [
    {
      required: true,
      message: `${t('wallet.accountBillList.changeTitle')} ${t('validator.required')}`
    }
  ]
}

const open = () => {
  visible.value = true
}

const props = defineProps<{
  fetchData: () => void
}>()

const close = () => {
  formRef.value?.resetFields()
  userInfo.value = {
    nickname: '',
    userId: ''
  }
  visible.value = false
}

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  if (!userInfo.value.userId) {
    message(`${t('common.selectUser')} ${t('validator.required')} !`, {
      type: 'warning'
    })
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
    const formData = {
      ...formModel,
      userId: userInfo.value.userId
    }
    const res = await addUserAccount(formData)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      props.fetchData()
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

const handleOpenSelectUser = () => {
  userSelectModalRef.value.open()
}

const signList = [
  {
    label: t('common.increase'),
    value: '+'
  },
  {
    label: t('common.decrease'),
    value: '-'
  }
]

const scoreTypeOptions = [
  {
    label: t('wallet.accountBillList.withdrawCredits'),
    value: 2
  }
]

const handleSelectUser = (user: UserListTableRow) => {
  userInfo.value.nickname = user.nickname
  userInfo.value.userId = user.id
}

const userDisplayText = computed(() =>
  userInfo.value.userId ? userInfo.value.nickname : t('common.select')
)

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('buttons.add')"
    :width="900"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="220px"
    >
      <el-form-item :label="t('common.selectUser')">
        <el-button
          type="primary"
          @click="handleOpenSelectUser"
        >
          {{ userDisplayText }}
        </el-button>
      </el-form-item>

      <el-form-item
        :label="t('wallet.accountBillList.creditsStatus')"
        prop="sign"
      >
        <el-select
          v-model="formModel.sign"
          clearable
        >
          <el-option
            v-for="item in signList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="`${t('wallet.accountBillList.creditsType')}`"
        prop="scoreType"
      >
        <el-select
          v-model="formModel.scoreType"
          clearable
        >
          <el-option
            v-for="item in scoreTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="`${t('common.increase')}/${t('common.decrease')} ${t('common.credits')}`"
        prop="changeGoldBean"
      >
        <el-input-number
          v-model="formModel.changeGoldBean"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('wallet.accountBillList.changeTitle')"
        prop="title"
      >
        <el-input
          v-model="formModel.title"
          :placeholder="t('common.pleaseInput')"
          controls-position="right"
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

    <UserListModal
      ref="userSelectModalRef"
      :handleSelectUser="handleSelectUser"
    />
  </el-dialog>
</template>
