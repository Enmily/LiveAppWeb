<script setup lang="ts">
import type { MallItemForm } from './mallItemForm.types'
import {
  MallProductTypeEnum,
  MallShelfStatusEnum,
  MallStockConfigTypeEnum,
  MallUserLimitTypeEnum,
  MallValidityTypeEnum
} from '../types'
import { computed } from 'vue'
import { getMinLevelOptions } from '../pageConfig'
import CountryCascader from '@/components/common/CountryCascader.vue'
import { t } from '@/plugins/i18n'

/**
 * 商品业务规则表单：有效期 / 库存 / 单人限购 / 等级 / 上架 / 国家。
 */

const form = defineModel<MallItemForm>({ required: true })

/**
 * 国家级联组件需要 string[][] 形态的展示值；外层 modal 在 open(record) 时通过
 * v-model 注入，子组件内的 @change 同步把展开值更新到 form.countryList。
 */
const countries = defineModel<string[][]>('countries', { required: true })

const isDressUp = computed(
  () => form.value.type === MallProductTypeEnum.DRESS_UP
)

const validityHint = computed(() =>
  isDressUp.value
    ? t('svipPointMall.editModal.validityRadio.hintDressUp')
    : t('svipPointMall.editModal.validityRadio.hintOther')
)
</script>

<template>
  <!-- 6. 有效期 -->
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
            {{ t('svipPointMall.editModal.validityRadio.limited') }}：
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

  <!-- 7. 每月上架限额 -->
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
          {{ t('svipPointMall.editModal.stockRadio.limited') }}：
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

  <!-- 8. 每月单人限额 -->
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
          {{ t('svipPointMall.editModal.userLimitRadio.limited') }}：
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

  <!-- 9. 限定等级 -->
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

  <!-- 10. 是否上架 -->
  <el-form-item :label="t('svipPointMall.editModal.labels.status')">
    <el-switch
      v-model="form.status"
      :active-value="MallShelfStatusEnum.ON"
      :inactive-value="MallShelfStatusEnum.OFF"
      :active-text="t('common.yes')"
      :inactive-text="t('common.no')"
      inline-prompt
    />
  </el-form-item>

  <!-- 11. 国家 -->
  <el-form-item
    :label="t('svipPointMall.editModal.labels.country')"
    prop="countryList"
  >
    <CountryCascader
      v-model="countries"
      :label="''"
      item-style="width: 100%"
      @change="(val: string[]) => (form.countryList = val)"
    />
  </el-form-item>
</template>
