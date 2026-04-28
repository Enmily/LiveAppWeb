<script setup lang="ts">
import type { I18nField, MallItemForm } from './mallItemForm.types'
import { defaultMallItemForm } from './mallItemForm.types'

import type {
  I18nMap,
  MallItemAddOrUpdateRequest,
  MallItemRecord
} from '../types'
import {
  MallProductTypeEnum,
  MallStockConfigTypeEnum,
  MallUserLimitTypeEnum,
  MallValidityTypeEnum
} from '../types'
import { computed, nextTick, ref, watch } from 'vue'
import {
  getDefaultRewardTemplate,
  getRewardTemplateOptions,
  parseRegionCodes,
  pickLocaleText
} from '../pageConfig'
import { saveMallItem, uploadMallItemAsset } from '@/api/userManage/mallItem'
import { COUNTRY_OPTIONS } from '@/constants/common'
import DressUpPickerModal from './DressUpPickerModal.vue'
import I18nModal from '@/views/dressUp/list/components/I18nModal.vue'
import MallItemBasicForm from './MallItemBasicForm.vue'
import MallItemMediaForm from './MallItemMediaForm.vue'
import MallItemRulesForm from './MallItemRulesForm.vue'

import type { DressUpListItem, I18nData } from '@/views/dressUp/list/types'
import { ElMessageBox } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useI18n } from 'vue-i18n'

/**
 * 商品「新增/编辑」弹窗。
 *
 * 本组件只负责：
 *   - 表单状态（form / countries / 编辑标识）
 *   - 表单校验规则与跨字段联动 watch
 *   - 外部弹窗（多语言 / 装扮 picker）的编排
 *   - zip 上传 API 调用 + 校验状态清理
 *   - 提交编排
 *
 * 三个子组件（Basic / Media / Rules）只负责字段渲染，副作用通过 emit 上抛由本组件处理。
 */

const { locale } = useI18n()

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  ok: []
  cancel: []
}>()

const formRef = ref()
const form = ref<MallItemForm>(defaultMallItemForm())
const countries = ref<string[][]>([])

const isEdit = ref(false)
const editId = ref<number>()
const previewImg = ref('')
const uploading = ref(false)
const confirmLoading = ref(false)

const i18nModalRef = ref<InstanceType<typeof I18nModal>>()
const dressUpPickerRef = ref<InstanceType<typeof DressUpPickerModal>>()
const currentI18nField = ref<I18nField>('name')

const title = computed(() =>
  isEdit.value
    ? t('svipPointMall.editModal.editTitle')
    : t('svipPointMall.editModal.addTitle')
)

const isDressUp = computed(
  () => form.value.type === MallProductTypeEnum.DRESS_UP
)

// ============ 校验规则 ============
const rules = computed(() => {
  const r: Record<string, unknown[]> = {
    type: [
      { required: true, message: t('validator.required'), trigger: 'change' }
    ],
    rewardTemplateCode: [
      {
        required: true,
        message: t('svipPointMall.validator.rewardTemplateRequired'),
        trigger: 'change'
      }
    ],
    name: [
      { required: true, message: t('validator.required'), trigger: 'blur' }
    ],
    price: [
      { required: true, message: t('validator.required'), trigger: 'blur' }
    ],
    desc: [
      { required: true, message: t('validator.required'), trigger: 'blur' }
    ]
  }

  if (isDressUp.value) {
    r.refAssetId = [
      { required: true, message: t('validator.required'), trigger: 'change' }
    ]
  } else {
    r.coverUrlI18n = [
      { required: true, message: t('validator.required'), trigger: 'change' }
    ]
  }

  if (form.value.validityType === MallValidityTypeEnum.LIMITED) {
    r.validityDays = [
      { required: true, message: t('validator.required'), trigger: 'blur' }
    ]
  }
  if (form.value.stockConfigType === MallStockConfigTypeEnum.MONTHLY) {
    r.stockLimitPerMonth = [
      { required: true, message: t('validator.required'), trigger: 'blur' }
    ]
  }
  if (form.value.userLimitType === MallUserLimitTypeEnum.MONTHLY) {
    r.userLimitPerMonth = [
      {
        required: true,
        message: t('svipPointMall.validator.userLimitRequired'),
        trigger: 'blur'
      }
    ]
  }

  return r
})

// ============ 跨字段联动 watch ============

// type 切换：当前模板若不属于新 type 允许集才重置（保住编辑回显）
watch(
  () => form.value.type,
  newType => {
    const allowed = getRewardTemplateOptions(newType).map(
      o => o.value as string
    )
    const current = form.value.rewardTemplateCode

    if (!current || !allowed.includes(current as string)) {
      form.value.rewardTemplateCode = getDefaultRewardTemplate(newType)
    }
    nextTick(() => formRef.value?.clearValidate('rewardTemplateCode'))
  }
)

watch(
  () => form.value.validityType,
  () => {
    if (form.value.validityType === MallValidityTypeEnum.PERMANENT) {
      form.value.validityDays = void 0
    }
    nextTick(() => formRef.value?.clearValidate('validityDays'))
  }
)

watch(
  () => form.value.stockConfigType,
  (newVal, oldVal) => {
    if (newVal === MallStockConfigTypeEnum.UNLIMITED) {
      form.value.stockLimitPerMonth = void 0
    }
    nextTick(() => formRef.value?.clearValidate('stockLimitPerMonth'))

    // 仅在「编辑现有商品」且确实切换了配置类型时弹确认；新增表单的初始切换无需打扰
    if (
      isEdit.value &&
      oldVal !== void 0 &&
      newVal !== void 0 &&
      oldVal !== newVal
    ) {
      ElMessageBox.alert(
        t('svipPointMall.editModal.stockSwitchHint'),
        t('svipPointMall.editModal.stockSwitchTitle'),
        { type: 'warning', confirmButtonText: t('buttons.confirm') }
      ).catch(() => void 0)
    }
  }
)

watch(
  () => form.value.userLimitType,
  () => {
    if (form.value.userLimitType === MallUserLimitTypeEnum.UNLIMITED) {
      form.value.userLimitPerMonth = void 0
    }
    nextTick(() => formRef.value?.clearValidate('userLimitPerMonth'))
  }
)

// ============ 子组件回调 ============

const openI18nModal = (field: I18nField) => {
  currentI18nField.value = field
  const dataMap: Record<I18nField, I18nMap> = {
    name: form.value.nameI18n,
    desc: form.value.descI18n,
    guide: form.value.exchangeGuideI18n
  }

  i18nModalRef.value?.open(dataMap[field] as I18nData, void 0)
}

const handleI18nConfirm = (data: I18nData) => {
  const cleaned = Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== null)
  ) as I18nMap

  if (currentI18nField.value === 'name') {
    form.value.nameI18n = cleaned
  } else if (currentI18nField.value === 'desc') {
    form.value.descI18n = cleaned
  } else if (currentI18nField.value === 'guide') {
    form.value.exchangeGuideI18n = cleaned
  }
}

const handleDressUpSelect = (item: DressUpListItem) => {
  form.value.refAssetId = item.dressId
  previewImg.value = item.dressImg
  formRef.value?.clearValidate('refAssetId')
}

const handleUploadZip = async (file: File) => {
  uploading.value = true
  try {
    const fd = new FormData()

    fd.set('file', file, file.name)
    const res = await uploadMallItemAsset(fd)

    if (res.success && res.result) {
      const { resourceMap } = res.result

      form.value.coverUrlI18n = {
        ...form.value.coverUrlI18n,
        ...resourceMap.coverUrlI18n
      }
      form.value.detailUrlI18n = {
        ...form.value.detailUrlI18n,
        ...resourceMap.detailUrlI18n
      }
      formRef.value?.clearValidate('coverUrlI18n')
      message(t('operation.success'), { type: 'success' })
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error: any) {
    console.error(error)
    message(error?.message || t('operation.failed'), { type: 'error' })
  } finally {
    uploading.value = false
  }
}

const handleClearCover = () => {
  form.value.coverUrlI18n = null
  form.value.detailUrlI18n = null
}

// ============ 国家级联：record 回显时把 string[] -> string[][] ============
const convertCountriesToCascaderFormat = (codes: string[]): string[][] => {
  if (!codes?.length) {
    return []
  }
  const result: string[][] = []

  codes.forEach(value => {
    if (['TR', 'OTHER', 'ALL'].includes(value)) {
      result.push([value])
      return
    }
    for (const parent of COUNTRY_OPTIONS) {
      if (parent.children) {
        const child = parent.children.find(c => c.value === value)

        if (child) {
          result.push([parent.value, child.value])
          break
        }
      }
    }
  })
  return result
}

// ============ open / close / submit ============

const open = (record?: MallItemRecord) => {
  visible.value = true
  isEdit.value = !!record?.id
  editId.value = record?.id
  if (isDressUp.value) {
    previewImg.value = ''
  }

  nextTick(() => {
    if (record) {
      const codes = parseRegionCodes(record.regionList)

      form.value = {
        type: record.type,
        rewardTemplateCode: record.rewardTemplateCode,
        name: pickLocaleText(record.nameI18n, locale.value) || '',
        nameI18n: record.nameI18n ?? {},
        price: record.price,
        refAssetId: record.refAssetId,
        coverUrlI18n: record.coverUrlI18n ?? null,
        detailUrlI18n: record.detailUrlI18n ?? null,
        desc: pickLocaleText(record.descI18n, locale.value) || '',
        descI18n: record.descI18n ?? {},
        exchangeGuide:
          pickLocaleText(record.exchangeGuideI18n, locale.value) || '',
        exchangeGuideI18n: record.exchangeGuideI18n ?? {},
        validityType: record.validityType,
        validityDays: record.validityDays,
        stockConfigType: record.stockConfigType,
        stockLimitPerMonth: record.stockLimitPerMonth,
        userLimitType: record.userLimitType,
        userLimitPerMonth: record.userLimitPerMonth,
        minLevel: record.minLevel ?? 0,
        status: record.status,
        countryList: codes
      }
      countries.value = convertCountriesToCascaderFormat(codes)
    } else {
      form.value = defaultMallItemForm()
      countries.value = []
    }
    formRef.value?.clearValidate()
  })
}

const close = () => {
  visible.value = false
  isEdit.value = false
  editId.value = void 0
  form.value = defaultMallItemForm()
  countries.value = []
}

const handleCancel = () => {
  emit('cancel')
  close()
}

const buildSubmitData = (): MallItemAddOrUpdateRequest => {
  const f = form.value
  // 主输入框对应「当前 IDE 语言」槽位，避免英文运营把英文文案塞进 zh-CN 槽位
  const primaryLocale = locale.value || 'en'
  const nameI18n = { ...f.nameI18n }

  if (f.name) {
    nameI18n[primaryLocale] = f.name
  }
  const descI18n = { ...f.descI18n }

  if (f.desc) {
    descI18n[primaryLocale] = f.desc
  }
  const guideI18n = { ...f.exchangeGuideI18n }

  if (f.exchangeGuide) {
    guideI18n[primaryLocale] = f.exchangeGuide
  }

  const data: MallItemAddOrUpdateRequest = {
    type: f.type,
    rewardTemplateCode: f.rewardTemplateCode!,
    nameI18n,
    descI18n,
    exchangeGuideI18n: guideI18n,
    price: f.price,
    coverUrlI18n: f.coverUrlI18n || void 0,
    detailUrlI18n: f.detailUrlI18n || void 0,
    status: f.status,
    stockConfigType: f.stockConfigType,
    validityType: f.validityType,
    userLimitType: f.userLimitType,
    minLevel: f.minLevel ?? 0,
    regionList: f.countryList.length ? JSON.stringify(f.countryList) : void 0
  }

  if (isDressUp.value) {
    data.refAssetId = f.refAssetId
  }
  if (f.stockConfigType === MallStockConfigTypeEnum.MONTHLY) {
    data.stockLimitPerMonth = f.stockLimitPerMonth
  }
  if (f.validityType === MallValidityTypeEnum.LIMITED) {
    data.validityDays = f.validityDays
  }
  if (f.userLimitType === MallUserLimitTypeEnum.MONTHLY) {
    data.userLimitPerMonth = f.userLimitPerMonth
  }
  if (isEdit.value) {
    data.id = editId.value
  }

  return data
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true
    const data = buildSubmitData()
    const res = await saveMallItem(data)

    if (res.success) {
      message(t('operation.success'), { type: 'success' })
      emit('ok')
      close()
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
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
    width="770"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="auto"
      label-position="right"
    >
      <MallItemBasicForm
        v-model="form"
        :preview-img="previewImg"
        :uploading="uploading"
        @open-i18n="openI18nModal"
        @open-dress-picker="dressUpPickerRef?.open()"
        @upload-zip="handleUploadZip"
        @clear-cover="handleClearCover"
      />

      <MallItemMediaForm
        v-model="form"
        @open-i18n="openI18nModal"
      />

      <MallItemRulesForm
        v-model="form"
        v-model:countries="countries"
      />
    </el-form>

    <template #footer>
      <CustomButton @click="handleCancel">
        {{ t('buttons.close') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :loading="confirmLoading"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </CustomButton>
    </template>

    <I18nModal
      ref="i18nModalRef"
      @confirm="handleI18nConfirm"
    />

    <DressUpPickerModal
      ref="dressUpPickerRef"
      @select="handleDressUpSelect"
    />
  </el-dialog>
</template>

<style lang="scss" scoped>
:deep(.el-form-item__content) {
  gap: 1rem;
}
</style>
