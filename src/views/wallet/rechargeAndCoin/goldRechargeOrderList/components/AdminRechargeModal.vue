<script setup lang="ts">
import { ElMessageBox } from 'element-plus'
import type { FormRules } from 'element-plus'
import { adminRecharge } from '@/api/wallet/goldRechargeOrderList'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'AdminRechargeModal'
})

const emit = defineEmits<{
  success: []
}>()

const GOLD_RATE = 1350 // USD兑换金币比例

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()

const form = ref({
  userId: '',
  payMoney: undefined as number | undefined,
  gold: undefined as number | undefined
})

const rules: FormRules = {
  userId: [
    {
      required: true,
      message: t('wallet.goldRechargeOrderList.userIdRequired'),
      trigger: 'blur'
    }
  ],
  payMoney: [
    {
      required: true,
      message: t('wallet.goldRechargeOrderList.payMoneyRequired'),
      trigger: 'blur'
    },
    {
      validator: (_rule, value, callback) => {
        if (value === undefined || value === null || value === '') {
          callback(
            new Error(t('wallet.goldRechargeOrderList.payMoneyRequired'))
          )
          return
        }
        if (Number(value) <= 0) {
          callback(
            new Error(t('wallet.goldRechargeOrderList.payMoneyPositive'))
          )
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  gold: [
    {
      required: true,
      message: t('wallet.goldRechargeOrderList.goldRequired'),
      trigger: 'blur'
    },
    {
      validator: (_rule, value, callback) => {
        if (value === undefined || value === null || value === '') {
          callback(new Error(t('wallet.goldRechargeOrderList.goldRequired')))
          return
        }
        if (!Number.isInteger(Number(value)) || Number(value) <= 0) {
          callback(
            new Error(t('wallet.goldRechargeOrderList.goldPositiveInteger'))
          )
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ]
}

const reset = () => {
  form.value = {
    userId: '',
    payMoney: undefined,
    gold: undefined
  }
  formRef.value?.clearValidate()
}

const open = () => {
  reset()
  visible.value = true
}

const close = () => {
  visible.value = false
}

const isRatioMatched = () => {
  const payMoney = Number(form.value.payMoney)
  const gold = Number(form.value.gold)

  return Math.round(payMoney * GOLD_RATE) === gold
}

const submitRecharge = async () => {
  confirmLoading.value = true
  try {
    const res = await adminRecharge({
      userId: form.value.userId.trim(),
      payMoney: Number(form.value.payMoney),
      gold: Number(form.value.gold)
    })

    if (res.resultCode === 1) {
      message(t('wallet.goldRechargeOrderList.adminRechargeSuccess'), {
        type: 'success'
      })
      close()
      emit('success')
    } else {
      message(
        res.message || t('wallet.goldRechargeOrderList.adminRechargeFailed'),
        {
          type: 'error'
        }
      )
    }
  } catch (error) {
    console.error(error)
    message(t('wallet.goldRechargeOrderList.adminRechargeFailed'), {
      type: 'error'
    })
  } finally {
    confirmLoading.value = false
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  if (!isRatioMatched()) {
    try {
      await ElMessageBox.confirm(
        t('wallet.goldRechargeOrderList.ratioMismatchConfirm'),
        t('wallet.goldRechargeOrderList.prompt'),
        {
          confirmButtonText: t('buttons.confirm'),
          cancelButtonText: t('buttons.cancel'),
          type: 'warning'
        }
      )
    } catch {
      return
    }
  }

  await submitRecharge()
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('wallet.goldRechargeOrderList.adminRechargeTitle')"
    width="480px"
    destroy-on-close
    :close-on-click-modal="false"
    @closed="reset"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="auto"
    >
      <el-form-item
        :label="t('wallet.goldRechargeOrderList.userId')"
        prop="userId"
      >
        <el-input
          v-model="form.userId"
          :placeholder="t('wallet.goldRechargeOrderList.userIdPlaceholder')"
        />
      </el-form-item>

      <el-form-item
        :label="t('wallet.goldRechargeOrderList.rechargeAmount')"
        prop="payMoney"
      >
        <el-input-number
          v-model="form.payMoney"
          class="w-full"
          :min="0"
          :precision="2"
          :step="1"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('wallet.goldRechargeOrderList.rechargeGold')"
        prop="gold"
      >
        <el-input-number
          v-model="form.gold"
          class="w-full"
          :min="1"
          :precision="0"
          :step="1"
          controls-position="right"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />

      <CustomButton
        preset="confirm"
        :loading="confirmLoading"
        @click="handleSubmit"
      />
    </template>
  </el-dialog>
</template>
