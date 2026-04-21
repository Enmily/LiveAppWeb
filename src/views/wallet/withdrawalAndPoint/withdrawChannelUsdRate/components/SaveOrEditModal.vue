<script setup lang="ts">
import type {
  Mode,
  ReferenceUsdRateVo,
  WithdrawChannelUsdRateItem
} from '../types'
import { USD_RATE_DEVIATION_THRESHOLD } from '../constants'
import {
  getReferenceUsdRate,
  saveWithdrawChannelUsdRate
} from '@/api/wallet/withdrawChannelUsdRate'
import type { FormRules } from 'element-plus'
import { ElMessageBox } from 'element-plus'
import { watchDebounced } from '@vueuse/core'
import { computed, nextTick, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'WithdrawChannelUsdRateSaveOrEditModal'
})

const emit = defineEmits<{
  confirm: []
}>()

const CURRENCY_PATTERN = /^[A-Za-z]{2,10}$/

const visible = ref(false)
const loading = ref(false)
const mode = ref<Mode>('add')
const formRef = ref<ElFormInstance>()

const payTypeOptions = ref<{ label: string; value: number }[]>([])

const form = ref({
  payType: undefined as number | undefined,
  targetCurrency: '',
  rate: undefined as number | undefined
})

const referenceVo = ref<ReferenceUsdRateVo | null>(null)
const referenceLoading = ref(false)

const currencyLooksValid = computed(() =>
  CURRENCY_PATTERN.test((form.value.targetCurrency || '').trim())
)

/** 相对参考汇率的偏差展示与是否超过阈值（合并原 isDeviationHigh / deviationPctText） */
const rateDeviation = computed(() => {
  const refR = referenceVo.value?.rate
  const v = form.value.rate
  if (refR == null || refR <= 0 || v == null || Number.isNaN(Number(v))) {
    return { pctText: '', isHigh: false }
  }
  const rel = Math.abs(Number(v) - refR) / refR
  return {
    pctText: (rel * 100).toFixed(2),
    isHigh: rel > USD_RATE_DEVIATION_THRESHOLD
  }
})

const rules: FormRules = {
  payType: [{ required: true, message: t('validator.required'), trigger: 'change' }],
  targetCurrency: [
    { required: true, message: t('validator.required'), trigger: 'blur' },
    {
      pattern: CURRENCY_PATTERN,
      message: t('wallet.withdrawChannelUsdRate.currencyFormat'),
      trigger: 'blur'
    }
  ],
  rate: [
    { required: true, message: t('validator.required'), trigger: 'blur' },
    {
      validator: (_r, v, cb) => {
        if (v === undefined || v === null || v === '') {
          cb(new Error(t('validator.required')))
          return
        }
        const n = Number(v)
        if (Number.isNaN(n) || n <= 0) {
          cb(new Error(t('wallet.withdrawChannelUsdRate.ratePositive')))
          return
        }
        cb()
      },
      trigger: 'blur'
    }
  ]
}

const title = computed(() =>
  mode.value === 'add'
    ? t('wallet.withdrawChannelUsdRate.addTitle')
    : t('wallet.withdrawChannelUsdRate.editTitle')
)

const payTypeDisabled = computed(() => mode.value === 'edit')

async function fetchReference() {
  const c = form.value.targetCurrency?.trim()
  if (!c || !CURRENCY_PATTERN.test(c)) {
    referenceVo.value = null
    return
  }
  referenceLoading.value = true
  referenceVo.value = null
  try {
    const res = await getReferenceUsdRate(c)
    if (res.resultCode === 1 && res.result) {
      referenceVo.value = res.result
    }
  } catch (e) {
    console.error(e)
    referenceVo.value = null
  } finally {
    referenceLoading.value = false
  }
}

watchDebounced(
  () => form.value.targetCurrency,
  () => {
    if (visible.value) {
      fetchReference()
    }
  },
  { debounce: 400 }
)

const reset = () => {
  form.value = {
    payType: undefined,
    targetCurrency: '',
    rate: undefined
  }
  referenceVo.value = null
  referenceLoading.value = false
  formRef.value?.clearValidate()
}

const open = (
  m: Mode,
  row: WithdrawChannelUsdRateItem | undefined,
  options: { label: string; value: number }[]
) => {
  mode.value = m
  payTypeOptions.value = options
  reset()
  visible.value = true
  if (m === 'edit' && row) {
    form.value = {
      payType: row.payType,
      targetCurrency: row.targetCurrency,
      rate: typeof row.rate === 'string' ? Number(row.rate) : row.rate
    }
  }
  nextTick(() => fetchReference())
}

const close = () => {
  visible.value = false
  reset()
}

const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  if (rateDeviation.value.isHigh) {
    try {
      await ElMessageBox.confirm(
        t('wallet.withdrawChannelUsdRate.deviationOver10Body'),
        t('wallet.withdrawChannelUsdRate.deviationOver10Title'),
        {
          type: 'warning',
          confirmButtonText: t('buttons.confirm'),
          cancelButtonText: t('buttons.cancel')
        }
      )
    } catch {
      return
    }
  }

  loading.value = true
  try {
    const res = await saveWithdrawChannelUsdRate({
      payType: form.value.payType!,
      targetCurrency: form.value.targetCurrency.trim(),
      rate: form.value.rate!
    })
    if (res.resultCode === 1) {
      message(t('operation.success'), { type: 'success' })
      close()
      emit('confirm')
    } else {
      message(res.message || t('tips.operateFailed'), { type: 'error' })
    }
  } catch (e) {
    message(t('tips.operateFailed'), { type: 'error' })
    console.error(e)
  } finally {
    loading.value = false
  }
}

defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="520px"
    destroy-on-close
    @closed="reset"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item
        :label="t('wallet.withdrawChannelUsdRate.payType')"
        prop="payType"
      >
        <el-select
          v-model="form.payType"
          :disabled="payTypeDisabled"
          class="w-full"
          :placeholder="t('common.select')"
          filterable
        >
          <el-option
            v-for="opt in payTypeOptions"
            :key="opt.value"
            :label="`${opt.value} · ${opt.label}`"
            :value="opt.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        :label="t('wallet.withdrawChannelUsdRate.targetCurrency')"
        prop="targetCurrency"
      >
        <el-input
          v-model="form.targetCurrency"
          :disabled="payTypeDisabled"
          :placeholder="t('wallet.withdrawChannelUsdRate.currencyPlaceholder')"
        />
      </el-form-item>

      <el-form-item :label="t('wallet.withdrawChannelUsdRate.referenceRate')">
        <el-text
          v-if="referenceLoading"
          type="info"
          size="small"
        >
          {{ t('wallet.withdrawChannelUsdRate.referenceLoading') }}
        </el-text>
        <template v-else-if="referenceVo && referenceVo.rate != null">
          <el-text size="small">
            <span class="font-medium">1 USD = {{ referenceVo.rate }}</span>
            {{ referenceVo.targetCurrency }}
          </el-text>
          <el-text
            type="info"
            size="small"
            class="ml-2"
          >
            {{
              referenceVo.fromCache
                ? t('wallet.withdrawChannelUsdRate.referenceCached')
                : t('wallet.withdrawChannelUsdRate.referenceLive')
            }}
          </el-text>
        </template>
        <el-text
          v-else-if="currencyLooksValid"
          type="info"
          size="small"
        >
          {{ t('wallet.withdrawChannelUsdRate.referenceUnavailable') }}
        </el-text>
        <el-text
          v-else
          type="info"
          size="small"
        >
          —
        </el-text>
      </el-form-item>

      <el-form-item
        :label="t('wallet.withdrawChannelUsdRate.rate')"
        prop="rate"
      >
        <el-input-number
          v-model="form.rate"
          class="w-full"
          :min="0"
          :precision="8"
          :step="0.0001"
          controls-position="right"
        />
        <el-text
          type="info"
          size="small"
          class="mt-1 block"
        >
          {{ t('wallet.withdrawChannelUsdRate.rateHint') }}
        </el-text>
        <el-alert
          v-if="rateDeviation.isHigh && rateDeviation.pctText"
          type="warning"
          :closable="false"
          class="mt-2"
          show-icon
        >
          {{
            t('wallet.withdrawChannelUsdRate.deviationHint', {
              pct: rateDeviation.pctText
            })
          }}
        </el-alert>
      </el-form-item>
    </el-form>
    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />
      <CustomButton
        preset="confirm"
        :loading="loading"
        @click="handleSubmit"
      />
    </template>
  </el-dialog>
</template>
