<script setup lang="ts">
import { GameAddFormData, GameEditFormData, GameListItem } from '../types'
import { addGame, updateGame } from '@/api/game/list'
import { computed, nextTick, ref } from 'vue'
import {
  getGameTypeListOptions,
  getServiceProviderOptions,
  getStatusOptions
} from '../columnsConfig'
import { COUNTRY_OPTIONS } from '@/constants/common'
import CountryCascader from '@/components/common/CountryCascader.vue'
import ImageUpload from '@/components/common/ImageUpload.vue'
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

const countries = ref<string[][]>([])
const visible = ref(false)
const loading = ref(false)
const type = ref<'add' | 'edit'>('add')
const formRef = ref<ElFormInstance>()
const formData = ref<GameAddFormData | GameEditFormData>({
  type: '',
  name: '',
  previewUrl: '',
  bgUrl: '',
  canImmersive: false,
  gameId: '',
  gameType: undefined,
  supportSeven: 0,
  supportFull: 0,
  isZip: 0,
  zipActive: 0,
  status: undefined,
  sort: undefined,
  countryList: null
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
  ],
  type: [{ required: true, message: t('validator.required'), trigger: 'blur' }],
  countryList: [
    { required: true, message: t('validator.required'), trigger: 'change' }
  ]
}

const resetForm = () => {
  formRef.value?.resetFields()
  countries.value = []
}

// 将后端返回的最后一级值转换为完整的层级路径
const convertCountriesToCascaderFormat = (
  countryValues: string[]
): string[][] => {
  if (!countryValues || countryValues.length === 0) {
    return []
  }

  const result: string[][] = []

  countryValues.forEach(value => {
    // 如果是顶级选项（TR、OTHER、ALL），直接返回单级数组
    if (value === 'TR' || value === 'OTHER' || value === 'ALL') {
      result.push([value])
      return
    }

    // 查找该值属于哪个父级
    for (const parentOption of [...COUNTRY_OPTIONS]) {
      if (parentOption.children) {
        const childOption = parentOption.children.find(
          child => child.value === value
        )

        if (childOption) {
          result.push([parentOption.value, childOption.value])
          break
        }
      }
    }
  })

  return result
}

const open = (modalType: 'add' | 'edit', row?: GameListItem) => {
  visible.value = true
  type.value = modalType
  nextTick(() => {
    if (modalType === 'edit' && row) {
      formData.value = {
        type: row.type,
        id: row.id,
        name: row.name,
        previewUrl: row.previewUrl,
        bgUrl: row.bgUrl || '',
        canImmersive: row.canImmersive || false,
        gameId: row.gameId,
        gameType: row.gameType,
        supportSeven: row.supportSeven,
        supportFull: row.supportFull,
        isZip: row.isZip,
        zipActive: row.zipActive,
        status: row.status,
        sort: row.sort,
        countryList: row.countryList || []
      }
      if (row.countryList && Array.isArray(row.countryList)) {
        countries.value = convertCountriesToCascaderFormat(
          row?.countryList || []
        )
      } else {
        countries.value = []
      }
    }
  })
}

const close = () => {
  resetForm()
  formData.value = {
    type: '',
    name: '',
    previewUrl: '',
    bgUrl: '',
    canImmersive: false,
    gameId: '',
    gameType: undefined,
    supportSeven: 0,
    supportFull: 0,
    isZip: 0,
    zipActive: 0,
    status: undefined,
    sort: 0,
    countryList: null
  }
  visible.value = false
}

const handleConfirm = async () => {
  try {
    await formRef.value?.validate()
  } catch (e) {
    console.error(e)
    return
  }

  try {
    loading.value = true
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

const modalTitle = computed(() =>
  type.value === 'add' ? t('game.list.addGame') : t('game.list.editGame')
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
      <el-form-item
        :label="t('game.list.gameType')"
        prop="type"
      >
        <el-select
          v-model="formData.type"
          style="width: 100%"
        >
          <el-option
            v-for="option in getGameTypeListOptions()"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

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
          <ImageUpload
            v-model="formData.bgUrl"
            :label="t('game.list.bgUrl')"
            prop="bgUrl"
          />
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.canImmersive')"
            prop="canImmersive"
          >
            <el-switch
              v-model="formData.canImmersive"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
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
                v-for="option in getServiceProviderOptions()"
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
                v-for="option in getStatusOptions()"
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

        <el-form-item
          :label="t('game.list.country')"
          prop="countryList"
        >
          <CountryCascader
            v-model="countries"
            item-style="width: 100%"
            :label="''"
            @change="(val: string[]) => (formData.countryList = val)"
          />
        </el-form-item>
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
