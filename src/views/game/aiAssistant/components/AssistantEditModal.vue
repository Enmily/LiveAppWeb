<script setup lang="ts">
import {
  type AssistantCreateReq,
  type AssistantRecord,
  type EffectItem,
  type EffectMap,
  LANGUAGE_OPTIONS,
  REGION_OPTIONS,
  REQUIRED_PROMPT_PLACEHOLDERS,
  STYLE_TAG_OPTIONS,
  WIN_TYPE_KEYS,
  type WinTypeKey
} from '../types'
import type { FormRules } from 'element-plus'
import { computed, nextTick, reactive, ref } from 'vue'
import { createAssistant, updateAssistant } from '@/api/game/aiAssistant'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'AssistantEditModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

interface FormState {
  id?: number
  code: string
  name: string
  avatarUrl?: string
  styleTags: string[]
  intro?: string
  promptTemplate: string
  effects: Record<WinTypeKey, EffectItem>
  supportGameIds: number[]
  region: string
  language: string
  isDefault: boolean
  sortOrder: number
  remark?: string
}

const buildEmptyEffects = (): Record<WinTypeKey, EffectItem> =>
  WIN_TYPE_KEYS.reduce(
    (acc, k) => {
      acc[k] = { animationUrl: '', soundUrl: '', duration: undefined }
      return acc
    },
    {} as Record<WinTypeKey, EffectItem>
  )

const visible = ref(false)
const confirmLoading = ref(false)
const type = ref<'add' | 'edit'>('add')
const formRef = ref<ElFormInstance>()

const formData = reactive<FormState>({
  code: '',
  name: '',
  avatarUrl: '',
  styleTags: [],
  intro: '',
  promptTemplate: '',
  effects: buildEmptyEffects(),
  supportGameIds: [1121],
  region: 'GLOBAL',
  language: 'zh-CN',
  isDefault: false,
  sortOrder: 0,
  remark: ''
})

const supportGameIdsText = ref('1121')

/** prompt 占位符校验：返回缺失列表 */
const missingPlaceholders = computed(() =>
  REQUIRED_PROMPT_PLACEHOLDERS.filter(p => !formData.promptTemplate?.includes(p))
)

const rules = computed<FormRules>(() => ({
  code: [
    {
      required: true,
      pattern: /^[A-Z0-9_]{2,64}$/,
      message: t('aiAssistant.validate.code'),
      trigger: 'blur'
    }
  ],
  name: [
    {
      required: true,
      message: t('aiAssistant.validate.nameRequired'),
      trigger: 'blur'
    }
  ],
  promptTemplate: [
    {
      required: true,
      validator: (_rule, value, callback) => {
        if (!value || value.trim() === '') {
          callback(new Error(t('aiAssistant.validate.promptRequired')))
          return
        }
        if (missingPlaceholders.value.length > 0) {
          callback(
            new Error(
              t('aiAssistant.validate.promptMissing', {
                list: missingPlaceholders.value.join(',')
              })
            )
          )
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  language: [
    {
      required: true,
      message: t('aiAssistant.validate.languageRequired'),
      trigger: 'change'
    }
  ]
}))

const resetForm = () => {
  formRef.value?.resetFields()
  Object.assign(formData, {
    id: undefined,
    code: '',
    name: '',
    avatarUrl: '',
    styleTags: [],
    intro: '',
    promptTemplate: '',
    effects: buildEmptyEffects(),
    supportGameIds: [1121],
    region: 'GLOBAL',
    language: 'zh-CN',
    isDefault: false,
    sortOrder: 0,
    remark: ''
  })
  supportGameIdsText.value = '1121'
}

const open = (modalType: 'add' | 'edit', row?: AssistantRecord) => {
  visible.value = true
  type.value = modalType
  resetForm()

  nextTick(() => {
    if (modalType === 'edit' && row) {
      const eff = buildEmptyEffects()
      const incoming = (row.effects ?? {}) as EffectMap
      WIN_TYPE_KEYS.forEach(k => {
        if (incoming[k]) {
          eff[k] = { ...eff[k], ...incoming[k] }
        }
      })
      Object.assign(formData, {
        id: row.id,
        code: row.code ?? '',
        name: row.name ?? '',
        avatarUrl: row.avatarUrl ?? '',
        styleTags: row.styleTags ?? [],
        intro: row.intro ?? '',
        promptTemplate: row.promptTemplate ?? '',
        effects: eff,
        supportGameIds: row.supportGameIds ?? [1121],
        region: row.region ?? 'GLOBAL',
        language: row.language ?? 'zh-CN',
        isDefault: !!row.isDefault,
        sortOrder: row.sortOrder ?? 0,
        remark: row.remark ?? ''
      })
      supportGameIdsText.value = (row.supportGameIds ?? [1121]).join(',')
    }
  })
}

const close = () => {
  visible.value = false
  resetForm()
}

const parseGameIdsInput = (raw: string): number[] => {
  if (!raw || raw.trim() === '') {
    return []
  }
  return raw
    .split(/[,\s]+/)
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => Number(s))
    .filter(n => Number.isFinite(n) && n > 0)
}

const buildPayload = (): AssistantCreateReq => {
  const cleanEffects: EffectMap = {}
  WIN_TYPE_KEYS.forEach(k => {
    const item = formData.effects[k]
    if (item && (item.animationUrl || item.soundUrl || item.duration)) {
      cleanEffects[k] = {
        animationUrl: item.animationUrl || undefined,
        soundUrl: item.soundUrl || undefined,
        duration:
          item.duration === undefined || item.duration === null
            ? undefined
            : Number(item.duration)
      }
    }
  })

  return {
    code: formData.code.trim(),
    name: formData.name.trim(),
    avatarUrl: formData.avatarUrl?.trim() || undefined,
    styleTags: formData.styleTags,
    intro: formData.intro?.trim() || undefined,
    promptTemplate: formData.promptTemplate,
    effects: cleanEffects,
    supportGameIds: formData.supportGameIds,
    region: formData.region,
    language: formData.language,
    isDefault: formData.isDefault,
    sortOrder: formData.sortOrder,
    remark: formData.remark?.trim() || undefined
  }
}

const handleConfirm = async () => {
  formData.supportGameIds = parseGameIdsInput(supportGameIdsText.value)
  if (formData.supportGameIds.length === 0) {
    formData.supportGameIds = [1121]
  }

  try {
    await formRef.value?.validate()
  } catch (e) {
    console.error(e)
    return
  }

  try {
    confirmLoading.value = true
    if (type.value === 'add') {
      await createAssistant(buildPayload())
    } else {
      await updateAssistant({ ...buildPayload(), id: formData.id! })
    }
    message(t('tips.operateSuccess'), { type: 'success' })
    emits('confirm')
    close()
  } catch (e) {
    console.error(e)
  } finally {
    confirmLoading.value = false
  }
}

const handleCancel = () => {
  close()
  emits('cancel')
}

const modalTitle = computed(() =>
  type.value === 'add'
    ? t('aiAssistant.modal.addTitle')
    : t('aiAssistant.modal.editTitle')
)

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    width="780px"
    :title="modalTitle"
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-position="right"
      label-width="120px"
    >
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item
            :label="t('aiAssistant.field.code')"
            prop="code"
          >
            <el-input
              v-model="formData.code"
              :placeholder="t('aiAssistant.placeholder.code')"
              :disabled="type === 'edit'"
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('aiAssistant.field.name')"
            prop="name"
          >
            <el-input
              v-model="formData.name"
              :placeholder="t('aiAssistant.placeholder.name')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('aiAssistant.field.avatarUrl')"
            prop="avatarUrl"
          >
            <el-input
              v-model="formData.avatarUrl"
              :placeholder="t('aiAssistant.placeholder.avatarUrl')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('aiAssistant.field.styleTags')"
            prop="styleTags"
          >
            <el-select
              v-model="formData.styleTags"
              multiple
              filterable
              allow-create
              default-first-option
              :placeholder="t('aiAssistant.placeholder.styleTags')"
              style="width: 100%"
            >
              <el-option
                v-for="opt in STYLE_TAG_OPTIONS"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('aiAssistant.field.intro')"
            prop="intro"
          >
            <el-input
              v-model="formData.intro"
              type="textarea"
              :rows="2"
              :maxlength="1024"
              show-word-limit
              :placeholder="t('aiAssistant.placeholder.intro')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('aiAssistant.field.promptTemplate')"
            prop="promptTemplate"
          >
            <el-input
              v-model="formData.promptTemplate"
              type="textarea"
              :rows="10"
              :placeholder="t('aiAssistant.placeholder.promptTemplate')"
            />

            <div class="prompt-hint mt-1">
              <div>{{ t('aiAssistant.hint.requiredPlaceholders') }}</div>

              <div class="placeholders mt-1">
                <el-tag
                  v-for="p in REQUIRED_PROMPT_PLACEHOLDERS"
                  :key="p"
                  :type="
                    formData.promptTemplate?.includes(p) ? 'success' : 'danger'
                  "
                  size="small"
                  class="mr-1 mb-1"
                >
                  {{ p }}
                </el-tag>
              </div>
            </div>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item :label="t('aiAssistant.field.effects')">
            <div class="effects-grid">
              <div
                v-for="key in WIN_TYPE_KEYS"
                :key="key"
                class="effect-row"
              >
                <div class="effect-key">
                  <el-tag size="small">
                    {{ key }}
                  </el-tag>
                </div>

                <el-input
                  v-model="formData.effects[key].animationUrl"
                  :placeholder="t('aiAssistant.placeholder.animationUrl')"
                  size="small"
                />

                <el-input
                  v-model="formData.effects[key].soundUrl"
                  :placeholder="t('aiAssistant.placeholder.soundUrl')"
                  size="small"
                />

                <el-input-number
                  v-model="formData.effects[key].duration"
                  :min="0"
                  :step="100"
                  :placeholder="t('aiAssistant.placeholder.duration')"
                  size="small"
                  style="width: 110px"
                />
              </div>
            </div>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item :label="t('aiAssistant.field.supportGameIds')">
            <el-input
              v-model="supportGameIdsText"
              :placeholder="t('aiAssistant.placeholder.supportGameIds')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('aiAssistant.field.sortOrder')"
            prop="sortOrder"
          >
            <el-input-number
              v-model="formData.sortOrder"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('aiAssistant.field.region')"
            prop="region"
          >
            <el-select
              v-model="formData.region"
              style="width: 100%"
            >
              <el-option
                v-for="opt in REGION_OPTIONS"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('aiAssistant.field.language')"
            prop="language"
          >
            <el-select
              v-model="formData.language"
              style="width: 100%"
            >
              <el-option
                v-for="opt in LANGUAGE_OPTIONS"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('aiAssistant.field.isDefault')"
            prop="isDefault"
          >
            <el-switch
              v-model="formData.isDefault"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('aiAssistant.field.remark')"
            prop="remark"
          >
            <el-input
              v-model="formData.remark"
              :placeholder="t('aiAssistant.placeholder.remark')"
              :maxlength="255"
              show-word-limit
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <CustomButton @click="handleCancel">
        {{ t('buttons.cancel') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :loading="confirmLoading"
        @click="handleConfirm"
      >
        {{ t('buttons.confirm') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.prompt-hint {
  width: 100%;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.5;
}

.placeholders {
  display: flex;
  flex-wrap: wrap;
}

.effects-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.effect-row {
  display: grid;
  grid-template-columns: 80px 1fr 1fr 110px;
  gap: 8px;
  align-items: center;
}

.effect-key {
  display: flex;
  justify-content: flex-start;
}
</style>
