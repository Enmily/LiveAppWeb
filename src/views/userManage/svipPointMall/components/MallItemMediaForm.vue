<script setup lang="ts">
import type { MallItemForm } from './mallItemForm.types'
import { t } from '@/plugins/i18n'

/**
 * 商品文案表单：商品详情 / 兑换说明（含多语言入口）。
 */

const form = defineModel<MallItemForm>({ required: true })

const emit = defineEmits<{
  'open-i18n': [field: 'desc' | 'guide']
}>()
</script>

<template>
  <!-- 4. 商品详情 + 多语言 -->
  <el-form-item
    class="mt-10"
    :label="t('svipPointMall.editModal.labels.desc')"
    prop="desc"
  >
    <el-input
      v-model="form.desc"
      :placeholder="t('svipPointMall.editModal.placeholders.desc')"
      style="flex: 1"
    />

    <CustomButton
      scene="suffix"
      type="primary"
      @click="emit('open-i18n', 'desc')"
    >
      {{ t('svipPointMall.editModal.buttons.i18nConfig') }}
    </CustomButton>
  </el-form-item>

  <!-- 5. 兑换说明 + 多语言 -->
  <el-form-item :label="t('svipPointMall.editModal.labels.exchangeGuide')">
    <el-input
      v-model="form.exchangeGuide"
      :placeholder="t('svipPointMall.editModal.placeholders.exchangeGuide')"
      style="flex: 1"
    />

    <CustomButton
      scene="suffix"
      type="primary"
      @click="emit('open-i18n', 'guide')"
    >
      {{ t('svipPointMall.editModal.buttons.i18nConfig') }}
    </CustomButton>
  </el-form-item>
</template>
