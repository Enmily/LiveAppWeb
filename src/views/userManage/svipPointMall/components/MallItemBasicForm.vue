<script setup lang="ts">
import type { MallItemForm } from './mallItemForm.types'
import { MallProductTypeEnum } from '../types'
import { computed } from 'vue'
import {
  getProductTypeOptions,
  getRewardTemplateOptions
} from '../pageConfig'
import { ElUpload, type UploadRequestHandler } from 'element-plus'
import { t } from '@/plugins/i18n'

/**
 * 商品基础信息表单：类型 / 权益模板 / 名称 / 价格 / 商品图。
 * 子组件不持有业务状态，所有副作用通过 emit 上抛由 EditModal 编排。
 */

const form = defineModel<MallItemForm>({ required: true })

defineProps<{
  /** 装扮 picker 选中后传入的图片预览 url */
  previewImg?: string
  /** zip 上传中（modal 控制） */
  uploading?: boolean
}>()

const emit = defineEmits<{
  /** 打开多语言弹窗（modal 持有 i18n modal 引用） */
  'open-i18n': [field: 'name']
  /** 打开装扮 picker */
  'open-dress-picker': []
  /** 用户上传 zip：把 file 抛给 modal，由 modal 统一处理 API + 校验清理 */
  'upload-zip': [file: File]
  /** 重置已上传的 cover / detail 多语言图 */
  'clear-cover': []
}>()

const isDressUp = computed(
  () => form.value.type === MallProductTypeEnum.DRESS_UP
)

/** 已上传的 cover / detail i18n 图集合，用于上传完成后展示 */
const i18nImages = computed(() => {
  if (!form.value.coverUrlI18n) {
    return null
  }
  const imgs: { name: string; url: string }[] = []
  Object.entries(form.value.coverUrlI18n).forEach(([key, value]) => {
    imgs.push({ name: `cover_${key}`, url: value })
  })
  if (form.value.detailUrlI18n) {
    Object.entries(form.value.detailUrlI18n).forEach(([key, value]) => {
      imgs.push({ name: `detail_${key}`, url: value })
    })
  }
  return imgs
})

/** el-upload 走 http-request 自定义上传：实际 API 调用在 modal */
const handleUpload: UploadRequestHandler = options => {
  const file = options.file as File
  emit('upload-zip', file)
  // 返回一个永不 resolve 的占位 promise；真实结果由 modal 通过 props（form.coverUrlI18n）回填
  return new Promise(() => void 0)
}
</script>

<template>
  <!-- 0. 类型 -->
  <el-form-item
    :label="t('svipPointMall.editModal.labels.type')"
    prop="type"
  >
    <el-select
      v-model="form.type"
      class="w-full"
    >
      <el-option
        v-for="opt in getProductTypeOptions()"
        :key="opt.value"
        :label="opt.label"
        :value="opt.value"
      />
    </el-select>
  </el-form-item>

  <!-- 0.1 权益模板（必选，决定后端履约链路；装扮类型仅一项且锁定） -->
  <el-form-item
    :label="t('svipPointMall.editModal.labels.rewardTemplate')"
    prop="rewardTemplateCode"
  >
    <el-select
      v-model="form.rewardTemplateCode"
      class="w-full"
      :placeholder="t('svipPointMall.editModal.placeholders.rewardTemplate')"
      :disabled="isDressUp"
    >
      <el-option
        v-for="opt in getRewardTemplateOptions(form.type)"
        :key="opt.value"
        :label="opt.label"
        :value="opt.value"
      />
    </el-select>
  </el-form-item>

  <!-- 1. 名称 + 多语言 -->
  <el-form-item
    :label="t('svipPointMall.editModal.labels.name')"
    prop="name"
  >
    <el-input
      v-model="form.name"
      :placeholder="t('svipPointMall.editModal.placeholders.name')"
      style="flex: 1"
    />

    <CustomButton
      scene="suffix"
      type="primary"
      @click="emit('open-i18n', 'name')"
    >
      {{ t('svipPointMall.editModal.buttons.i18nConfig') }}
    </CustomButton>
  </el-form-item>

  <!-- 2. 价格 -->
  <el-form-item
    :label="t('svipPointMall.editModal.labels.price')"
    prop="price"
  >
    <el-input-number
      v-model="form.price"
      :min="1"
      :step="1"
      :precision="0"
      :controls="false"
      :placeholder="t('svipPointMall.editModal.placeholders.price')"
      class="w-full price-input"
    />
  </el-form-item>

  <!-- 3.A 商品图：装扮类型 -->
  <el-form-item
    v-if="isDressUp"
    :label="t('svipPointMall.editModal.labels.coverImage')"
    prop="refAssetId"
    required
  >
    <div class="flex w-full gap-2">
      <div class="fle w-full flex-col items-start">
        <el-input
          v-model="form.refAssetId"
          class="w-full"
          :placeholder="t('svipPointMall.editModal.placeholders.refAssetId')"
          style="flex: 1"
        />

        <el-image
          v-if="previewImg"
          :src="previewImg"
          class="h-28 w-28 rounded-lg border mt-2"
          fit="cover"
          :preview-src-list="[previewImg]"
          preview-teleported
        />
      </div>

      <CustomButton
        class="shrink-0"
        scene="suffix"
        type="primary"
        @click="emit('open-dress-picker')"
      >
        {{ t('svipPointMall.editModal.buttons.viewId') }}
      </CustomButton>
    </div>
  </el-form-item>

  <!-- 3.B 商品图：其他类型，zip 上传 + 多语言图回显 -->
  <el-form-item
    v-else
    :label="t('svipPointMall.editModal.labels.coverImage')"
    prop="coverUrlI18n"
    class="mt-10"
  >
    <el-upload
      v-if="!i18nImages"
      :show-file-list="false"
      :limit="1"
      :http-request="handleUpload"
      accept=".zip"
    >
      <template #trigger>
        <CustomButton
          scene="suffix"
          type="default"
          :loading="uploading"
        >
          <IconifyIconOnline
            class="mr-2 text-xl"
            icon="material-symbols:upload-rounded"
          />

          <span> {{ t('svipPointMall.editModal.buttons.upload') }}</span>
        </CustomButton>
      </template>
    </el-upload>

    <div
      v-else
      class="flex justify-between"
    >
      <div class="flex flex-wrap gap-2">
        <div
          v-for="item in i18nImages"
          :key="item.name"
          class="flex flex-col items-center gap-1 relative"
        >
          <el-image
            :src="item.url"
            class="el-image w-28 h-28 rounded"
            fit="cover"
            :preview-src-list="i18nImages?.map(it => it.url)"
            preview-teleported
          />

          <span class="text-sm text-center">{{ item.name }}</span>
        </div>
      </div>

      <CustomButton
        v-if="i18nImages"
        scene="suffix"
        type="danger"
        class="mt-2"
        @click="emit('clear-cover')"
      >
        {{ t('buttons.reset') }}
      </CustomButton>
    </div>
  </el-form-item>
</template>

<style lang="scss" scoped>
.price-input {
  width: 20rem;
}
</style>
