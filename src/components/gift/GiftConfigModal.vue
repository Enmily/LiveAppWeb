<script setup lang="ts">
import {
  COUNTRY_VALUE_LIST,
  GIFT_EXCLUSIVE_TYPE_OPTIONS,
  GIFT_TYPE_OPTIONS
} from '@/constants/gift'
import { add, edit } from '@/api/gift'
import { computed, nextTick, ref } from 'vue'
import CountryCascader from '@/components/common/CountryCascader.vue'
import EffectsUpload from '@/components/gift/EffectsUpload.vue'
import type { GiftConfigData } from '@/types/gift'
import ImageUpload from '@/components/common/ImageUpload.vue'
import LanguageModal from './LanguageModal.vue'
import { message } from '@/utils/message'

defineOptions({
  name: 'GiftConfigModal'
})

const emit = defineEmits(['submit'])
const defaultForm = (): GiftConfigData => ({
  giftName: '',
  giftPrice: 1,
  giftScore: 1,
  giftType: 0,
  giftExclusiveType: 1,
  exclusiveLevel: undefined,
  sort: 3,
  comboGift: false,
  countries: [],
  giftImg: '',
  useFlag: 0,
  effectsLow: '',
  effectsMiddle: '',
  effectsHigh: ''
  // 属性必须以 effectsHigh 为末位
})

const formRef = ref<ElFormInstance>()
const languageModalRef = ref<typeof LanguageModal>()
const countryCascaderRef = ref<typeof CountryCascader>()

let origin: any = null
const form = ref(defaultForm())
const isShow = ref(false)
const isEdit = ref(false)

const rules: ElFormRules = {
  giftName: [
    {
      required: true,
      message: '请输入礼物名称',
      trigger: 'blur'
    }
  ],
  giftPrice: [
    // 价格 整数
    {
      required: true,
      message: '请输入礼物价格',
      trigger: 'change'
    }
  ],
  giftScore: [
    // 积分 <= 价格
    {
      required: true,
      message: '请输入礼物积分',
      trigger: 'change'
    },
    {
      validator: (rule: any, value: number, callback: any) => {
        if (value > form.value.giftPrice) {
          callback(new Error('积分不能大于价格'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ],
  giftType: [
    // 类型必选
    {
      required: true,
      message: '请选择礼物类型',
      trigger: 'change'
    }
  ],
  giftExclusiveType: [
    // 专属类型，选择专属礼物后必选
    {
      required: true,
      message: '请选择专属类型',
      trigger: 'change'
    }
  ],
  exclusiveLevel: [
    // 专属等级，选择专属礼物后必选
    // 用户等级 0~120，SVIP 等级 0~5
    {
      required: true,
      message: '请输入专属等级',
      trigger: 'blur'
    }
  ],
  sort: [
    // 礼物排序，正整数
    {
      required: true,
      message: '请输入排序',
      trigger: 'change'
    }
  ],
  countries: [
    // 上线国家，多选
    // 中东 ME, 土耳其 TR, 其他 OTHER, 全球 ALL
    {
      required: true,
      message: '请选择上线国家',
      trigger: 'change'
    }
  ],
  giftImg: [
    // 必须是图片
    {
      required: true,
      message: '请上传礼物图标',
      trigger: 'change'
    }
  ]
}

const title = computed(() => `${isEdit.value ? '编辑' : '添加'}礼物`)
const exclusiveLevelMax = computed(() =>
  form.value.giftExclusiveType === 1 ? 120 : 5
)

let countryResult: string[] = []
const reset = () => {
  form.value = defaultForm()

  origin = null
  countryResult = []
  isEdit.value = false
  isShow.value = true

  nextTick(() => {
    countryCascaderRef.value.handleCountryChange(form.value.countries)
  })
}
const showAdd = () => {
  reset()
}
const showEdit = (row: any) => {
  reset()
  origin = row
  isEdit.value = true

  // 必填且键名一致
  for (const key in form.value) {
    if (
      [
        'giftPrice',
        'giftScore',
        'giftType',
        'sort',
        'comboGift',
        'giftImg',
        'useFlag'
      ].includes(key)
    ) {
      form.value[key] = row[key]
      continue
    }
  }

  if (row.giftType === 4) {
    // 专属礼物选项
    form.value.giftExclusiveType = row.giftExclusiveType
    form.value.exclusiveLevel = row.exclusiveLevel
  }

  for (const { country } of row.availableCountries) {
    if (typeof country !== 'string' || !COUNTRY_VALUE_LIST.includes(country)) {
      // 排除不支持的国家
      continue
    }
    if (['TR', 'OTHER', 'ALL'].includes(country)) {
      form.value.countries.push([country])
      countryResult.push(country)
      continue
    }
    form.value.countries.push(['ME', country])
    countryResult.push(country)
  }

  // 等待组件加载
  nextTick(() => {
    // 触发国家禁用效果
    countryCascaderRef.value.handleCountryChange(form.value.countries)

    // 多语言礼物名
    const giftNameList = row.giftNameList

    if (!giftNameList?.length) {
      form.value.giftName = row.giftName
      return
    }

    form.value.giftName =
      giftNameList.find(x => x.language === 'EN')?.translation || row.giftName
    languageModalRef.value.parse(giftNameList)
  })

  // 动效
  form.value.effectsLow = row.giftEffects || ''
  form.value.effectsMiddle = row.giftEffectsMiddle || ''
  form.value.effectsHigh = row.giftEffectsHigh || ''
}

const showLanguageModal = () => {
  languageModalRef.value.show()
}
const handleSubmit = (): void => {
  formRef.value
    .validate()
    .then(() => {
      // 提交逻辑
      const data = {
        ...(isEdit.value ? origin : {}),
        giftNameList: [
          ...languageModalRef.value.getValue(),
          {
            language: 'EN',
            translation: form.value.giftName
          }
        ], // 配置多语言
        giftPrice: form.value.giftPrice, // 价格
        giftScore: form.value.giftScore, // 收入积分
        giftType: form.value.giftType, // 礼物类型
        giftExclusiveType: form.value.giftExclusiveType, // 专属类型
        exclusiveLevel: form.value.exclusiveLevel, // 专属等级
        sort: form.value.sort, // 礼物排序
        comboGift: form.value.comboGift, // 是否连击
        // 上线国家
        availableCountries: countryResult.map(item => ({
          country: item
        })),
        giftImg: form.value.giftImg, // 礼物ICON
        giftEffects: form.value.effectsLow, // 低配动效
        giftEffectsMiddle: form.value.effectsMiddle, // 中配动效
        giftEffectsHigh: form.value.effectsHigh, // 高配动效
        useFlag: form.value.useFlag // 是否上架
      }

      // 删除无需的数据
      if (data.giftType !== 4) {
        delete data.giftExclusiveType
        delete data.exclusiveLevel
      }

      // 发送请求
      postSubmit(data)
    })
    .catch(() => {
      // ignore
    })
}
const postSubmit = (data: any) => {
  const method = isEdit.value ? edit : add

  method(data).then(result => {
    if (result.code === 0) {
      message('提交失败', { type: 'error' })
      return
    }
    message('提交成功', { type: 'success' })
    emit('submit')
    isShow.value = false
  })
}

defineExpose({
  showAdd,
  showEdit
})
</script>

<template>
  <el-dialog
    v-model="isShow"
    class="gift-config-modal"
    width="45%"
    draggable
    destroy-on-close
    :title="title"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      class="gift-config-modal-form"
      style="max-width: 500px; margin: 0 auto"
      label-width="auto"
    >
      <el-form-item
        label="礼物名称 EN"
        prop="giftName"
        required
      >
        <el-input
          v-model="form.giftName"
          class="gift-config-modal-form-gift-name"
          style="width: 70%"
          maxlength="20"
          placeholder="请输入礼物名称"
          show-word-limit
        />
        <el-button
          style="width: 25%; margin-left: 5%"
          type="primary"
          @click="showLanguageModal"
        >
          多语言配置
        </el-button>
      </el-form-item>

      <el-form-item
        label="礼物价格"
        prop="giftPrice"
        required
      >
        <el-input-number
          v-model="form.giftPrice"
          class="gift-config-modal-form-gift-price"
          style="width: 100%"
          placeholder="请输入礼物价格"
          :min="1"
          :max="999999999999"
          :step="1"
          :step-strictly="true"
        />
      </el-form-item>

      <el-form-item
        label="主播收入积分"
        prop="giftScore"
        required
      >
        <el-input-number
          v-model="form.giftScore"
          class="gift-config-modal-form-gift-score"
          style="width: 100%"
          placeholder="请输入主播收入积分"
          :min="1"
          :max="999999999999"
          :step="1"
          :step-strictly="true"
        />
      </el-form-item>

      <el-form-item
        label="礼物类型"
        prop="giftType"
        required
      >
        <el-select
          v-model="form.giftType"
          class="gift-config-modal-form-gift-type"
          placeholder="请选择礼物类型"
        >
          <el-option
            v-for="item in GIFT_TYPE_OPTIONS"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="form.giftType === 4"
        label="专属类型"
        prop="exclusiveLevel"
        required
      >
        <el-select
          v-model="form.giftExclusiveType"
          class="gift-config-modal-form-exclusive-gift-type"
          placeholder="请选择专属类型"
          style="width: 45%"
        >
          <el-option
            v-for="item in GIFT_EXCLUSIVE_TYPE_OPTIONS"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>

        <span style="display: inline-block; width: 10%; text-align: center">
          >=
        </span>

        <el-input-number
          v-model="form.exclusiveLevel"
          class="gift-config-modal-form-exclusive-level"
          style="width: 45%"
          :min="0"
          :max="exclusiveLevelMax"
          :step="1"
          :step-strictly="true"
          :placeholder="`0~${exclusiveLevelMax}`"
        />
      </el-form-item>

      <el-form-item
        label="礼物排序"
        prop="sort"
        required
      >
        <el-input-number
          v-model="form.sort"
          class="gift-config-modal-form-sort"
          placeholder="请输入礼物排序"
          style="width: 100%"
          :min="0"
          :max="9999"
        />
      </el-form-item>

      <el-form-item
        label="是否连击"
        prop="comboGift"
      >
        <el-checkbox
          v-model="form.comboGift"
          class="gift-config-modal-form-combo"
        >
          连击
        </el-checkbox>
      </el-form-item>

      <CountryCascader
        ref="countryCascaderRef"
        v-model="form.countries"
        item-class="gift-config-modal-form-countries"
        item-style="width: 100%"
        label="上线国家"
        prop="countries"
        required
        @change="(val: string[]) => (countryResult = val)"
      />

      <ImageUpload
        v-model="form.giftImg"
        label="礼物 ICON"
        action="/zhongben-admin/sys/common/uploadAli"
        item-class="gift-config-modal-form-gift-img"
        prop="giftImg"
        required
        :data="{ biz: 'temp' }"
      />

      <EffectsUpload
        v-model="form.effectsLow"
        label="低配动效"
        canvas-id="svga-canvas-low"
        item-class="gift-config-modal-form-effects-low"
      />

      <EffectsUpload
        v-model="form.effectsMiddle"
        label="中配动效"
        canvas-id="svga-canvas-middle"
        item-class="gift-config-modal-form-effects-middle"
      />

      <EffectsUpload
        v-model="form.effectsHigh"
        label="高配动效"
        canvas-id="svga-canvas-high"
        item-class="gift-config-modal-form-effects-high"
      />

      <el-form-item
        label="是否上架"
        prop="useFlag"
      >
        <el-checkbox
          v-model="form.useFlag"
          class="gift-config-modal-form-use-flag"
          :true-value="1"
          :false-value="0"
        >
          上架
        </el-checkbox>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="isShow = false"
      >
        关闭
      </el-button>
      <el-button
        type="primary"
        @click="handleSubmit"
      >
        提交
      </el-button>
    </template>

    <LanguageModal ref="languageModalRef" />
  </el-dialog>
</template>
