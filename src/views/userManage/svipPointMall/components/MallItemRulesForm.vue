<script setup lang="ts">
import {
  MallProductTypeEnum,
  MallStockConfigTypeEnum,
  MallUserLimitTypeEnum,
  MallValidityTypeEnum
} from '../types'
import type { MallItemForm } from './mallItemForm.types'
import { computed } from 'vue'
import { getMinLevelOptions } from '../pageConfig'
import { getRegionBoardOptions } from '../regionSort.pageConfig'
import { t } from '@/plugins/i18n'

const form = defineModel<MallItemForm>({ required: true })

const isDressUp = computed(
  () => form.value.type === MallProductTypeEnum.DRESS_UP
)

const validityHint = computed(() =>
  isDressUp.value
    ? t('svipPointMall.editModal.validityRadio.hintDressUp')
    : t('svipPointMall.editModal.validityRadio.hintOther')
)

const regionOptions = getRegionBoardOptions()
</script>

<template>
  <el-form-item
    :label="t('svipPointMall.editModal.labels.validity')"
    prop="validityDays"
  >
    <div class="flex flex-wrap items-center gap-4">
      <el-radio-group v-model="form.validityType">
        <el-radio :value="MallValidityTypeEnum.PERMANENT">
          {{ t('svipPointMall.editModal.validityRadio.permanent') }}
        </el-radio>

        <el-radio :value="MallValidityTypeEnum.LIMITED">
          <div class="flex items-center gap-1">
            {{ t('svipPointMall.editModal.validityRadio.limited') }}
            <el-input-number
              v-if="form.validityType === MallValidityTypeEnum.LIMITED"
              v-model="form.validityDays"
              :min="1"
              :precision="0"
              :controls="false"
              class="w-20"
            />
            {{ t('svipPointMall.editModal.validityRadio.days') }}
          </div>
        </el-radio>
      </el-radio-group>

      <span class="text-xs text-gray-400">
        {{ validityHint }}
      </span>
    </div>
  </el-form-item>

  <el-form-item
    :label="t('svipPointMall.editModal.labels.stockLimit')"
    prop="stockLimitPerMonth"
  >
    <el-radio-group v-model="form.stockConfigType">
      <el-radio :value="MallStockConfigTypeEnum.UNLIMITED">
        {{ t('svipPointMall.editModal.stockRadio.unlimited') }}
      </el-radio>

      <el-radio :value="MallStockConfigTypeEnum.MONTHLY">
        <div class="flex items-center gap-1">
          {{ t('svipPointMall.editModal.stockRadio.limited') }}
          <el-input-number
            v-if="form.stockConfigType === MallStockConfigTypeEnum.MONTHLY"
            v-model="form.stockLimitPerMonth"
            :min="1"
            :precision="0"
            :controls="false"
            class="w-20"
          />
          {{ t('svipPointMall.editModal.stockRadio.unit') }}
        </div>
      </el-radio>
    </el-radio-group>
  </el-form-item>

  <el-form-item
    :label="t('svipPointMall.editModal.labels.userLimit')"
    prop="userLimitPerMonth"
  >
    <el-radio-group v-model="form.userLimitType">
      <el-radio :value="MallUserLimitTypeEnum.UNLIMITED">
        {{ t('svipPointMall.editModal.userLimitRadio.unlimited') }}
      </el-radio>

      <el-radio :value="MallUserLimitTypeEnum.MONTHLY">
        <div class="flex items-center gap-1">
          {{ t('svipPointMall.editModal.userLimitRadio.limited') }}
          <el-input-number
            v-if="form.userLimitType === MallUserLimitTypeEnum.MONTHLY"
            v-model="form.userLimitPerMonth"
            :min="1"
            :precision="0"
            :controls="false"
            class="w-20"
          />
          {{ t('svipPointMall.editModal.userLimitRadio.unit') }}
        </div>
      </el-radio>
    </el-radio-group>
  </el-form-item>

  <el-form-item :label="t('svipPointMall.editModal.labels.minLevel')">
    <el-select
      v-model="form.minLevel"
      class="w-full"
    >
      <el-option
        v-for="opt in getMinLevelOptions()"
        :key="opt.value"
        :label="opt.label"
        :value="opt.value"
      />
    </el-select>
  </el-form-item>

  <el-form-item
    :label="t('svipPointMall.editModal.labels.country')"
    prop="regionCodes"
  >
    <div class="w-full">
      <el-select
        v-model="form.regionCodes"
        class="w-full"
        multiple
        collapse-tags
        collapse-tags-tooltip
        clearable
        :placeholder="t('svipPointMall.regionSorting.regionPlaceholder')"
      >
        <el-option
          v-for="item in regionOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>

      <div class="mt-1 text-xs text-gray-400">
        {{ t('svipPointMall.editModal.help.country') }}
      </div>

      <div class="mt-1 text-xs text-gray-400">
        {{ t('svipPointMall.editModal.help.regionStatusHint') }}
      </div>
    </div>
  </el-form-item>
</template>
