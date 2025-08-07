<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { AddGoldMerchantBillFilter } from '../types'
import MerchantListModal from './MerchantListModal.vue'
import type { MerchantListTableRow } from '../types'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { queryMerchantDetail } from '@/api/wallet/goldMerchantManage/goldMerchantTransRecord'
import { queryRecharge } from '@/api/wallet/goldMerchantManage/goldMerchantTransRecord'
import { t } from '@/plugins/i18n'

const visible = ref(false)
const formRef = ref<ElFormInstance>()
const confirmLoading = ref(false)
const formModel = reactive<AddGoldMerchantBillFilter>({
  sign: '',
  gold: null,
  merchantBuyGoldType: null,
  title: ''
})
const { merchantBuyGoldTypeLabel2Value } = getPageConfig()
const merchantListModalRef = ref<typeof MerchantListModal>()
const merchantRef = ref<MerchantListTableRow>({
  userId: '',
  nickname: '',
  parentNickname: ''
} as MerchantListTableRow)
const formRules: ElFormRules = {
  sign: [
    {
      required: true,
      message: `${t('wallet.goldMerchantTransRecord.goldStatus')} ${t('validator.required')}`
    }
  ],
  merchantBuyGoldType: [
    {
      required: true,
      message: `${t('wallet.goldMerchantTransRecord.merchantBuyGoldType')} ${t('validator.required')}`
    }
  ],
  gold: [
    {
      required: true,
      message: `${t('common.increase')}/${t('common.decrease')} ${t('common.gold')} ${t('validator.required')}`
    }
  ],
  title: [
    {
      required: true,
      message: `${t('wallet.goldMerchantTransRecord.changeTitle')} ${t('validator.required')}`
    }
  ]
}

const open = () => {
  visible.value = true
}

const props = defineProps<{
  fetchData: () => void
}>()

const close = () => {
  formRef.value?.resetFields()
  merchantRef.value = { nickname: '', userId: '' } as MerchantListTableRow
  visible.value = false
}

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  if (!merchantRef.value.id) {
    message(
      `${t('wallet.goldMerchantTransRecord.selectGoldMerchant')} ${t('validator.required')} !`,
      { type: 'warning' }
    )
    return
  }

  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  confirmLoading.value = true

  try {
    const formData = {
      ...formModel,
      userId: merchantRef.value.userId
    }
    const res = await queryRecharge(formData)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      props.fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

const handleOpenSelectUser = () => {
  merchantListModalRef.value.open()
}

const signList = [
  {
    label: t('common.increase'),
    value: '+'
  },
  {
    label: t('common.decrease'),
    value: '-'
  }
]

const handleSelectUser = (selectedMerchant: MerchantListTableRow) => {
  merchantRef.value = selectedMerchant

  requestMerchantDetail()
}

const requestMerchantDetail = async () => {
  if (!merchantRef.value.id) {
    return
  }

  try {
    const formData = {
      _t: Math.floor(Date.now() / 1000),
      merchantId: merchantRef.value.id
    }
    const res = await queryMerchantDetail(formData)

    if (res.success) {
      if (res.result.parent) {
        merchantRef.value.parentNickname = res.result.parent?.nickname
      } else {
        if (merchantRef.value.merchantType == 2) {
          merchantRef.value.parentNickname = '-'
        } else {
          merchantRef.value.parentNickname = null
        }
      }
      // message(res.message, { type: 'success' })
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
  }
}

const userDisplayText = computed(() =>
  merchantRef.value.id ? merchantRef.value.nickname : t('common.select')
)

const merchantTypeText = computed(() => {
  const statusMap: Record<number, string> = {
    1: t('wallet.goldMerchantTransRecord.merchantTypeLevel1'),
    2: t('wallet.goldMerchantTransRecord.merchantTypeLevel2')
  }

  return statusMap[merchantRef.value.merchantType] || '-'
})

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('buttons.add')"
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
        :label="t('wallet.goldMerchantTransRecord.selectGoldMerchant')"
      >
        <el-button
          type="primary"
          @click="handleOpenSelectUser"
        >
          {{ userDisplayText }}
        </el-button>
      </el-form-item>

      <el-form-item
        v-if="merchantRef.userId"
        :label="t('common.merchantType')"
      >
        <div>{{ merchantTypeText }}</div>
      </el-form-item>

      <el-form-item
        v-if="merchantRef.parentNickname"
        :label="t('common.parentMerchant')"
      >
        <div>{{ merchantRef.parentNickname }}</div>
      </el-form-item>

      <el-form-item
        :label="t('wallet.goldMerchantTransRecord.goldStatus')"
        prop="sign"
      >
        <el-select
          v-model="formModel.sign"
          clearable
        >
          <el-option
            v-for="item in signList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="formModel.sign === '+'"
        :label="t('wallet.goldMerchantTransRecord.merchantBuyGoldType')"
        prop="merchantBuyGoldType"
      >
        <el-select
          v-model="formModel.merchantBuyGoldType"
          clearable
        >
          <el-option
            v-for="item in merchantBuyGoldTypeLabel2Value"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="`${t('common.increase')}/${t('common.decrease')} ${t('common.gold')}`"
        prop="gold"
      >
        <el-input-number
          v-model="formModel.gold"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('wallet.goldMerchantTransRecord.changeTitle')"
        prop="title"
      >
        <el-input
          v-model="formModel.title"
          :placeholder="t('common.pleaseInput')"
          controls-position="right"
        />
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

    <MerchantListModal
      ref="merchantListModalRef"
      :handleSelectUser="handleSelectUser"
    />
  </el-dialog>
</template>
