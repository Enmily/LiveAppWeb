<script setup lang="ts">
import {
  addAnchorSpecialPolicyApi,
  editAnchorSpecialPolicyApi,
  queryAreaCodeAndProductIdByAnchorId
} from '@/api/anchorManage/anchorSpecialPolicy'
import { computed, nextTick, ref } from 'vue'
import { EditParamsType } from '../types'
import { getAreaOptions } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const isEdit = ref(false)
const visible = ref(false)
const formRef = ref<ElFormInstance>()
const confirmLoading = ref(false)
const productIdList = ref([])

const formModel = ref<EditParamsType>({
  anchorIdNum: null,
  areaCode: null,
  productId: null
})

// 主播ID失去焦点时获取区域和特殊政策选项
const handleAnchorIdBlur = async () => {
  const anchorIdNum = formModel.value.anchorIdNum

  if (!anchorIdNum) {
    return
  }

  try {
    const res = await queryAreaCodeAndProductIdByAnchorId({
      anchorIdNum: anchorIdNum
    })

    if (res.resultCode === 1) {
      formModel.value.areaCode = res.result.areaCode || ''

      if (res.result.productId && Array.isArray(res.result.productId)) {
        productIdList.value = res.result.productId
      } else {
        productIdList.value = []
      }

      // 编辑模式下保留原有的特殊政策值，新增模式下清空
      if (!isEdit.value) {
        formModel.value.productId = ''
      }
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), { type: 'error' })
  }
}

const formRules: ElFormRules = {
  anchorIdNum: [
    {
      required: true,
      message: t('anchorSpecialPolicy.pleaseFillAnchorId')
    }
  ],
  areaCode: [
    {
      required: true,
      message: t('anchorSpecialPolicy.pleaseFillArea')
    }
  ],
  productId: [
    {
      required: true,
      message: t('anchorSpecialPolicy.pleaseFillSpecialPolicy')
    }
  ]
}

const addPolicy = () => {
  reset()
  visible.value = true
  isEdit.value = false
}

const editPolicy = row => {
  reset()
  visible.value = true
  isEdit.value = true
  nextTick(() => {
    formModel.value.id = row.id || ''
    formModel.value.productId = row.productId || ''
    formModel.value.anchorIdNum = row.anchorIdNum || ''
    formModel.value.areaCode = row.areaCode || ''
    handleAnchorIdBlur()
  })
}

const props = defineProps<{
  fetchData: () => void
}>()

const reset = () => {
  formRef.value?.resetFields()
}

const close = () => {
  reset()
  visible.value = false
}

const handleOk = async () => {
  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  confirmLoading.value = true

  try {
    const editFormData = {
      ...formModel.value
    }

    const res = isEdit.value
      ? await editAnchorSpecialPolicyApi(editFormData)
      : await addAnchorSpecialPolicyApi(editFormData)

    if (res.resultCode === 1) {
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

const title = computed(
  () => `${isEdit.value ? t('buttons.edit') : t('buttons.add')}`
)

defineExpose({ addPolicy, editPolicy })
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
        :label="t('common.anchorId')"
        prop="anchorIdNum"
      >
        <el-input
          v-model="formModel.anchorIdNum"
          :disabled="isEdit"
          @blur="handleAnchorIdBlur"
        />
      </el-form-item>

      <el-form-item
        :label="t('common.regions')"
        prop="areaCode"
      >
        <el-select
          v-model="formModel.areaCode"
          disabled
        >
          <el-option
            v-for="item in getAreaOptions()"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('anchorSpecialPolicy.specialPolicy')"
        prop="productId"
      >
        <el-select
          v-model="formModel.productId"
          clearable
          filterable
        >
          <el-option
            v-for="item in productIdList"
            :key="item.productId"
            :label="item.productName"
            :value="item.productId"
          />
        </el-select>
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
  </el-dialog>
</template>
