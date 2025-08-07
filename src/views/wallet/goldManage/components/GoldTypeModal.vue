<script setup lang="ts">
import { addGoldType, editGoldType } from '@/api/wallet/goldManage'
import { computed, nextTick, reactive, ref } from 'vue'
import type { GoldManageListRow } from '../types'
import { PAY_TYPE_OPTION } from '@/constants/wallet'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()
const recordVal = reactive<GoldManageListRow | Record<string, never>>({})
const formModel = reactive({
  gold: null,
  sendGold: null,
  price: null,
  payType: null,
  productId: '',
  firstFlag: null,
  firstSendGold: null
})
const formRules: ElFormRules = {
  gold: [
    {
      required: true,
      message: `${t('validator.required')} ${t('common.gold')}`
    }
  ],
  price: [
    {
      required: true,
      message: `${t('validator.required')} ${t('common.price')}`
    }
  ],
  firstFlag: [
    {
      required: true,
      message: `${t('validator.required')} ${t('wallet.goldManage.isFirstCharge')}`
    }
  ],
  payType: [
    {
      required: true,
      message: `${t('validator.required')} ${t('common.channel')}`
    }
  ],
  productId: [
    {
      required: true,
      message: `${t('validator.required')} ${t('wallet.goldManage.inAppPurchaseID')}`
    }
  ]
}

const props = defineProps<{
  isEdit: boolean
  handlePageList: () => void
}>()

const modalTitle = computed(() =>
  props.isEdit ? t('buttons.edit') : t('buttons.add')
)

const open = (record?: GoldManageListRow) => {
  formRef.value?.resetFields()
  if (record) {
    Object.assign(recordVal, record)
    nextTick(() => {
      Object.assign(formModel, {
        gold: record.gold,
        sendGold: record.sendGold,
        price: record.price,
        payType: record.payType,
        productId: record.productId,
        firstFlag: record.firstFlag,
        firstSendGold: record.firstSendGold
      })
    })
  }
  visible.value = true
}

const handleCancel = () => {
  formRef.value?.resetFields()
  Object.assign(formModel, {})
  visible.value = false
}

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  // 设置加载状态
  confirmLoading.value = true

  try {
    // 首充赠送金币校验
    if (
      formModel.firstFlag === 1 &&
      !formModel.firstSendGold &&
      formModel.firstSendGold !== 0
    ) {
      message(t('wallet.goldManage.firstChargeGiveNumTip'), { type: 'warning' })
      return
    }

    const res = props.isEdit
      ? await editGoldType({ ...recordVal, ...formModel })
      : await addGoldType(formModel)

    if (res.success) {
      message(res.message, { type: 'success' })
      handleCancel()
      props.handlePageList()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error('API调用失败:', e)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="modalTitle"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="auto"
      class="gender-form"
    >
      <el-form-item
        :label="t('common.rechargeNum')"
        prop="gold"
      >
        <el-input-number
          v-model="formModel.gold"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('common.giveNum')"
        prop="sendGold"
      >
        <el-input-number
          v-model="formModel.sendGold"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('common.price')"
        prop="price"
      >
        <el-input-number
          v-model="formModel.price"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('wallet.goldManage.channelName')"
        prop="payType"
      >
        <el-select v-model="formModel.payType">
          <el-option
            v-for="item in PAY_TYPE_OPTION"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('wallet.goldManage.inAppPurchaseID')"
        prop="productId"
      >
        <el-input
          v-model="formModel.productId"
          :placeholder="t('common.pleaseInput')"
        />
      </el-form-item>

      <el-form-item
        :label="t('wallet.goldManage.isFirstCharge')"
        prop="firstFlag"
      >
        <el-select v-model="formModel.firstFlag">
          <el-option
            :value="0"
            :label="t('common.no')"
          />

          <el-option
            :value="1"
            :label="t('common.yes')"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('wallet.goldManage.firstChargeGiveNum')"
        prop="firstSendGold"
      >
        <el-input-number
          v-model="formModel.firstSendGold"
          controls-position="right"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="info"
          @click="handleCancel"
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
      </div>
    </template>
  </el-dialog>
</template>
