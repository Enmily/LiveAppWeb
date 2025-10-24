<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { computed, reactive, ref } from 'vue'
import { addNewHire } from '@/api/anchorManage/ultimateViewList'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

// 定义组件属性
interface Props {
  visible: boolean
  title?: string
  qualityStatusOptions: { value: string; label: string }[]
}

// 定义组件事件
interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'success'): void
}

const props = withDefaults(defineProps<Props>(), {
  title: t('anchor.ultimateViewList.add')
})

const emit = defineEmits<Emits>()

// 表单引用
const formRef = ref<FormInstance>()

// 加载状态
const confirmLoading = ref(false)

// 计算属性：对话框可见性
const dialogVisible = computed({
  get: () => props.visible,
  set: value => emit('update:visible', value)
})

// 表单数据
const formData = reactive({
  idNums: '',
  qualityStatus: ''
})

// 表单验证规则
const rules: FormRules = {
  idNums: [
    {
      required: true,
      message: t('anchor.ultimateViewList.memberIdRequired'),
      trigger: 'blur'
    }
  ],
  qualityStatus: [
    {
      required: true,
      message: t('anchor.ultimateViewList.qualityStatusRequired'),
      trigger: 'change'
    }
  ]
}

// 取消操作
const handleCancel = () => {
  emit('update:visible', false)
  resetForm()
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.keys(formData).forEach(key => {
    formData[key] = ''
  })
}

// 表单校验
const validateForm = async (): Promise<boolean> => {
  if (!formRef.value) {
    return false
  }

  try {
    await formRef.value.validate()
    return true
  } catch (error) {
    console.error('表单校验失败:', error)
    return false
  }
}

// 提交数据
const submitData = async (): Promise<boolean> => {
  try {
    confirmLoading.value = true

    // 调用API提交数据
    const response = await addNewHire(formData)

    if (response.success) {
      message(t('anchor.ultimateViewList.addNewHireSuccess'), {
        type: 'success'
      })
      emit('success')
      handleCancel()
      return true
    }

    message(response.message || t('anchor.ultimateViewList.addNewHireFailed'), {
      type: 'error'
    })

    return false
  } catch (error) {
    console.error('提交失败:', error)
    message(t('anchor.ultimateViewList.submitFailed'), { type: 'error' })
    return false
  } finally {
    confirmLoading.value = false
  }
}

// 确认操作
const handleOk = async () => {
  // 先进行表单校验
  const isValid = await validateForm()

  if (!isValid) {
    return
  }

  // 校验通过后提交数据
  await submitData()
}

// 暴露方法给父组件
defineExpose({
  resetForm
})
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    :title="t('anchor.ultimateViewList.addNewHireModal')"
    width="800px"
    :before-close="handleCancel"
  >
    <div v-loading="confirmLoading">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="auto"
      >
        <el-form-item
          :label="t('anchor.ultimateViewList.memberId')"
          prop="idNums"
        >
          <el-input
            v-model="formData.idNums"
            :placeholder="t('anchor.ultimateViewList.memberIdPlaceholder')"
            clearable
          />
        </el-form-item>

        <el-form-item
          :label="t('anchor.ultimateViewList.qualityStatus')"
          prop="qualityStatus"
        >
          <el-select
            v-model="formData.qualityStatus"
            :placeholder="t('anchor.ultimateViewList.qualityStatusRequired')"
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="item in props.qualityStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">
          {{ t('buttons.cancel') }}
        </el-button>

        <el-button
          type="primary"
          :loading="confirmLoading"
          @click="handleOk"
        >
          {{ t('buttons.confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.dialog-footer {
  text-align: right;
}
</style>
