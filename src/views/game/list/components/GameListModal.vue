<script setup lang="ts">
import {
  GameAddFormData,
  GameEditFormData,
  GameListItem,
  GameServiceProviderEnum,
  GameStatus
} from '../types'
import { addGame, updateGame } from '@/api/game/list'
import { computed, ref } from 'vue'
import type { FormRules } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameListModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const type = ref<'add' | 'edit'>('add')
const formRef = ref<ElFormInstance>()
const formData = ref<GameAddFormData | GameEditFormData>({
  name: '',
  previewUrl: '',
  gameId: '',
  gameType: undefined,
  supportSeven: 0,
  supportFull: 0,
  isZip: 0,
  zipActive: 0,
  status: undefined,
  sort: undefined
})

const rules: FormRules = {
  name: [{ required: true, message: t('validator.required'), trigger: 'blur' }],
  gameId: [
    {
      pattern: /^\d+$/,
      message: t('game.list.validate.gameId'),
      trigger: 'blur'
    }
  ],
  gameType: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  status: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const gameTypeOptions = [
  {
    label: t('game.list.serviceProviders.baishun'),
    value: GameServiceProviderEnum.BAISHUN
  },
  {
    label: t('game.list.serviceProviders.reyou'),
    value: GameServiceProviderEnum.REYOU
  }
]

const statusOptions = [
  { label: t('game.list.online'), value: GameStatus.ON },
  { label: t('game.list.offline'), value: GameStatus.OFF }
]

const resetForm = () => {
  formRef.value?.resetFields()
}

const open = (modalType: 'add' | 'edit', row?: GameListItem) => {
  visible.value = true
  type.value = modalType
  if (modalType === 'edit' && row) {
    formData.value = {
      id: row.id,
      name: row.name,
      previewUrl: row.previewUrl,
      gameId: row.gameId,
      gameType: row.gameType,
      supportSeven: row.supportSeven,
      supportFull: row.supportFull,
      isZip: row.isZip,
      zipActive: row.zipActive,
      status: row.status,
      sort: row.sort
    }
  }
}

const close = () => {
  resetForm()
  formData.value = {
    name: '',
    previewUrl: '',
    gameId: '',
    gameType: undefined,
    supportSeven: 0,
    supportFull: 0,
    isZip: 0,
    zipActive: 0,
    status: undefined,
    sort: 0
  }
  visible.value = false
}

const handleConfirm = async () => {
  try {
    loading.value = true
    await formRef.value?.validate()
    if (type.value === 'add') {
      await addGame(formData.value)
    } else {
      await updateGame(formData.value as GameEditFormData)
    }
    close()
    emits('confirm')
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
  close()
  emits('cancel')
}

const modalTitle = computed(
  () =>
    `${type.value === 'add' ? t('game.list.addGame') : t('game.list.editGame')}`
)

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
            :label="t('game.list.gameName')"
            prop="name"
          >
            <el-input
              v-model="formData.name"
              :placeholder="t('game.list.placeholder.gameName')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.gameId')"
            prop="gameId"
          >
            <el-input
              v-model="formData.gameId"
              :placeholder="t('game.list.placeholder.gameId')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.previewUrl')"
            prop="previewUrl"
          >
            <el-input
              v-model="formData.previewUrl"
              :placeholder="t('game.list.placeholder.previewUrl')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.serviceProvider')"
            prop="gameType"
          >
            <el-select
              v-model="formData.gameType"
              :placeholder="t('game.list.placeholder.serviceProvider')"
              style="width: 100%"
            >
              <el-option
                v-for="option in gameTypeOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.status')"
            prop="status"
          >
            <el-select
              v-model="formData.status"
              :placeholder="t('game.list.placeholder.status')"
              style="width: 100%"
            >
              <el-option
                v-for="option in statusOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('game.list.supportSeven')"
            prop="supportSeven"
          >
            <el-switch
              v-model="formData.supportSeven"
              :active-value="1"
              :inactive-value="0"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('game.list.supportFull')"
            prop="supportFull"
          >
            <el-switch
              v-model="formData.supportFull"
              :active-value="1"
              :inactive-value="0"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('game.list.isZip')"
            prop="isZip"
          >
            <el-switch
              v-model="formData.isZip"
              :active-value="1"
              :inactive-value="0"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col
          v-if="formData.isZip === 1"
          :span="12"
        >
          <el-form-item
            :label="t('game.list.zipActive')"
            prop="zipActive"
          >
            <el-switch
              v-model="formData.zipActive"
              :active-value="1"
              :inactive-value="0"
              :active-text="t('status.enabled')"
              :inactive-text="t('status.disabled')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.sort')"
            prop="sort"
          >
            <el-input-number
              v-model="formData.sort"
              :min="0"
              style="width: 30%"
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
        {{ t('buttons.cancel') }}
      </el-button>

      <el-button
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
