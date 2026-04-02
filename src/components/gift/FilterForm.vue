<script setup lang="ts">
import {
  FILTER_LANG_OPTIONS,
  GIFT_BUS_TYPE_OPTIONS,
  ROOM_TYPE_OPTIONS
} from '@/constants/gift'
import CountryCascader from '@/components/common/CountryCascader.vue'
import type { FilterParams } from '@/types/gift'
import { ref } from 'vue'

defineOptions({
  name: 'FilterForm'
})

const filter = defineModel<FilterParams>()
const emit = defineEmits<{
  search: []
  reset: []
}>()

const countries = ref<string[][]>([])

const handleRoomTypeChange = (newValues: number[]) => {
  // 如果选择了"all"，清空其他选项
  if (newValues.includes(0) && newValues.length > 1) {
    filter.value.openLiveRoomType = [0]
  }
  // 其他情况保持原值
  else {
    filter.value.openLiveRoomType = newValues
  }
}
</script>

<template>
  <el-form
    :inline="true"
    class="form-table-filters"
  >
    <el-form-item label="礼物 ID">
      <el-input
        v-model="filter.id"
        class="filter-input-gift-id"
        style="width: 160px"
        placeholder="请输入礼物 ID"
        clearable
      />
    </el-form-item>

    <el-form-item label="礼物名称">
      <el-input
        v-model="filter.translation"
        class="filter-input-name-translation"
        style="width: 270px"
        placeholder="请输入礼物名称"
        clearable
      >
        <!-- select 选择 lang，然后再输入 input -->
        <template #prepend>
          <el-select
            v-model="filter.language"
            class="filter-select-name-lang"
            style="width: 120px"
          >
            <el-option
              v-for="item in FILTER_LANG_OPTIONS"
              :key="item.value"
              class="filter-select-name-lang-option"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </template>
      </el-input>
    </el-form-item>

    <CountryCascader
      v-model="countries"
      label="上线国家"
      item-class="filter-select-country"
      item-style="width: 180px"
      :maxTags="1"
      @change="(val: string[]) => (filter.country = val)"
    />

    <el-form-item label="是否上架">
      <el-select
        v-model="filter.useFlag"
        class="filter-select-use-flag"
        style="width: 150px"
        placeholder="请选择是否上架"
      >
        <el-option
          :value="1"
          label="上架"
        />

        <el-option
          :value="0"
          label="下架"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="是否连击">
      <el-select
        v-model="filter.comboGift"
        class="filter-select-combo"
        style="width: 150px"
        placeholder="请选择是否连击"
      >
        <el-option
          :value="true"
          label="连击"
        />

        <el-option
          :value="false"
          label="不连击"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="业务礼物类型">
      <el-select
        v-model="filter.giftBusType"
        class="filter-select-gift-type"
        style="width: 200px"
        placeholder="请选择业务礼物类型"
      >
        <el-option
          v-for="item in GIFT_BUS_TYPE_OPTIONS"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item>

    <!-- <el-form-item label="上线房间类型">
      <el-select
        v-model="filter.openLiveRoomType"
        class="filter-select-room-type"
        style="width: 200px"
        placeholder="请选择房间类型"
        multiple
        clearable
        @change="handleRoomTypeChange"
      >
        <el-option
          v-for="item in ROOM_TYPE_OPTIONS"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item> -->

    <el-form-item>
      <el-button-group>
        <CustomButton
          scene="search"
          type="primary"
          class="filter-button-search"
          @click="emit('search')"
        >
          查询
        </CustomButton>

        <CustomButton
          scene="search"
          type="info"
          class="filter-button-reset"
          @click="emit('reset')"
        >
          重置
        </CustomButton>
      </el-button-group>
    </el-form-item>
  </el-form>
</template>
