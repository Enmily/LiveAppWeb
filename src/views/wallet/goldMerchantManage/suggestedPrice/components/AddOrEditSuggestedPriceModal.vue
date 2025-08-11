<script setup lang="ts">
import {
  GoldMerchantSuggestedPriceFormData,
  GoldMerchantSuggestedPriceListItem,
  PayTypeEnum
} from '../types'
import {
  addGoldMerchantSuggestedSellingPrice,
  updateGoldMerchantSuggestedSellingPrice
} from '@/api/wallet/goldMerchantManage/suggest'
import { computed, ref } from 'vue'
import type { FormRules } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'AddOrEditSuggestedPriceModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const type = ref<'add' | 'edit'>('add')
const formRef = ref<ElFormInstance>()
const formData = ref<GoldMerchantSuggestedPriceFormData>({
  id: '',
  gold: undefined,
  price: undefined,
  payType: PayTypeEnum.GoldMerchant
})

const rules: FormRules = {
  gold: [{ required: true, message: t('validator.required'), trigger: 'blur' }],
  price: [{ required: true, message: t('validator.required'), trigger: 'blur' }]
}

const resetForm = () => {
  formRef.value?.resetFields()
}

const open = (
  modalType: 'add' | 'edit',
  row?: GoldMerchantSuggestedPriceListItem
) => {
  visible.value = true
  type.value = modalType
  if (row) {
    formData.value = {
      id: row.id,
      gold: row.gold,
      price: row.price,
      payType: row.payType
    }
  }
}

const close = () => {
  resetForm()
  formData.value = {
    id: '',
    gold: undefined,
    price: undefined,
    payType: PayTypeEnum.GoldMerchant
  }
  visible.value = false
}

const handleConfirm = async () => {
  try {
    loading.value = true
    await formRef.value?.validate()
    if (type.value === 'add') {
      await addGoldMerchantSuggestedSellingPrice(formData.value)
    } else {
      await updateGoldMerchantSuggestedSellingPrice(formData.value)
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
    `${type.value === 'add' ? t('buttons.add') : t('buttons.edit')} ${t('menus.goldMerchantSuggestedSellingPrice')}`
)

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="500px"
    :title="modalTitle"
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-position="right"
    >
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form-item
            :label="t('common.rechargeNum')"
            label-width="120"
            prop="gold"
          >
            <el-input-number
              v-model="formData.gold"
              :min="0"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('common.price')"
            label-width="120"
            prop="price"
          >
            <el-input-number
              v-model="formData.price"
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
