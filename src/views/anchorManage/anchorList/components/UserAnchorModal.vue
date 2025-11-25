<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { postAddAnchor, putEditAnchor } from '@/api/anchorManage/anchorList'
import { EditAnchorParamsType } from '../types'
import UserListModal from './UserListModal.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const isEdit = ref(false)
const visible = ref(false)
const formRef = ref<ElFormInstance>()
const confirmLoading = ref(false)
const userSelectModalRef = ref<typeof UserListModal>()

const formModel = ref<EditAnchorParamsType>({
  unionId: '',
  remark: ''
})

const userInfo = ref({
  nickname: '',
  userId: ''
})

const formRules: ElFormRules = {
  unionId: [
    {
      required: true,
      message: `${t('anchorList.unionName')} ${t('validator.required')}`
    }
  ]
}

const addAnchor = () => {
  reset()
  visible.value = true
  isEdit.value = false
}

const editAnchor = row => {
  reset()
  visible.value = true
  isEdit.value = true
  userInfo.value.nickname = row.nickname
  userInfo.value.userId = row.userId
  nextTick(() => {
    formModel.value = { ...row }
  })
}

const props = defineProps<{
  fetchData: () => void
  unionList: any[]
}>()

const reset = () => {
  formRef.value?.resetFields()
  userInfo.value = {
    nickname: '',
    userId: ''
  }
}

const close = () => {
  reset()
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
    const editFormData = {
      ...formModel.value,
      userId: userInfo.value.userId
    }

    const addFormData = {
      unionId: formModel.value.unionId,
      userId: userInfo.value.userId
    }

    const res = isEdit.value
      ? await putEditAnchor(editFormData)
      : await postAddAnchor(addFormData)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      await props.fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

const handleOpenSelectUser = () => {
  userSelectModalRef.value.open()
}

const handleSelectUser = (user: { nickname: string; id: string }) => {
  userInfo.value.nickname = user.nickname
  userInfo.value.userId = user.id
}

const userDisplayText = computed(() =>
  userInfo.value.userId ? userInfo.value.nickname : t('common.selectUser')
)

const title = computed(
  () => `${isEdit.value ? t('buttons.edit') : t('buttons.add')}`
)

defineExpose({ addAnchor, editAnchor })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="900"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="200px"
    >
      <el-form-item
        required
        :label="t('common.userNickname')"
      >
        <el-button
          type="primary"
          @click="handleOpenSelectUser"
        >
          {{ userDisplayText }}
        </el-button>
      </el-form-item>

      <el-form-item
        :label="t('anchorList.publicLeaderUid')"
        prop="unionId"
      >
        <el-select
          v-model="formModel.unionId"
          clearable
          filterable
        >
          <el-option
            v-for="item in props.unionList"
            :key="item.id"
            :label="item.idNum"
            :value="item.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('common.remark')"
        prop="remark"
      >
        <el-input
          v-model="formModel.remark"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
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
