<template>
  <el-dialog
    :model-value="visible"
    :title="title"
    width="720px"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item
        :label="t('userList.oldId')"
        prop="targetIdNum"
      >
        {{ formData.targetIdNum }}
      </el-form-item>

      <el-form-item
        :label="t('userList.newIdNum')"
        prop="curIdNum"
      >
        <el-input
          v-model="formData.curIdNum"
          maxlength="20"
          :placeholder="t('placeholder.newIdNum')"
          @blur="handleCurIdNumBlur"
        />
      </el-form-item>
    </el-form>

    <el-descriptions
      v-if="bindInfo || phoneBindInfo || infoLoading"
      v-loading="infoLoading"
      class="bind-info-descriptions"
      :title="t('userList.bindInfoTitle')"
      :column="2"
      border
    >
      <template v-if="type === AccountBindTypeEnum.PHONE">
        <el-descriptions-item :label="t('userList.oldAccountPhone')">
          <span class="bind-info-value">
            {{ phoneBindInfo?.targetMobile || '-' }}
          </span>
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.newAccountPhone')">
          <span class="bind-info-value">
            {{ phoneBindInfo?.curMobile || '-' }}
          </span>
        </el-descriptions-item>
      </template>

      <template v-else>
        <el-descriptions-item :label="t('userList.oldAccountEmail')">
          <span class="bind-info-value">
            {{ bindInfo?.targetEmail || '-' }}
          </span>
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.oldAccountOpenId')">
          <span class="bind-info-value">
            {{ bindInfo?.targetOpenId || '-' }}
          </span>
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.newAccountEmail')">
          <span class="bind-info-value">
            {{ bindInfo?.curEmail || '-' }}
          </span>
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.newAccountOpenId')">
          <span class="bind-info-value">
            {{ bindInfo?.curOpenId || '-' }}
          </span>
        </el-descriptions-item>
      </template>
    </el-descriptions>

    <template #footer>
      <el-button @click="handleClose">
        {{ t('buttons.cancel') }}
      </el-button>

      <el-button
        type="primary"
        :loading="loading"
        @click="handleSubmit"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

const title = computed(() => {
  switch (type.value) {
    case AccountBindTypeEnum.PHONE:
      return t('userList.setPhone')
    case AccountBindTypeEnum.GOOGLE:
      return t('userList.setGoogle')
    case AccountBindTypeEnum.APPLE:
      return t('userList.setIos')
    case AccountBindTypeEnum.FACEBOOK:
      return t('userList.setFacebook')
    default:
      return ''
  }
})

import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'

import {
  getUserPhoneBindInfo,
  getUserSingleBindTypeInfo,
  updateUserPhone,
  updateUserSingleBindType,
  type UserPhoneBindInfoResp,
  type UserSingleBindTypeInfoResp
} from '@/api/user'
import { AccountBindTypeEnum } from '@/constants/common'
import { NewUserListTableRow } from '@/views/user/list/types'

const { t } = useI18n()

const userId = ref('')

const emit = defineEmits<{
  (e: 'success'): void
}>()
const visible = ref(false)
const formRef = ref<FormInstance>()
const loading = ref(false)
const type = ref<AccountBindTypeEnum>()
const formData = reactive({
  targetIdNum: '',
  curIdNum: ''
})

const bindInfo = ref<UserSingleBindTypeInfoResp | null>(null)
const phoneBindInfo = ref<UserPhoneBindInfoResp | null>(null)
const infoLoading = ref(false)

const formRules: FormRules = {
  curIdNum: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const handleClose = () => {
  visible.value = false
  formData.targetIdNum = ''
  formData.curIdNum = ''
  bindInfo.value = null
  phoneBindInfo.value = null
  infoLoading.value = false
  formRef.value?.clearValidate()
}

const handleCurIdNumBlur = async () => {
  if (!formData.curIdNum) {
    bindInfo.value = null
    phoneBindInfo.value = null
    return
  }

  infoLoading.value = true
  try {
    if (type.value === AccountBindTypeEnum.PHONE) {
      const res = await getUserPhoneBindInfo({
        targetIdNum: formData.targetIdNum,
        curIdNum: formData.curIdNum
      })

      if (!res.success) {
        ElMessage.error(res.message || t('operation.failed'))
        phoneBindInfo.value = null
        return
      }
      phoneBindInfo.value = res.result
      bindInfo.value = null
      return
    }

    const res = await getUserSingleBindTypeInfo({
      type: type.value!,
      targetIdNum: formData.targetIdNum,
      curIdNum: formData.curIdNum
    })

    if (!res.success) {
      ElMessage.error(res.message || t('operation.failed'))
      bindInfo.value = null
      return
    }
    bindInfo.value = res.result
    phoneBindInfo.value = null
  } catch (error: any) {
    ElMessage.error(error.message || t('operation.failed'))
    bindInfo.value = null
    phoneBindInfo.value = null
    console.error(error)
  } finally {
    infoLoading.value = false
  }
}

const handleSubmit = async () => {
  if (!formRef.value) {
    return
  }

  await formRef.value.validate(async valid => {
    if (!valid) {
      return
    }

    loading.value = true
    try {
      const res = await (type.value === AccountBindTypeEnum.PHONE
        ? updateUserPhone(formData)
        : updateUserSingleBindType({
            type: type.value,
            ...formData
          }))

      if (!res.success) {
        ElMessage.error(res.message || t('operation.failed'))
        return
      }
      ElMessage.success(t('operation.success'))
      emit('success')
      handleClose()
    } catch (error: any) {
      ElMessage.error(error.message || t('operation.failed'))
      console.error(error)
    } finally {
      loading.value = false
    }
  })
}

defineExpose({
  open(typeVal: AccountBindTypeEnum, userInfo: NewUserListTableRow) {
    type.value = typeVal
    userId.value = userInfo.id
    formData.targetIdNum = userInfo.idNum
    visible.value = true
  }
})
</script>

<style scoped lang="scss">
.bind-info-descriptions {
  margin-top: 16px;

  :deep(.el-descriptions__label) {
    width: 120px;
    white-space: nowrap;
  }

  :deep(.el-descriptions__content) {
    word-break: break-all;
    overflow-wrap: anywhere;
    white-space: normal;
  }
}

.bind-info-value {
  display: inline-block;
  max-width: 100%;
  word-break: break-all;
  overflow-wrap: anywhere;
  white-space: normal;
}
</style>
