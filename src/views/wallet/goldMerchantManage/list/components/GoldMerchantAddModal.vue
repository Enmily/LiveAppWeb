<script setup lang="ts">
import type {
  GoldMerchantAddFormData,
  GoldMerchantListItem,
  GoldMerchantSearchParams
} from '../types'
import type {
  UserListSearchParams,
  UserListTableRow
} from '@/views/user/list/types'
import {
  addGoldMerchant,
  getGoldMerchantList
} from '@/api/wallet/goldMerchantManage/list'
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import {
  goldMerchantSearchParamsConfig,
  userSearchParamsConfig
} from './paramsConfig'
import CountrySelect from './CountrySelect.vue'
import { MerchantTypeEnum } from '../types'
import { fetchUserList } from '@/api/userList'
import { getColumnsConfig } from './columnsConfig'
import { getSearchColumns as goldMerchantSearchColumns } from '../columnsConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { getSearchColumns as userSearchColumns } from '@/views/user/list/columnsConfig'

defineOptions({
  name: 'GoldMerchantAddModal'
})

const emit = defineEmits<{
  confirm: [data: GoldMerchantAddFormData]
}>()

const visible = ref(false)
const { userTableColumns, goldMerchantTableColumns } = getColumnsConfig()
// 表单引用
const formRef = ref<ElFormInstance>()
const loading = ref(false)

// 表单数据
const formData = ref<GoldMerchantAddFormData>({
  userId: '',
  merchantType: MerchantTypeEnum.FIRST,
  forTest: 0,
  sellingCountryCodes: [],
  exchangePointsFlag: 1
})

const user = ref<{
  id?: string
  name?: string
}>({})

const parentGoldMerchant = ref<{
  id?: string
  name?: string
}>({})

const userListModalRef = useTemplateRef('userListModalRef')
const goldMerchantListModalRef = useTemplateRef('goldMerchantListModalRef')

const merchantTypeOptions = [
  {
    value: MerchantTypeEnum.FIRST,
    label: t('wallet.goldMerchantManageList.level1Merchant')
  },
  {
    value: MerchantTypeEnum.SECOND,
    label: t('wallet.goldMerchantManageList.level2Merchant')
  }
]

// 是否显示上级币商选择
const showParentMerchant = computed(
  () => formData.value.merchantType === MerchantTypeEnum.SECOND
)

// 联动，当二级币商切换为一级币商时，清空已选择的上级币商
watch(
  () => formData.value.merchantType,
  newType => {
    if (newType !== MerchantTypeEnum.SECOND) {
      parentGoldMerchant.value = {}
      formData.value.parentId = undefined
    }
  }
)

// 监听用户选择
watch(
  () => user.value.id,
  newId => {
    if (newId) {
      formData.value.userId = newId
    }
  }
)

// 监听上级币商选择
watch(
  () => parentGoldMerchant.value.id,
  newParentId => {
    if (newParentId) {
      formData.value.parentId = newParentId
    }
  }
)

// 表单验证规则
const rules = reactive<ElFormRules<GoldMerchantAddFormData>>({
  userId: [{ required: true, message: t('common.selectUser') }],
  merchantType: [
    { required: true, message: t('validator.required'), trigger: 'change' }
  ],
  whatsapp: [
    {
      validator: (rule, value, callback) => {
        // 二级币商时WhatsApp不是必填项
        if (formData.value.merchantType === MerchantTypeEnum.SECOND) {
          // 如果有值，验证格式
          if (value && !/^\d{10,15}$/.test(value)) {
            callback(
              new Error(
                t('wallet.goldMerchantManageList.pleaseInputWhatsAppTip')
              )
            )
          } else {
            callback()
          }
        } else {
          // 一级币商时必填
          if (!value) {
            callback(
              new Error(t('wallet.goldMerchantManageList.pleaseInputWhatsApp'))
            )
          } else if (!/^\d{10,15}$/.test(value)) {
            // callback(new Error('WhatsApp号码格式不正确'))
            callback()
          } else {
            callback()
          }
        }
      },
      trigger: 'blur'
    }
  ],
  parentId: [
    {
      validator: (rule, value, callback) => {
        if (formData.value.merchantType === MerchantTypeEnum.SECOND && !value) {
          callback(
            new Error(
              t(
                'wallet.goldMerchantManageList.secondLevelMerchantMustSelectParentMerchant'
              )
            )
          )
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ],
  sellingCountryCodes: [
    {
      validator: (rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(
            new Error(
              t('wallet.goldMerchantManageList.pleaseSelectSellingCountry')
            )
          )
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
})

// 重置表单
const resetForm = () => {
  formRef.value?.resetFields()
  Object.assign(formData, {
    merchantType: MerchantTypeEnum.FIRST,
    forTest: 0,
    sellingCountryCodes: []
  })
  user.value = {}
  parentGoldMerchant.value = {}
}

// 提交表单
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
    loading.value = true

    const res = await addGoldMerchant({
      ...formData.value
    })

    if (res.success) {
      message(t('submit.success'), {
        type: 'success'
      })
      emit('confirm', { ...formData.value })
      visible.value = false
      resetForm()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    loading.value = false
  }
}

// 关闭对话框
const handleClose = () => {
  visible.value = false
  resetForm()
}

const openUserListModal = () => {
  userListModalRef.value?.open()
}

const openGoldMerchantListModal = () => {
  goldMerchantListModalRef.value?.open()
}

const fetchGoldMerchantList = (
  params: GoldMerchantSearchParams & PageRequestParams
) => getGoldMerchantList(params)

const fetchUserListByParams = (params: Parameters<typeof fetchUserList>[0]) => {
  const req: UserListSearchParams = params.req || {}

  return fetchUserList({ ...params, req })
}

const handleSelectUser = (row: UserListTableRow) => {
  user.value.id = row.id
  user.value.name = row.nickname
}

const handleSelectGoldMerchant = (row: GoldMerchantListItem) => {
  parentGoldMerchant.value.id = row.id
  parentGoldMerchant.value.name = row.nickname
}

defineExpose({
  open: () => (visible.value = true),
  close: handleClose
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="`${t('buttons.add')}${t('common.coinSeller')}`"
    width="50vw"
    :close-on-click-modal="false"
    @closed="handleClose"
  >
    <template #default>
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="auto"
        class="px-3 md:px-5"
      >
        <el-row :gutter="24">
          <el-col
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('common.selectUser')"
              prop="userId"
              required
            >
              <template v-if="!user.id">
                <CustomButton
                  scene="suffix"
                  type="primary"
                  @click="openUserListModal()"
                >
                  {{ t('common.selectUser') }}
                </CustomButton>
              </template>

              <template v-else>
                <el-tooltip
                  placement="top"
                  :content="user.name"
                >
                  {{ user.name }}
                </el-tooltip>
              </template>
            </el-form-item>
          </el-col>

          <el-col
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('common.merchantType')"
              prop="merchantType"
              required
            >
              <el-select
                v-model="formData.merchantType"
                style="width: 100%"
              >
                <el-option
                  v-for="type in merchantTypeOptions"
                  :key="type.value"
                  :label="type.label"
                  :value="type.value"
                />
              </el-select>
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
              :required="formData.merchantType === MerchantTypeEnum.FIRST"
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
                :min="0"
                :placeholder="t('common.pleaseInput')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col
            v-if="showParentMerchant"
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('common.parentMerchant')"
              prop="parentId"
              :required="showParentMerchant"
            >
              <template v-if="!parentGoldMerchant.id">
                <CustomButton
                  scene="suffix"
                  type="primary"
                  @click="openGoldMerchantListModal()"
                >
                  {{
                    t(
                      'wallet.goldMerchantManageList.pleaseSelectParentMerchant'
                    )
                  }}
                </CustomButton>
              </template>

              <template v-else>
                <el-tooltip
                  placement="top"
                  :content="parentGoldMerchant.name"
                >
                  {{ parentGoldMerchant.name }}
                </el-tooltip>
              </template>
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
            v-if="formData.merchantType === MerchantTypeEnum.FIRST"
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
              required
            >
              <CountrySelect v-model="formData.sellingCountryCodes" />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item :label="t('common.remark')">
              <el-input
                v-model="formData.remark"
                type="textarea"
                :rows="3"
                :placeholder="t('common.pleaseInput')"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!-- @vue-generic { UserListSearchParams, UserListTableRow } -->
      <ListModal
        ref="userListModalRef"
        :title="t('menus.userList')"
        search-label-width="auto"
        :search-columns="userSearchColumns()"
        :table-columns="userTableColumns"
        :search-params="userSearchParamsConfig.searchParams"
        :fetch-api="fetchUserListByParams as any"
        @confirm="handleSelectUser"
      >
        <template #avatar="{ row }">
          <el-avatar
            shape="square"
            :src="row.avatar"
          />
        </template>
      </ListModal>

      <!-- @vue-generic { GoldMerchantSearchParams, GoldMerchantListItem } -->
      <ListModal
        ref="goldMerchantListModalRef"
        :title="t('menus.goldMerchantList')"
        search-label-width="auto"
        :search-columns="goldMerchantSearchColumns()"
        :table-columns="goldMerchantTableColumns"
        :search-params="goldMerchantSearchParamsConfig.searchParams"
        :transform-params="goldMerchantSearchParamsConfig.transformParams"
        :fetch-api="fetchGoldMerchantList"
        @confirm="handleSelectGoldMerchant"
      >
        <template #avatar="{ row }">
          <el-avatar
            shape="square"
            :src="row.avatar"
          />
        </template>
      </ListModal>
    </template>

    <template #footer>
      <div class="text-right">
        <CustomButton
          preset="close"
          @click="handleClose"
        />

        <CustomButton
          preset="confirm"
          :loading="loading"
          @click="handleSubmit"
        />
      </div>
    </template>
  </el-dialog>
</template>
