<script setup lang="ts">
import { DistributionAddItem, EffectiveTypeEnum, TypeEnum } from '../types'
import { computed, inject, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  getDressTypeOptions,
  getEffectiveTypeOptions,
  getGiftTypeOptions,
  getTypeOptions
} from '../columnsConfig'
import { getDressUpList } from '@/api/dressUp/list'
import { getList as getGiftPackageList } from '@/api/gift/packageConfig'
import { store } from '../store'

defineOptions({
  name: 'DistributionItem'
})

const props = defineProps<{
  index: number
}>()

const emits = defineEmits(['openGiftModal'])

const modelValue = defineModel<DistributionAddItem>()

const dressUpListModalRef = inject<any>('dressUpListModalRef')

const { locale } = useI18n()
const itemTypeOptions = computed(() => {
  // 依赖当前语言，使选项在切换语言时重建
  void locale.value
  return modelValue.value.type === TypeEnum.GIFT
    ? getGiftTypeOptions()
    : getDressTypeOptions()
})

// 只有选择了物品时，才可以填写物品ID
const isItemIdDisabled = computed(() => !modelValue.value.type)

// 装扮最大数量只能为1，礼物最大数量为999
const maxItemNum = computed(() =>
  modelValue.value.type === TypeEnum.GIFT ? 999 : 1
)

const handleViewItemId = () => {
  store.value.index = props.index
  if (modelValue.value.type === TypeEnum.DRESSUP) {
    dressUpListModalRef.value.open()
  }
  if (modelValue.value.type === TypeEnum.GIFT) {
    emits('openGiftModal')
  }
}

// 物品ID变更时，根据物品ID查询物品信息
const onItemIdChange = async () => {
  try {
    // 装扮类型
    if (modelValue.value.type === TypeEnum.DRESSUP) {
      const res = await getDressUpList({
        dressId: modelValue.value.itemId,
        pageNo: 1,
        pageSize: 10
      })

      if (res.result.records.length === 1) {
        const item = res.result.records[0]

        modelValue.value.itemName = item.dressName
        modelValue.value.itemType = item.dressType
        modelValue.value.itemContent = item.dressImg
      }
    }
    // 礼物类型
    else if (modelValue.value.type === TypeEnum.GIFT) {
      const res = await getGiftPackageList({
        id: modelValue.value.itemId,
        pageNo: 1,
        pageSize: 10
      })

      if (res.result.records.length === 1) {
        const item = res.result.records[0]

        modelValue.value.itemName = item.name?.en || ''
        modelValue.value.itemType = item.type
        modelValue.value.itemContent = item?.icon || ''
      }
    }
  } catch (error) {
    console.error('查询装扮信息失败', error)
  }
}

// 大类变更时重制物品类型
watch(
  () => modelValue.value.type,
  (newType, oldType) => {
    if (newType !== oldType) {
      modelValue.value.itemType = undefined
    }
  }
)
</script>

<template>
  <div class="border border-black/20 shadow p-2 rounded">
    <el-row :gutter="20">
      <el-col :span="4">
        <el-form-item :label="$t('dressUp.distribution.type')">
          <el-select v-model="modelValue.type">
            <el-option
              v-for="option in getTypeOptions()"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col :span="6">
        <el-form-item :label="$t('dressUp.distribution.itemType')">
          <el-select v-model="modelValue.itemType">
            <el-option
              v-for="option in itemTypeOptions"
              :key="option.label"
              :disabled="!modelValue.type"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col :span="8">
        <el-form-item :label="$t('dressUp.distribution.itemId')">
          <el-input
            v-model="modelValue.itemId"
            :disabled="isItemIdDisabled"
            style="width: 50%"
            @change="onItemIdChange"
          />

          <CustomButton
            scene="suffix"
            :disabled="isItemIdDisabled"
            type="primary"
            @click="handleViewItemId"
          >
            {{ $t('dressUp.distribution.buttons.viewId') }}
          </CustomButton>
        </el-form-item>
      </el-col>

      <el-col :span="6">
        <el-form-item :label="$t('dressUp.distribution.itemName')">
          {{ modelValue.itemName }}
        </el-form-item>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="4">
        <el-form-item :label="$t('dressUp.distribution.itemContent')">
          <el-image
            v-if="modelValue.itemContent"
            class="w-14 h-14"
            :src="modelValue.itemContent"
            fit="contain"
            :preview-src-list="[modelValue.itemContent]"
          />
        </el-form-item>
      </el-col>

      <el-col :span="6">
        <el-form-item :label="$t('dressUp.distribution.effectiveType.label')">
          <el-select v-model="modelValue.effectiveType">
            <el-option
              v-for="option in getEffectiveTypeOptions()"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col
        v-if="modelValue.effectiveType === EffectiveTypeEnum.DURATION"
        :span="6"
      >
        <el-form-item :label="$t('dressUp.distribution.effectiveDays')">
          <el-input-number
            v-model="modelValue.effectiveDays"
            :min="1"
            :max="365"
          />
        </el-form-item>
      </el-col>

      <el-col :span="6">
        <el-form-item :label="$t('dressUp.distribution.itemNum')">
          <el-input-number
            v-model="modelValue.itemNum"
            :min="1"
            :max="maxItemNum"
          />
        </el-form-item>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
:deep(.el-form-item__content) {
  gap: 8px;
}
</style>
