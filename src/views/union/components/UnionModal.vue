<script setup lang="ts">
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import type { Union, UnionFormData } from '@/views/union/types'
import { nextTick, reactive, ref } from 'vue'

import { addUnion, updateUnion } from '@/api/union'
import { t } from '@/plugins/i18n'

import UserListModal from '@/views/wallet/withdrawalAndPoint/accountBillList/components/UserListModal.vue'
import countryCodeList from '../countryCodeList.json'

interface Props {
  isEditing?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isEditing: false
})

const emit = defineEmits<{
  ok: []
}>()

// 弹窗状态
const visible = ref(false)
const loading = ref(false)

// 表单数据
const formData = reactive<UnionFormData>({
  userId: '',
  name: '',
  shortCountryCode: '',
  remark: '',
  unionId: undefined
})

// 用户选择相关
const linkContent = reactive({
  link: '',
  linkName: ''
})

// 表单引用
const formRef = ref<FormInstance>()
const userListModalRef = ref()

// 表单验证规则
const rules: FormRules = {
  name: [
    { required: true, message: t('union.unionNameRequired'), trigger: 'blur' }
  ],
  shortCountryCode: [
    {
      required: true,
      message: t('union.countryCodeRequired'),
      trigger: 'change'
    }
  ]
}

// 打开弹窗
const open = (record?: Union) => {
  visible.value = true

  if (record && record.id) {
    // 编辑模式
    Object.assign(formData, {
      userId: record.userId || '',
      name: record.name || '',
      shortCountryCode: record.shortCountryCode || '',
      remark: record.remark || '',
      unionId: record.id
    })

    linkContent.link = record.userId || ''
    linkContent.linkName = record.nickname || ''
  } else {
    // 新增模式
    resetForm()
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    userId: '',
    name: '',
    shortCountryCode: '',
    remark: '',
    unionId: undefined
  })

  linkContent.link = ''
  linkContent.linkName = ''

  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

// 关闭弹窗
const handleClose = () => {
  visible.value = false
  resetForm()
}

// 确认提交
const handleOk = async () => {
  // 基础验证
  if (!linkContent.link) {
    ElMessage.warning(t('union.pleaseSelectUser'))
    return
  }

  try {
    // 表单验证
    await formRef.value?.validate()
    loading.value = true

    const submitData = {
      ...formData,
      userId: linkContent.link
    }

    let res

    if (props.isEditing) {
      // 编辑模式
      res = await updateUnion({
        name: formData.name,
        userId: formData.userId,
        unionId: formData.unionId,
        remark: formData.remark,
        shortCountryCode: formData.shortCountryCode
      })
    } else {
      // 新增模式
      res = await addUnion(submitData)
    }

    if (res.success) {
      ElMessage.success(res.message || t('union.operationSuccess'))
      emit('ok')
      handleClose()
    } else {
      ElMessage.warning(res.message || t('union.operationFailed'))
    }
  } catch {
    ElMessage.error(t('union.operationFailed'))
  } finally {
    loading.value = false
  }
}

// 选择用户
const selectUser = () => {
  userListModalRef.value?.open()
}

// 用户选择回调
const handleSelectUser = (user: { id: string; nickname: string }) => {
  linkContent.link = user.id
  linkContent.linkName = user.nickname
}

defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="isEditing ? t('union.editUnion') : t('union.addUnion')"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item :label="t('union.selectUser')">
        <el-button
          type="primary"
          :disabled="isEditing"
          @click="selectUser"
        >
          {{ linkContent.linkName || t('union.pleaseSelect') }}
        </el-button>
      </el-form-item>

      <el-form-item
        :label="t('union.unionNameLabel')"
        prop="name"
      >
        <el-input
          v-model="formData.name"
          :placeholder="t('union.unionNamePlaceholder')"
        />
      </el-form-item>

      <el-form-item
        :label="t('union.countryCodeLabel')"
        prop="shortCountryCode"
      >
        <el-select
          v-model="formData.shortCountryCode"
          :placeholder="t('union.countryCodePlaceholder')"
          filterable
          style="width: 100%"
        >
          <el-option
            v-for="country in countryCodeList"
            :key="country.shortCountryCode"
            :label="country.name"
            :value="country.shortCountryCode"
          />
        </el-select>
      </el-form-item>

      <el-form-item :label="t('union.remarkLabel')">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          :placeholder="t('union.remarkPlaceholder')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleClose"> {{ t('buttons.cancel') }} </el-button>

      <el-button
        type="primary"
        :loading="loading"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>

    <!-- 用户选择弹窗 -->
    <UserListModal
      ref="userListModalRef"
      :handle-select-user="handleSelectUser"
    />
  </el-dialog>
</template>
