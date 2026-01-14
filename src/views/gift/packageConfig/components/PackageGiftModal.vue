<script setup lang="ts">
import { computed, ref } from 'vue'
import EffectsUpload from '@/components/gift/EffectsUpload.vue'
import ImageUpload from '@/components/common/ImageUpload.vue'
import { message } from '@/utils/message'

import { ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import type { GiftPackageConfig, ILocale, UploadZipResult } from '../type'
import LocaleEditModal from './LocaleEditModal.vue'
import { getTokenFromCookies } from '@/utils/common'

import {
  GOLD_CURRENCY_TYPE,
  GiftPackageStatus,
  GiftPackageType,
  UPLOAD_ACTION,
  buildGiftPackageStatusOptions,
  buildGiftPackageTypeOptions,
  localeEditTypeEnum
} from '../config'
import { addPackageGift, updatePackageGift } from '@/api/gift/packageConfig'
import { formatToken } from '@/utils/auth'
import { t } from '@/plugins/i18n'
import { useI18n } from 'vue-i18n'

// 组件名
defineOptions({ name: 'PackageGiftModal' })

// 事件
const emit = defineEmits(['submit'])

// 引用
const formRef = ref<FormInstance>()

// 表单默认值（对齐 GiftPackageConfig）
const defaultForm = (): GiftPackageConfig => ({
  id: undefined,
  type: undefined, // 1免费 2付费
  name: {
    en: '',
    cn: '',
    ar: '',
    tr: ''
  },
  description: {
    en: '',
    cn: '',
    ar: '',
    tr: ''
  },
  currencyType: GOLD_CURRENCY_TYPE, // 固定金币
  coinValue: undefined,
  scoreValue: undefined,
  icon: '',
  dynamicLowUrl: '',
  dynamicMidUrl: '',
  dynamicHighUrl: '',
  status: GiftPackageStatus.ON, // 1启用 0禁用
  remark: ''
})

const form = ref<GiftPackageConfig>(defaultForm())
const isShow = ref(false)
const isEdit = computed(() => form.value.id !== undefined)

const title = computed(() =>
  isEdit.value
    ? t('gift.packageConfig.modal.title.edit')
    : t('gift.packageConfig.modal.title.add')
)

// 选项依赖当前语言，语言切换时重建
const { locale } = useI18n()
const giftPackageTypeOptions = computed(() => {
  void locale.value
  return buildGiftPackageTypeOptions()
})
const giftPackageStatusOptions = computed(() => {
  void locale.value
  return buildGiftPackageStatusOptions()
})

// 校验规则（仅必填，不做实时联动判断）
const rules: FormRules = {
  type: [
    {
      required: true,
      message: t('gift.packageConfig.modal.placeholders.selectType'),
      trigger: 'change'
    }
  ],
  'name.en': [
    {
      required: true,
      message: t('gift.packageConfig.modal.placeholders.enterName'),
      trigger: 'blur'
    }
  ],
  coinValue: [
    {
      required: true,
      message: t('gift.packageConfig.modal.placeholders.enterCoin'),
      trigger: 'change'
    }
  ],
  scoreValue: [
    {
      required: true,
      message: t('gift.packageConfig.modal.placeholders.enterScore'),
      trigger: 'change'
    }
  ],
  icon: [
    {
      required: true,
      message: t('gift.packageConfig.modal.placeholders.uploadIcon'),
      trigger: 'change'
    }
  ]
}

// 对外暴露
const reset = () => {
  form.value = defaultForm()
  isShow.value = true
}
const showAdd = () => reset()
const showEdit = (row: Partial<GiftPackageConfig>) => {
  reset()
  const data = { ...row, ...row.name, ...row.description }

  form.value = { ...defaultForm(), ...data }
}

const showCopy = (row: Partial<GiftPackageConfig>) => {
  const data = { ...row, ...row.name, ...row.description }

  form.value = { ...defaultForm(), ...data }
  isShow.value = true
}

defineExpose({ showAdd, showEdit, showCopy })

// 多语言弹窗
const localeEditType = ref<localeEditTypeEnum>(localeEditTypeEnum.name)
const localeEditModalRef = ref<typeof LocaleEditModal>()
const openNameLanguages = () => {
  localeEditType.value = localeEditTypeEnum.name

  localeEditModalRef.value?.show({
    title: t('gift.packageConfig.modal.fields.name'),
    maxLength: 20,
    data: form.value.name
  })
}

const openDescLanguages = () => {
  localeEditType.value = localeEditTypeEnum.description

  localeEditModalRef.value?.show({
    title: t('gift.packageConfig.modal.fields.desc'),
    maxLength: 40,
    data: form.value.description
  })
}
const saveNameLanguages = (langObj: ILocale) => {
  if (langObj) {
    if (localeEditType.value === localeEditTypeEnum.name) {
      form.value.name = {
        ...langObj
      }
    }
    if (localeEditType.value === localeEditTypeEnum.description) {
      form.value.description = {
        ...langObj
      }
    }
  }
}

// 提交
/**
 * 校验金币价格与积分关系
 * @returns 是否通过校验
 */
const checkScoreCoinRelation = async (): Promise<boolean> => {
  const coin = Number(form.value.coinValue ?? 0)
  const score = Number(form.value.scoreValue ?? 0)

  if (!Number.isFinite(coin) || !Number.isFinite(score)) {
    message(t('gift.packageConfig.modal.relation.notNumber'), {
      type: 'warning'
    })
    return false
  }

  // 严格约束：积分不能大于金币
  if (score > coin) {
    message(t('gift.packageConfig.modal.relation.scoreGtCoin'), {
      type: 'warning'
    })
    return false
  }

  // 积分小于金币：弹二次确认
  if (score < coin) {
    try {
      await ElMessageBox.confirm(
        t('gift.packageConfig.modal.relation.confirmContent'),
        t('gift.packageConfig.modal.relation.confirmTitle'),
        {
          type: 'warning',
          confirmButtonText: t('gift.packageConfig.modal.relation.confirm'),
          cancelButtonText: t('gift.packageConfig.modal.relation.cancel')
        }
      )
      return true
    } catch {
      // 取消：积分清零并提示
      form.value.scoreValue = undefined
      message(t('gift.packageConfig.modal.relation.cancelMessage'), {
        type: 'info'
      })
      return false
    }
  }

  // 相等：直接通过
  return true
}
const handleSubmit = async () => {
  await formRef.value?.validate()

  // 提交前做一次检查
  const canProceed = await checkScoreCoinRelation()

  if (!canProceed) {
    return
  }

  const data: GiftPackageConfig = {
    currencyType: GOLD_CURRENCY_TYPE,
    ...form.value
  }

  const res = await (isEdit.value
    ? updatePackageGift(data)
    : addPackageGift(data))

  // 这里留给你接入包裹配置的具体 API
  if (res.resultCode === 1) {
    message(t('gift.packageConfig.modal.saveSuccess'), { type: 'success' })
    emit('submit')
    isShow.value = false
  } else {
    if (typeof res.result === 'string') {
      message(res.result, {
        type: 'error'
      })
    } else {
      message(res.message, {
        type: 'error'
      })
    }
  }
}

const tokenHeader = ref({
  Authorization: formatToken(getTokenFromCookies())
})
const onUploadSuccess = (res: BaseResponse<UploadZipResult>) => {
  if (res.resultCode === 1) {
    form.value.icon = res.result?.resourceMap?.icon || ''
    form.value.dynamicLowUrl = res.result?.resourceMap?.low_effect || ''
    form.value.dynamicMidUrl = res.result?.resourceMap?.mid_effect || ''
    form.value.dynamicHighUrl = res.result?.resourceMap?.high_effect || ''
  } else {
    if (typeof res.result === 'string') {
      message(res.result, {
        type: 'error'
      })
    } else {
      message(res.message, {
        type: 'error'
      })
    }
  }
}

const handleTypeChange = () => {
  if (form.value?.type === GiftPackageType.FREE) {
    form.value.scoreValue = 0
    form.value.coinValue = 0
  }
}
</script>

<template>
  <el-dialog
    v-model="isShow"
    class="PackageGiftModal"
    width="65%"
    draggable
    destroy-on-close
    :title="title"
    :close-on-click-modal="false"
    @click.stop
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="auto"
      @click.stop
    >
      <el-form-item
        v-if="isEdit"
        :label="t('gift.packageConfig.list.fields.id')"
        prop="id"
      >
        <el-input
          v-model="form.id"
          :placeholder="t('gift.packageConfig.list.search.idPlaceholder')"
          disabled
        />
      </el-form-item>

      <el-form-item
        :label="t('gift.packageConfig.modal.fields.type')"
        prop="type"
      >
        <el-select
          v-model="form.type"
          :placeholder="t('gift.packageConfig.modal.placeholders.selectType')"
          :disabled="isEdit"
          @change="handleTypeChange"
        >
          <el-option
            v-for="item in giftPackageTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('gift.packageConfig.modal.fields.name')"
        prop="name.en"
      >
        <div class="flex w-full">
          <el-input
            v-model="form.name.en"
            :placeholder="t('gift.packageConfig.modal.placeholders.enterName')"
            maxlength="20"
            show-word-limit
          />

          <el-button
            type="primary"
            class="ml-8px"
            @click="openNameLanguages"
          >
            {{ t('gift.packageConfig.modal.buttons.i18n') }}
          </el-button>
        </div>
      </el-form-item>

      <el-form-item
        :label="t('gift.packageConfig.modal.fields.desc')"
        prop="description.en"
      >
        <div class="flex w-full">
          <el-input
            v-model="form.description.en"
            :placeholder="t('gift.packageConfig.modal.placeholders.enterDesc')"
            maxlength="40"
            show-word-limit
          />

          <el-button
            type="primary"
            class="ml-8px"
            @click="openDescLanguages"
          >
            {{ t('gift.packageConfig.modal.buttons.i18n') }}
          </el-button>
        </div>
      </el-form-item>

      <el-form-item :label="t('gift.packageConfig.modal.fields.currency')">
        <el-input
          :model-value="t('gift.packageConfig.modal.currency.gold')"
          disabled
        />
      </el-form-item>

      <el-form-item
        :label="t('gift.packageConfig.modal.fields.coinValue')"
        prop="coinValue"
      >
        <el-input
          v-model="form.coinValue"
          type="number"
          :min="1"
          :max="5000000"
          :placeholder="t('gift.packageConfig.modal.placeholders.enterCoin')"
          :disabled="isEdit || form?.type === GiftPackageType.FREE"
        />
      </el-form-item>

      <el-form-item
        :label="t('gift.packageConfig.modal.fields.scoreValue')"
        prop="scoreValue"
      >
        <el-input
          v-model="form.scoreValue"
          type="number"
          :min="1"
          :max="5000000"
          :placeholder="t('gift.packageConfig.modal.placeholders.enterScore')"
          :disabled="isEdit || form?.type === GiftPackageType.FREE"
        />
      </el-form-item>

      <el-form-item :label="t('gift.packageConfig.modal.fields.resource')">
        <el-upload
          accept="zip"
          :action="UPLOAD_ACTION"
          :show-file-list="false"
          :on-success="onUploadSuccess"
          :headers="tokenHeader"
        >
          <el-button
            type="primary"
            plain
          >
            {{ t('gift.packageConfig.modal.buttons.oneClickUpload') }}
          </el-button>
        </el-upload>
      </el-form-item>

      <ImageUpload
        v-model="form.icon"
        :label="t('gift.packageConfig.modal.fields.icon')"
        prop="icon"
        accept="image/png, image/jpeg, image/gif, image/webp, image/bmp"
        required
      />

      <EffectsUpload
        v-model="form.dynamicLowUrl"
        :label="t('gift.packageConfig.modal.fields.effectLow')"
        canvas-id="svga-canvas-low"
      />

      <EffectsUpload
        v-model="form.dynamicMidUrl"
        :label="t('gift.packageConfig.modal.fields.effectMid')"
        canvas-id="svga-canvas-middle"
      />

      <EffectsUpload
        v-model="form.dynamicHighUrl"
        :label="t('gift.packageConfig.modal.fields.effectHigh')"
        canvas-id="svga-canvas-high"
      />

      <el-form-item
        :label="t('gift.packageConfig.list.fields.status')"
        prop="status"
      >
        <el-select
          v-model="form.status"
          :placeholder="t('gift.packageConfig.list.search.statusPlaceholder')"
        >
          <el-option
            v-for="item in giftPackageStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('gift.packageConfig.modal.fields.remark')"
        prop="remark"
      >
        <el-input
          v-model="form.remark"
          :placeholder="t('gift.packageConfig.modal.placeholders.enterRemark')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click.stop="isShow = false"
      >
        {{ t('gift.packageConfig.modal.buttons.cancel') }}
      </el-button>

      <el-button
        type="primary"
        @click.stop="handleSubmit"
      >
        {{ t('gift.packageConfig.modal.buttons.save') }}
      </el-button>
    </template>
  </el-dialog>

  <LocaleEditModal
    ref="localeEditModalRef"
    @save="saveNameLanguages"
  />
</template>

<style lang="scss" scoped>
.PackageGiftModal {
  .ml-8px {
    margin-left: 8px;
  }
}
</style>
