<script setup lang="ts">
import type {
  ApproveSuperParams,
  Emits,
  FormData,
  Props
} from '@/types/anchor/ultimateViewList'
import { computed, nextTick, reactive, ref, watch } from 'vue'
import type { FormInstance } from 'element-plus'
import { approveSuper } from '@/api/anchorManage/ultimateViewList'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const props = withDefaults(defineProps<Props>(), {
  title: t('anchor.ultimateViewList.edit')
})

const emit = defineEmits<Emits>()

// 表单引用
const formRef = ref<FormInstance>()

// 视频引用
const videoRef = ref<HTMLVideoElement>()

// 加载状态
const confirmLoading = ref(false)

// 计算属性：对话框可见性
const dialogVisible = computed({
  get: () => props.visible,
  set: value => emit('update:visible', value)
})

const pick = (
  obj: Record<string, unknown>,
  ...keys: string[]
): Record<string, unknown> => {
  const result: Record<string, unknown> = {}

  keys.forEach(key => {
    if (obj.hasOwnProperty(key)) {
      result[key] = obj[key]
    }
  })
  return result
}

// 表单数据
const formData = reactive<FormData>({
  nickname: '',
  idNum: '',
  unionName: '',
  videoUrl: '',
  qualityStatus: '',
  simpleReviewRemark: ''
})

// 监听 rowData 变化，初始化表单数据
const initFormData = () => {
  if (props.rowData) {
    const record = props.rowData

    // 设置基本信息
    formData.nickname = record.nickname || ''
    formData.idNum = String(record.idNum || '')
    formData.unionName = record.unionName || ''
    formData.videoUrl = record.videoUrl || ''
    formData.qualityStatus = String(record.qualityStatus || '')
    formData.simpleReviewRemark = record.simpleReviewRemark || ''

    // 使用 nextTick 确保表单已渲染后再设置字段值
    nextTick(() => {
      const data = pick(
        record as Record<string, unknown>,
        'nickname',
        'idNum',
        'unionName',
        'videoUrl',
        'qualityStatus',
        'simpleReviewRemark'
      )

      // 直接更新 formData，因为使用了 v-model 绑定
      Object.assign(formData, data)
    })
  }
}

// 监听 visible 变化，当弹窗打开时初始化数据
watch(
  () => props.visible,
  newVisible => {
    if (newVisible) {
      initFormData()
    }
  }
)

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

    // 获取表单数据
    const values = { ...formData }

    // 合并原始数据和表单数据
    const submitDataObj = Object.assign({}, props.rowData, values)

    // 调用审核API
    const response = await approveSuper(submitDataObj)

    if (response.success) {
      message(response.message || t('anchor.ultimateViewList.auditSuccess'), {
        type: 'success'
      })
      emit('success')
      handleCancel()
      return true
    }

    message(response.message || t('anchor.ultimateViewList.auditFailed'), {
      type: 'warning'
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

// 视频错误处理
const handleVideoError = (event: Event) => {
  message(t('anchor.ultimateViewList.videoPlayFailed'), { type: 'error' })
}

// 暴露方法给父组件
defineExpose({
  resetForm,
  initFormData
})
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    :title="t('anchor.ultimateViewList.auditEdit')"
    width="800px"
    :before-close="handleCancel"
  >
    <div v-loading="confirmLoading">
      <el-form
        ref="formRef"
        :model="formData"
        label-width="120px"
      >
        <el-form-item
          :label="t('anchor.ultimateViewList.nickname')"
          prop="nickname"
        >
          <el-input
            v-model="formData.nickname"
            disabled
            clearable
          />
        </el-form-item>

        <el-form-item
          :label="t('anchor.ultimateViewList.idNumber')"
          prop="idNum"
        >
          <el-input
            v-model="formData.idNum"
            disabled
            clearable
          />
        </el-form-item>

        <el-form-item
          :label="t('anchor.ultimateViewList.unionName')"
          prop="unionName"
        >
          <el-input
            v-model="formData.unionName"
            disabled
            clearable
          />
        </el-form-item>

        <el-form-item
          :label="t('anchor.ultimateViewList.videoUrl')"
          prop="videoUrl"
        >
          <el-input
            v-model="formData.videoUrl"
            :placeholder="t('anchor.ultimateViewList.videoUrlRequired')"
            clearable
          />
        </el-form-item>

        <el-form-item
          :label="t('anchor.ultimateViewList.watchVideo')"
          prop="videoPreview"
        >
          <div
            v-show="formData.videoUrl"
            style="width: 350px; height: 200px"
          >
            <video
              ref="videoRef"
              :key="formData.videoUrl"
              controls
              style="width: 100%; height: 100%"
              @error="handleVideoError"
            >
              <source
                :src="formData.videoUrl"
                type="video/mp4"
              />
              {{ t('anchor.ultimateViewList.videoNotSupported') }}
            </video>
          </div>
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

        <el-form-item :label="t('common.remark')">
          <el-input
            v-model="formData.simpleReviewRemark"
            type="textarea"
          />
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

  .el-button {
    margin-left: 8px;
  }
}
</style>
