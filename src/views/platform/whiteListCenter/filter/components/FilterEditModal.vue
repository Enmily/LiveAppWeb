<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

import {
  type FilterCondition,
  FilterConditionRelation,
  type FilterRecord,
  FilterRefreshMode,
  FilterStatus,
  type RuleFieldDict
} from '../types'
import {
  createFilter,
  getFilterDetail,
  getRuleFields,
  updateFilter
} from '@/api/platform/whiteListCenter'
import { COUNTRY_OPTIONS_WITHOUT_ALL } from '@/constants/common'
import CountryCascader from '@/components/common/CountryCascader.vue'
import { useUserStore } from '@/store/modules/user'

type PlatformChoice = 'ALL' | 'IOS' | 'ANDROID'

const emit = defineEmits<{ ok: [] }>()
const userStore = useUserStore()

const visible = defineModel<boolean>({ default: false })
const formRef = ref()
const confirmLoading = ref(false)
const detailLoading = ref(false)
const ruleFields = ref<RuleFieldDict[]>([])
const countryGroups = ref<string[][]>([])
const platformChoice = ref<PlatformChoice>('ALL')

const isEdit = ref(false)
const editingFilterId = ref<number>()

const createEmptyCondition = (): FilterCondition => ({
  field: '',
  operator: '',
  value: ''
})

const form = ref({
  filterName: '',
  conditionRelation: FilterConditionRelation.ALL,
  conditions: [createEmptyCondition()] as FilterCondition[],
  refreshMode: FilterRefreshMode.DAILY,
  status: FilterStatus.ENABLE
})

const customDateRanges = ref<Record<number, [string, string] | undefined>>({})

const title = computed(() =>
  isEdit.value
    ? t('whiteListCenter.filter.editTitle')
    : t('whiteListCenter.filter.addTitle')
)

const getFieldMeta = (fieldCode: string) =>
  ruleFields.value.find(item => item.fieldCode === fieldCode)

const loadRuleFields = async () => {
  try {
    const res = await getRuleFields()

    if (res.success && res.result) {
      ruleFields.value = res.result
    }
  } catch (error) {
    console.error(error)
  }
}

const resetForm = () => {
  form.value = {
    filterName: '',
    conditionRelation: FilterConditionRelation.ALL,
    conditions: [createEmptyCondition()],
    refreshMode: FilterRefreshMode.DAILY,
    status: FilterStatus.ENABLE
  }
  platformChoice.value = 'ALL'
  countryGroups.value = []
  customDateRanges.value = {}
  editingFilterId.value = undefined
  isEdit.value = false
}

const parsePlatformChoice = (platform?: string): PlatformChoice => {
  if (!platform) {
    return 'ALL'
  }
  if (platform === 'IOS') {
    return 'IOS'
  }
  if (platform === 'ANDROID') {
    return 'ANDROID'
  }
  return 'ALL'
}

const parseRefreshMode = (mode?: string): FilterRefreshMode => {
  if (mode === FilterRefreshMode.MONTHLY || mode === 'WEEKLY') {
    return FilterRefreshMode.MONTHLY
  }
  return FilterRefreshMode.DAILY
}

const parseCountryGroups = (countryCode?: string) => {
  if (!countryCode) {
    countryGroups.value = []
    return
  }
  countryGroups.value = countryCode
    .split(',')
    .filter(Boolean)
    .map(code => [code])
}

const formatCountryCode = (codes: string[]) => codes.join(',')

const formatDateToDs = (dateStr: string) => {
  const normalized = dateStr.replace(/-/g, '')

  return Number(normalized)
}

const fillCustomDateRanges = (conditions: FilterCondition[]) => {
  const ranges: Record<number, [string, string] | undefined> = {}

  conditions.forEach((condition, index) => {
    if (
      condition.timeRange?.type === 'CUSTOM' &&
      condition.timeRange.startDs &&
      condition.timeRange.endDs
    ) {
      const start = String(condition.timeRange.startDs)
      const end = String(condition.timeRange.endDs)

      ranges[index] = [
        `${start.slice(0, 4)}-${start.slice(4, 6)}-${start.slice(6, 8)}`,
        `${end.slice(0, 4)}-${end.slice(4, 6)}-${end.slice(6, 8)}`
      ]
    }
  })
  customDateRanges.value = ranges
}

const applyDetail = (detail: FilterRecord) => {
  form.value = {
    filterName: detail.filterName,
    conditionRelation: detail.conditionRelation || FilterConditionRelation.ALL,
    conditions: detail.conditionJson?.conditions?.length
      ? detail.conditionJson.conditions.map(item => ({ ...item }))
      : [createEmptyCondition()],
    refreshMode: parseRefreshMode(detail.refreshMode),
    status: detail.status || FilterStatus.ENABLE
  }
  platformChoice.value = parsePlatformChoice(detail.platform)
  parseCountryGroups(detail.countryCode)
  fillCustomDateRanges(form.value.conditions)
}

const open = async (row?: FilterRecord) => {
  resetForm()
  visible.value = true
  await loadRuleFields()

  if (row?.filterId) {
    isEdit.value = true
    editingFilterId.value = row.filterId
    detailLoading.value = true
    try {
      const res = await getFilterDetail({ filterId: row.filterId })

      if (res.success && res.result) {
        applyDetail(res.result)
      } else {
        applyDetail(row)
      }
    } catch (error) {
      console.error(error)
      applyDetail(row)
    } finally {
      detailLoading.value = false
    }
  }

  await nextTick()
  formRef.value?.clearValidate()
}

const close = () => {
  visible.value = false
}

const handleAddCondition = () => {
  form.value.conditions.push(createEmptyCondition())
}

const handleRemoveCondition = (index: number) => {
  if (form.value.conditions.length <= 1) {
    return
  }
  form.value.conditions.splice(index, 1)
  delete customDateRanges.value[index]
}

const handleFieldChange = (index: number) => {
  const condition = form.value.conditions[index]
  const meta = getFieldMeta(condition.field)

  condition.operator = meta?.operators?.[0] || ''
  condition.value = ''
  condition.timeRange = meta?.timeRangeRequired
    ? { type: meta.timeRangeOptions?.[0] || 'LAST_7_DAYS' }
    : undefined
  delete customDateRanges.value[index]
}

const handleTimeRangeTypeChange = (index: number) => {
  const condition = form.value.conditions[index]

  if (condition.timeRange?.type !== 'CUSTOM') {
    condition.timeRange = {
      ...condition.timeRange,
      startDs: undefined,
      endDs: undefined
    }
    delete customDateRanges.value[index]
  }
}

const handleCustomDateChange = (
  index: number,
  val: [string, string] | null
) => {
  const condition = form.value.conditions[index]

  if (!condition.timeRange) {
    return
  }
  if (val?.length === 2) {
    customDateRanges.value[index] = val
    condition.timeRange.startDs = formatDateToDs(val[0])
    condition.timeRange.endDs = formatDateToDs(val[1])
  } else {
    delete customDateRanges.value[index]
    condition.timeRange.startDs = undefined
    condition.timeRange.endDs = undefined
  }
}

const setConditionRelation = (relation: FilterConditionRelation) => {
  form.value.conditionRelation = relation
}

const setRefreshMode = (mode: FilterRefreshMode) => {
  form.value.refreshMode = mode
}

const setStatus = (status: FilterStatus) => {
  form.value.status = status
}

const validateConditions = () => {
  for (const condition of form.value.conditions) {
    if (!condition.field) {
      message(t('whiteListCenter.filter.messages.fieldRequired'), {
        type: 'warning'
      })
      return false
    }
    if (!condition.operator) {
      message(t('whiteListCenter.filter.messages.operatorRequired'), {
        type: 'warning'
      })
      return false
    }
    if (condition.value === '' || condition.value === undefined) {
      message(t('whiteListCenter.filter.messages.valueRequired'), {
        type: 'warning'
      })
      return false
    }
    const meta = getFieldMeta(condition.field)

    if (meta?.timeRangeRequired) {
      if (!condition.timeRange?.type) {
        message(t('whiteListCenter.filter.messages.timeRangeRequired'), {
          type: 'warning'
        })
        return false
      }
      if (
        condition.timeRange.type === 'CUSTOM' &&
        (!condition.timeRange.startDs || !condition.timeRange.endDs)
      ) {
        message(t('whiteListCenter.filter.messages.customDateRequired'), {
          type: 'warning'
        })
        return false
      }
    }
    if (meta?.valueType === 'NUMBER' && Number.isNaN(Number(condition.value))) {
      message(t('whiteListCenter.filter.messages.valueRequired'), {
        type: 'warning'
      })
      return false
    }
  }
  return true
}

const buildPayload = (countryCodes: string[]) => {
  const conditions = form.value.conditions.map(condition => {
    const meta = getFieldMeta(condition.field)
    const value =
      meta?.valueType === 'NUMBER' || meta?.valueType === 'DECIMAL'
        ? Number(condition.value)
        : condition.value
    const item: FilterCondition = {
      field: condition.field,
      operator: condition.operator,
      value
    }

    if (meta?.timeRangeRequired && condition.timeRange) {
      item.timeRange = { ...condition.timeRange }
    }
    return item
  })

  return {
    filterName: form.value.filterName,
    platform: platformChoice.value === 'ALL' ? undefined : platformChoice.value,
    countryCode: formatCountryCode(countryCodes) || undefined,
    conditionRelation: form.value.conditionRelation,
    conditionJson: {
      relation: form.value.conditionRelation,
      conditions
    },
    refreshMode: form.value.refreshMode,
    status: form.value.status,
    operator: userStore.user?.username || ''
  }
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    if (!validateConditions()) {
      return
    }
    confirmLoading.value = true

    const countryCodes = countryGroups.value.map(
      group => group[group.length - 1]
    )
    const payload = buildPayload(countryCodes)

    const res = isEdit.value
      ? await updateFilter({
          ...payload,
          filterId: editingFilterId.value!
        })
      : await createFilter(payload)

    if (res.success) {
      message(t('operation.success'), { type: 'success' })
      visible.value = false
      emit('ok')
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message(t('operation.failed'), { type: 'error' })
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
    width="860px"
    destroy-on-close
    @close="resetForm"
  >
    <el-form
      ref="formRef"
      v-loading="detailLoading"
      :model="form"
      label-width="120px"
      label-position="right"
    >
      <el-form-item
        v-if="isEdit"
        :label="t('whiteListCenter.filter.editModal.filterId')"
      >
        <el-input
          :model-value="String(editingFilterId ?? '')"
          disabled
        />
      </el-form-item>

      <el-form-item
        :label="t('whiteListCenter.filter.editModal.filterName')"
        prop="filterName"
        :rules="[
          {
            required: true,
            message: t('whiteListCenter.filter.messages.filterNameRequired'),
            trigger: 'blur'
          }
        ]"
      >
        <el-input
          v-model="form.filterName"
          :placeholder="
            t('whiteListCenter.filter.editModal.placeholders.filterName')
          "
          clearable
        />
      </el-form-item>

      <el-form-item
        :label="t('whiteListCenter.filter.editModal.platform')"
        required
      >
        <el-radio-group v-model="platformChoice">
          <el-radio value="ALL">
            {{ t('whiteListCenter.filter.platform.ALL') }}
          </el-radio>

          <el-radio value="IOS">
            {{ t('whiteListCenter.filter.platform.IOS') }}
          </el-radio>

          <el-radio value="ANDROID">
            {{ t('whiteListCenter.filter.platform.ANDROID') }}
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <CountryCascader
        v-model="countryGroups"
        required
        :options="COUNTRY_OPTIONS_WITHOUT_ALL"
        show-select-all-button
        :label="t('whiteListCenter.filter.editModal.country')"
        item-style="width: 100%"
      />

      <el-form-item
        :label="t('whiteListCenter.filter.editModal.conditions')"
        required
      >
        <div class="w-full flex flex-col gap-2">
          <div
            v-for="(condition, index) in form.conditions"
            :key="index"
            class="w-full"
          >
            <div class="flex items-center gap-2">
              <el-select
                v-model="condition.field"
                filterable
                class="shrink-0 flex-1"
                :placeholder="
                  t('whiteListCenter.filter.editModal.placeholders.field')
                "
                @change="handleFieldChange(index)"
              >
                <el-option
                  v-for="field in ruleFields"
                  :key="field.fieldCode"
                  :label="field.fieldName"
                  :value="field.fieldCode"
                />
              </el-select>

              <el-select
                v-model="condition.operator"
                class="w-24"
              >
                <el-option
                  v-for="op in getFieldMeta(condition.field)?.operators || []"
                  :key="op"
                  :label="op"
                  :value="op"
                />
              </el-select>

              <el-input-number
                v-if="
                  ['NUMBER', 'DECIMAL'].includes(
                    getFieldMeta(condition.field)?.valueType || ''
                  )
                "
                v-model="condition.value as number"
                class="w-32"
                :placeholder="
                  t('whiteListCenter.filter.editModal.placeholders.value')
                "
              />

              <el-input
                v-else
                v-model="condition.value"
                class="w-32"
                :placeholder="
                  t('whiteListCenter.filter.editModal.placeholders.value')
                "
              />

              <CustomButton
                v-if="form.conditions.length > 1"
                preset="delete"
                @click="handleRemoveCondition(index)"
              >
                {{ t('whiteListCenter.filter.editModal.deleteCondition') }}
              </CustomButton>
            </div>

            <div
              v-if="getFieldMeta(condition.field)?.timeRangeRequired"
              class="flex items-center gap-2 mt-2 pl-0"
            >
              <el-select
                v-model="condition.timeRange!.type"
                class="w-40"
                :placeholder="t('whiteListCenter.filter.editModal.timeRange')"
                @change="handleTimeRangeTypeChange(index)"
              >
                <el-option
                  v-for="opt in getFieldMeta(condition.field)
                    ?.timeRangeOptions || []"
                  :key="opt"
                  :label="
                    t(
                      `whiteListCenter.filter.timeRange.${opt}` as 'whiteListCenter.filter.timeRange.CUSTOM'
                    )
                  "
                  :value="opt"
                />
              </el-select>

              <el-date-picker
                v-if="condition.timeRange?.type === 'CUSTOM'"
                :model-value="customDateRanges[index]"
                type="daterange"
                value-format="YYYY-MM-DD"
                class="flex-1"
                :start-placeholder="
                  t('whiteListCenter.filter.editModal.startDate')
                "
                :end-placeholder="t('whiteListCenter.filter.editModal.endDate')"
                @update:model-value="val => handleCustomDateChange(index, val)"
              />
            </div>
          </div>

          <CustomButton
            type="default"
            @click="handleAddCondition"
          >
            <IconifyIconOnline icon="ep:plus" />

            <span class="ml-2">{{
              t('whiteListCenter.filter.editModal.addCondition')
            }}</span>
          </CustomButton>
        </div>
      </el-form-item>

      <el-form-item
        required
        :label="t('whiteListCenter.filter.editModal.conditionRelation')"
      >
        <el-checkbox
          :model-value="form.conditionRelation === FilterConditionRelation.ALL"
          @change="
            checked =>
              checked && setConditionRelation(FilterConditionRelation.ALL)
          "
        >
          {{ t('whiteListCenter.filter.conditionRelation.ALL') }}
        </el-checkbox>

        <el-checkbox
          :model-value="form.conditionRelation === FilterConditionRelation.ANY"
          class="ml-4"
          @change="
            checked =>
              checked && setConditionRelation(FilterConditionRelation.ANY)
          "
        >
          {{ t('whiteListCenter.filter.conditionRelation.ANY') }}
        </el-checkbox>
      </el-form-item>

      <el-form-item
        :label="t('whiteListCenter.filter.editModal.refreshMode')"
        required
      >
        <el-checkbox
          :model-value="form.refreshMode === FilterRefreshMode.DAILY"
          @change="
            checked => checked && setRefreshMode(FilterRefreshMode.DAILY)
          "
        >
          {{ t('whiteListCenter.filter.refreshMode.DAILY') }}
        </el-checkbox>

        <el-checkbox
          :model-value="form.refreshMode === FilterRefreshMode.MONTHLY"
          class="ml-4"
          @change="
            checked => checked && setRefreshMode(FilterRefreshMode.MONTHLY)
          "
        >
          {{ t('whiteListCenter.filter.refreshMode.MONTHLY') }}
        </el-checkbox>
      </el-form-item>

      <el-form-item
        :label="t('whiteListCenter.filter.editModal.status')"
        required
      >
        <el-checkbox
          :model-value="form.status === FilterStatus.ENABLE"
          @change="checked => checked && setStatus(FilterStatus.ENABLE)"
        >
          {{ t('whiteListCenter.filter.status.ENABLE') }}
        </el-checkbox>

        <el-checkbox
          :model-value="form.status === FilterStatus.DISABLE"
          class="ml-4"
          @change="checked => checked && setStatus(FilterStatus.DISABLE)"
        >
          {{ t('whiteListCenter.filter.status.DISABLE') }}
        </el-checkbox>
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />

      <CustomButton
        type="primary"
        :loading="confirmLoading"
        @click="handleOk"
      >
        {{ t('whiteListCenter.filter.editModal.save') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>
<style scoped lang="scss">
:deep(.el-select__selection) {
  width: 100px;
}
</style>
