<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

import {
  addSpecificConfig,
  disabledBatchWhiteBlackList,
  editSpecificConfig,
  getAllAttributeTypes,
  getBusinessConfigList
} from '@/api/platform/whiteBlackList'

import { AttributeTypeEnum, ListCategoryEnum } from '../types'
import { BusinessConfigRecord, SpecificConfigRecord } from '../types'
import { ConfigStatus } from '@/constants/common'
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()

// v-model for visibility
const visible = defineModel<boolean>({ default: false })

// emits
const emit = defineEmits<{
  ok: []
  cancel: []
}>()

// form state
const formRef = ref()
const confirmLoading = ref(false)
const form = ref<SpecificConfigRecord>({
  configValue: '',
  businessGroup: '',
  businessName: '',
  updateBy: userStore.user?.username || '',
  listCategory: ListCategoryEnum.WHITELIST,
  isActive: ConfigStatus.ON,
  businessDescription: '',
  attributeType: AttributeTypeEnum.ID_NUM_ACCOUNT
})

const title = computed(() =>
  batchDisable.value
    ? t('buttons.disabledBatch')
    : isEdit.value
      ? t('whiteBlackList.editSpecificConfig')
      : t('whiteBlackList.addSpecificConfig')
)

const rules = ref({
  businessName: [
    {
      required: true,
      message: t('whiteBlackList.messages.pleaseSelectBusinessName'),
      trigger: 'change'
    }
  ],
  attributeType: [
    {
      required: true,
      message: t('whiteBlackList.messages.pleaseSelectAttributeType'),
      trigger: 'change'
    }
  ],
  configValue: [
    {
      required: true,
      message: t('whiteBlackList.messages.pleaseInputConfigValue'),
      trigger: 'blur'
    }
  ]
})

const isEdit = ref(false)
const editDisable = ref(false)

// 业务列表
const businessList = ref<Array<BusinessConfigRecord>>([])
// 实体类型列表
const attributeTypes = ref<Array<{ name: string; description: string }>>([])

// 名单类型选项
const listCategoryOptions = [
  {
    label: t('whiteBlackList.listCategory.whiteList'),
    value: 'WHITELIST'
  },
  {
    label: t('whiteBlackList.listCategory.blackList'),
    value: 'BLACKLIST'
  }
]

// 加载业务列表
const loadBusinessList = async () => {
  try {
    const res = await getBusinessConfigList({})

    if (res.success && res.result) {
      businessList.value = res.result || []
    }
  } catch (error) {
    console.error(error)
    message(t('whiteBlackList.messages.loadBusinessListFailed'), {
      type: 'error'
    })
  }
}

// 加载实体类型
const loadAttributeTypes = async () => {
  try {
    const res = await getAllAttributeTypes()

    if (res.success && res.result) {
      attributeTypes.value = res.result
    }
  } catch (error) {
    console.error(error)
    message(t('whiteBlackList.messages.loadAttributeTypesFailed'), {
      type: 'error'
    })
  }
}

const batchDisable = ref(false)

// 处理业务选择
const handleBusinessSelect = (value: string) => {
  const selectedBusiness = businessList.value.find(
    item => item.businessName === value
  )

  if (selectedBusiness) {
    form.value.businessGroup = selectedBusiness.businessGroup
    form.value.listCategory = selectedBusiness.listCategory
    form.value.businessDescription = selectedBusiness.businessDescription
  }
}

const open = (record?: BusinessConfigRecord, isBatchDisable = false) => {
  visible.value = true
  isEdit.value = !!record?.id
  editDisable.value = !!record?.id
  batchDisable.value = isBatchDisable

  nextTick(() => {
    if (record) {
      Object.assign(form.value, record)
      form.value.updateBy = userStore.user?.username || ''
    } else {
      resetForm()
    }
  })
}

// 组件挂载时加载数据
onMounted(() => {
  loadBusinessList()
  loadAttributeTypes()
})

const resetForm = () => {
  Object.assign(form.value, {
    businessGroup: '',
    businessName: '',
    listCategory: ListCategoryEnum.WHITELIST,
    businessDescription: '',
    configValue: '',
    attributeType: AttributeTypeEnum.ID_NUM_ACCOUNT
  })
}

const close = () => {
  visible.value = false
  resetForm()
}

const handleCancel = () => {
  emit('cancel')
  close()
}

// 构建提交数据
const buildSubmitData = () => ({
  ...form.value
})

// 提交数据
const submitData = async (formData: any) => {
  try {
    let res: ApiBaseResponse<unknown>

    if (batchDisable.value) {
      // 批量失效白名单/黑名单
      res = await disabledBatchWhiteBlackList(formData)
    } else if (isEdit.value) {
      // 编辑配置
      res = await editSpecificConfig(formData)
    } else {
      // 添加配置
      res = await addSpecificConfig(formData)
    }

    if (res.success) {
      message(t('operation.success'), {
        type: 'success'
      })
      return true
    }
    message(t('operation.failed'), {
      type: 'warning'
    })
    return false
  } catch (error) {
    console.error(error)
    message(t('operation.pleaseRetry'), {
      type: 'error'
    })
    return false
  }
}

// 主处理函数
const handleOk = async () => {
  try {
    // Element Plus 表单验证
    await formRef.value?.validate()
    confirmLoading.value = true

    // 构建提交数据
    const formData = buildSubmitData()

    // 提交数据
    const success = await submitData(formData)

    if (success) {
      emit('ok')
      close()
    }
  } catch (error) {
    console.error(error)
    message(t('operation.pleaseRetry'), {
      type: 'error'
    })
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="800"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item
        :label="t('whiteBlackList.label.businessName')"
        prop="businessName"
      >
        <el-select
          v-model="form.businessName"
          :placeholder="t('placeholder.enterBusinessName')"
          :disabled="editDisable"
          style="width: 100%"
          @change="handleBusinessSelect"
        >
          <el-option
            v-for="item in businessList"
            :key="item.businessName"
            :label="item.businessName"
            :value="item.businessName"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('whiteBlackList.label.businessGroup')"
        prop="businessGroup"
      >
        <el-input
          v-model="form.businessGroup"
          :placeholder="t('placeholder.enterBusinessGroup')"
          :disabled="true"
        />
      </el-form-item>

      <el-form-item
        :label="t('whiteBlackList.label.listCategory')"
        prop="listCategory"
      >
        <el-select
          v-model="form.listCategory"
          :placeholder="t('placeholder.selectListCategory')"
          :disabled="true"
          style="width: 100%"
        >
          <el-option
            v-for="option in listCategoryOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('whiteBlackList.label.businessDescription')"
        prop="businessDescription"
      >
        <el-input
          v-model="form.businessDescription"
          type="textarea"
          :rows="3"
          :placeholder="t('placeholder.description')"
          :disabled="true"
        />
      </el-form-item>

      <el-divider>{{ t('whiteBlackList.fieldsToInput') }}</el-divider>

      <el-form-item
        :label="t('whiteBlackList.label.attributeType')"
        prop="attributeType"
      >
        <el-select
          v-model="form.attributeType"
          :placeholder="t('placeholder.selectAttributeType')"
          :disabled="editDisable"
          style="width: 100%"
        >
          <el-option
            v-for="item in attributeTypes"
            :key="item.name"
            :label="`${item.name}(${item.description})`"
            :value="item.name"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('whiteBlackList.label.configValue')"
        prop="configValue"
      >
        <el-input
          v-model="form.configValue"
          :placeholder="t('placeholder.enterConfigValue')"
          :disabled="editDisable"
        />
      </el-form-item>

      <el-form-item
        v-if="!batchDisable"
        :label="t('whiteBlackList.label.isActive')"
        prop="isActive"
      >
        <el-switch
          v-model="form.isActive"
          :active-value="ConfigStatus.ON"
          :inactive-value="ConfigStatus.OFF"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleCancel">{{ t('buttons.close') }}</el-button>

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
