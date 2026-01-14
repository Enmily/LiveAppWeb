<script setup lang="ts">
import { EditParamsType, EffectCycle } from '../types'
import {
  addAnchorSpecialPolicyApi,
  editAnchorSpecialPolicyApi,
  queryAreaCodeAndProductIdByAnchorId
} from '@/api/anchorManage/anchorSpecialPolicy'

import { computed, nextTick, ref } from 'vue'

import dayjs, { type Dayjs } from 'dayjs'

import { getAreaOptions } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const isEdit = ref(false)
const visible = ref(false)
const formRef = ref<ElFormInstance>()
const confirmLoading = ref(false)
const productIdList = ref([])

const DEFAULT_EFFECT_CYCLE: EffectCycle = 0
const EFFECT_CYCLE_ITEMS: Array<{ label: string; value: EffectCycle }> = [
  { label: '下周期', value: 0 },
  { label: '本周期', value: -1 }
]

const formModel = ref<EditParamsType>({
  anchorIdNum: null,
  areaCode: null,
  productId: null,
  effectCycle: DEFAULT_EFFECT_CYCLE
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
  ],
  effectCycle: [
    {
      required: true,
      message: '请选择生效周期'
    }
  ]
}

const getCycleStartDate = (date: Dayjs, weekStart: number) => {
  const diff = (date.day() - weekStart + 7) % 7

  return date.subtract(diff, 'day').startOf('day')
}

const computeCycleRange = (cycle: EffectCycle | null) => {
  if (cycle !== 0 && cycle !== -1) {
    return ''
  }
  const areaCode = formModel.value.areaCode

  if (!areaCode) {
    return ''
  }
  const weekStart = areaCode === 'AR' ? 4 : 1
  let startDate = getCycleStartDate(dayjs(), weekStart)

  if (cycle === -1) {
    startDate = startDate.subtract(1, 'week')
  }

  const endDate = startDate.add(6, 'day')

  return `${startDate.format('YYYY-MM-DD')} ~ ${endDate.format('YYYY-MM-DD')}`
}

const cycleRangeText = computed(() =>
  computeCycleRange(formModel.value.effectCycle)
)

const effectCycleOptions = computed(() =>
  EFFECT_CYCLE_ITEMS.map(item => {
    const range = computeCycleRange(item.value)

    return {
      ...item,
      label: range ? `${item.label}（${range}）` : item.label
    }
  })
)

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
    formModel.value.effectCycle = row.effectCycle ?? DEFAULT_EFFECT_CYCLE
    handleAnchorIdBlur()
  })
}

const props = defineProps<{
  fetchData: () => void
}>()

const reset = () => {
  formRef.value?.resetFields()
  formModel.value.effectCycle = DEFAULT_EFFECT_CYCLE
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

      <el-form-item
        label="生效周期"
        prop="effectCycle"
      >
        <div class="policy-cycle">
          <el-select
            v-model="formModel.effectCycle"
            class="policy-cycle__select"
          >
            <el-option
              v-for="item in effectCycleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>

          <span
            v-if="cycleRangeText"
            class="policy-cycle__hint"
          >
            （{{ cycleRangeText }}）
          </span>
        </div>

        <p class="policy-cycle__note">
          请注意，在榜单周期结束后的13个小时内录入的本周期都属于已经结算的当周期。
          如: 榜单周期为 11/3-11/9，在 11/10 下午 1 点前录入的本周期会影响
          11/3-11/9 当周的结薪。 选择下周期则会影响是11/10-11/16当周结薪
        </p>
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

<style scoped>
.policy-cycle {
  display: inline-flex;
  gap: 8px;
  align-items: center;
}

.policy-cycle__select {
  width: 280px;
}

.policy-cycle__hint {
  font-size: 13px;
  color: var(--el-color-info);
  white-space: nowrap;
}

.policy-cycle__note {
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-color-danger);
}
</style>
