<script setup lang="ts">
import { addLevelConfig, updateLevelConfig } from '@/api/user/levelConfig'
import { computed, ref } from 'vue'
import { LevelConfigFormData } from '../types'
import { levelTypeOptions } from '../columnsConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'LevelConfigModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const type = ref<'add' | 'edit'>('add')
const formRef = ref<ElFormInstance>()
const formData = ref<LevelConfigFormData>({
  levelType: undefined,
  levelNum: undefined,
  upgradeExperience: undefined,
  maxMember: undefined,
  rate: undefined
})
const rules = {
  levelType: [
    {
      required: true,
      message: t('user.levelConfig.placeholder.levelType'),
      trigger: 'blur'
    }
  ],
  levelNum: [
    {
      required: true,
      message: t('user.levelConfig.placeholder.level'),
      trigger: 'blur'
    }
  ],
  upgradeExperience: [
    {
      required: true,
      message: t('user.levelConfig.placeholder.upgradeExperience'),
      trigger: 'blur'
    }
  ]
}

const modalTitle = computed(
  () =>
    `${type.value === 'add' ? t('buttons.add') : t('buttons.edit')} ${t('user.levelConfig.title')}`
)

const open = (modalType: 'add' | 'edit', data?: LevelConfigFormData) => {
  if (modalType === 'edit' && data) {
    formData.value = {
      id: data.id,
      levelType: data.levelType,
      levelNum: data.levelNum,
      upgradeExperience: data.upgradeExperience,
      maxMember: data.maxMember,
      rate: data.rate
    }
  }
  type.value = modalType
  visible.value = true
}

const close = () => {
  formRef.value?.resetFields()
  visible.value = false
}

const handleConfirm = async () => {
  try {
    loading.value = true
    await formRef.value?.validate()
    if (type.value === 'add') {
      await addLevelConfig(formData.value)
    } else {
      await updateLevelConfig(formData.value)
    }
    emits('confirm')
    close()
  } catch (error) {
    message(t('tips.operateFailed'), {
      type: 'error'
    })
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  emits('cancel')
  close()
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="600px"
    :title="modalTitle"
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-position="right"
      label-width="auto"
    >
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form-item
            :label="t('user.levelConfig.levelType')"
            prop="levelType"
          >
            <el-select
              v-model="formData.levelType"
              :placeholder="$t('user.levelConfig.placeholder.levelType')"
            >
              <el-option
                v-for="item in levelTypeOptions()"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('user.levelConfig.level')"
            prop="levelNum"
          >
            <el-input-number
              v-model="formData.levelNum"
              :min="0"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('user.levelConfig.upgradeExperience')"
            prop="upgradeExperience"
          >
            <el-input-number
              v-model="formData.upgradeExperience"
              :min="0"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('user.levelConfig.maxMember')"
            prop="maxMember"
          >
            <el-input-number
              v-model="formData.maxMember"
              :min="0"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('user.levelConfig.rate')"
            prop="rate"
          >
            <el-input-number
              v-model="formData.rate"
              :min="0"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="handleCancel"
      >
        {{ $t('buttons.cancel') }}
      </el-button>

      <el-button
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ $t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
