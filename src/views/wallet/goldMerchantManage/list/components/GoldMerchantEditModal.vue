<script setup lang="ts">
import {
  GoldMerchantDetail,
  GoldMerchantEditFormData,
  GoldMerchantListItem,
  MerchantTypeEnum
} from '../types'
import { computed, ref } from 'vue'
import {
  getGoldMerchantDetail,
  updateGoldMerchant
} from '@/api/wallet/goldMerchantManage/list'
import CountrySelect from './CountrySelect.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GoldMerchantEditModal'
})

const emits = defineEmits<{ confirm: [] }>()

const visible = ref(false)
const detail = ref<GoldMerchantDetail>()
// 表单加载状态
const loading = ref(false)
// 提交表单加载状态
const submitLoading = ref(false)
const formData = ref<GoldMerchantEditFormData>()

const formRef = ref<ElFormInstance>()

const isFirstMerchant = computed(
  () => detail.value.merchantType === MerchantTypeEnum.FIRST
)

const resetForm = () => {
  formRef.value.resetFields()
}

const handleSubmit = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  try {
    submitLoading.value = true

    const res = await updateGoldMerchant({
      ...formData.value
    })

    if (res.success) {
      message(t('wallet.goldMerchantManageList.modifySuccess'), {
        type: 'success'
      })
      emits('confirm')
      handleClose()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
  } finally {
    submitLoading.value = false
  }
}

const open = async (row: GoldMerchantListItem) => {
  visible.value = true
  loading.value = true
  try {
    const res = await getGoldMerchantDetail({
      merchantId: row.id
    })

    detail.value = res.result
    formData.value = {
      id: detail.value.id,
      whatsapp: detail.value.whatsapp,
      childIds: detail.value.childs.map(child => child.id),
      orderNum: detail.value.orderNum,
      forTest: detail.value.forTest,
      exchangePointsFlag: detail.value.exchangePointsFlag,
      sellingCountryCodes: detail.value.sellingCountryCodes,
      remark: detail.value.remark,
      maxChildNum: detail.value.maxChildNum
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleClose = () => {
  visible.value = false
  resetForm()
}

defineExpose({
  open,
  close: handleClose
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="`${t('buttons.edit')}${t('common.coinSeller')}`"
    width="50vw"
    :close-on-click-modal="false"
    @closed="handleClose"
  >
    <template #default>
      <div
        v-if="loading"
        v-loading="loading"
        class="h-40"
      />

      <el-form
        v-else
        ref="formRef"
        :model="formData"
        label-width="150px"
        class="px-3 md:px-5"
      >
        <el-row :gutter="24">
          <el-col
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item :label="t('common.merchantNickname')">
              {{ detail.nickname }}
            </el-form-item>
          </el-col>

          <el-col
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('wallet.goldMerchantManageList.sortPriority')"
              prop="orderNum"
            >
              <el-input-number
                v-model="formData.orderNum"
                type="number"
                :min="0"
                :placeholder="t('common.pleaseInput')"
              />
            </el-form-item>
          </el-col>

          <el-col
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              label="WhatsApp"
              prop="whatsapp"
              :required="isFirstMerchant"
            >
              <el-input
                v-model="formData.whatsapp"
                :placeholder="t('common.pleaseInput')"
                maxlength="15"
                show-word-limit
              />
            </el-form-item>
          </el-col>

          <el-col
            v-if="isFirstMerchant"
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('wallet.goldMerchantManageList.maxChildNum')"
              prop="maxChildNum"
              required
            >
              <el-input-number
                v-model="formData.maxChildNum"
                :placeholder="t('common.pleaseInput')"
                :min="0"
              />
            </el-form-item>
          </el-col>

          <el-col
            v-if="!isFirstMerchant"
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('common.parentMerchant')"
              :required="isFirstMerchant"
            >
              {{ detail?.parent?.nickname }}
            </el-form-item>
          </el-col>

          <el-col
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('wallet.goldMerchantManageList.testAccount')"
              prop="forTest"
            >
              <el-switch
                v-model="formData.forTest"
                :active-value="1"
                :inactive-value="0"
                :active-text="t('common.yes')"
                :inactive-text="t('common.no')"
                inline-prompt
              />
            </el-form-item>
          </el-col>

          <el-col
            v-if="isFirstMerchant"
            :span="24"
          >
            <el-form-item
              :label="t('wallet.goldMerchantManageList.goldMerchantAssistant')"
              prop="childIds"
            >
              <el-select
                v-model="formData.childIds"
                multiple
                filterable
                collapse-tags
                collapse-tags-tooltip
                :max-collapse-tags="10"
                :placeholder="t('common.select')"
              >
                <el-option
                  v-for="item in detail.childs"
                  :key="item.id"
                  :label="item.nickname"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col
            v-if="isFirstMerchant"
            :span="24"
          >
            <el-form-item
              :label="
                t('wallet.goldMerchantManageList.supportGoldMerchantTransfer')
              "
            >
              <el-switch
                v-model="formData.exchangePointsFlag"
                :active-value="1"
                :inactive-value="0"
                :active-text="t('common.yes')"
                :inactive-text="t('common.no')"
                inline-prompt
              />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item
              :label="`${t('common.shortCountryCode')}/${t('common.region')}`"
              prop="sellingCountryCodes"
              :required="isFirstMerchant"
            >
              <CountrySelect v-model="formData.sellingCountryCodes" />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item
              :label="t('common.remark')"
              prop="remark"
            >
              <el-input
                v-model="formData.remark"
                :placeholder="t('common.pleaseInput')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </template>

    <template #footer>
      <div class="text-right">
        <el-button @click="handleClose">{{ t('buttons.cancel') }}</el-button>

        <el-button
          type="primary"
          :loading="submitLoading"
          @click="handleSubmit"
        >
          {{ t('buttons.confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
