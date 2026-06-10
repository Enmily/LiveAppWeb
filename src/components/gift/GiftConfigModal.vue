<script setup lang="ts">
import {
  COUNTRY_VALUE_LIST,
  GIFT_BUS_TYPE_OPTIONS,
  GIFT_EXCLUSIVE_TYPE_OPTIONS,
  ROOM_TYPE_OPTIONS
} from '@/constants/gift'
import { COUNTRY_OPTIONS } from '@/constants/common'

import { add, edit } from '@/api/gift'
import { computed, nextTick, ref } from 'vue'
import { formatToken, getToken } from '@/utils/auth.js'
import CountryCascader from '@/components/common/CountryCascader.vue'
import EffectsUpload from '@/components/gift/EffectsUpload.vue'
import type { GiftConfigData } from '@/types/gift'
import ImageUpload from '@/components/common/ImageUpload.vue'
import LanguageModal from './LanguageModal.vue'
import type { LuckGiftConfigVo } from '@/types/luckyGiftConfigModal'
import LuckyGiftConfigModal from './LuckyGiftConfigModal.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GiftConfigModal'
})

const emit = defineEmits(['submit'])
const FULL_SITE_GIFT_BUS_TYPE = 6
const FACE_TOUCHING_GIFT_BUS_TYPE = 8
const FULL_SITE_GIFT_MIN_PRICE = 675000
const FULL_SITE_GIFT_RED_PACKET_MIN_GOLD = 1000
const MILLISECONDS_PER_SECOND = 1000
let isFirstOpenLuckyGiftConfigModal = true
let isSaveLuckyGiftConfig = false
const defaultForm = (): GiftConfigData => ({
  giftName: '',
  giftPrice: 1,
  giftScore: 1,
  giftBusType: 0,
  redPacketNum: 1,
  giftExclusiveType: 1,
  exclusiveLevel: undefined,
  sort: 3,
  comboGift: false,
  faceTouchingGift: '',
  faceTouchingGiftTime: undefined,
  countries: [],
  giftImg: '',
  useFlag: 0,
  effectsLow: '',
  effectsMiddle: '',
  effectsHigh: '',
  openLiveRoomType: [0]
  // 属性必须以 effectsHigh 为末位
})

const formRef = ref<ElFormInstance>()
const languageModalRef = ref<typeof LanguageModal>()
const countryCascaderRef = ref<typeof CountryCascader>()
const luckyGiftConfigModalRef = ref<typeof LuckyGiftConfigModal>()

let origin: any = null
const form = ref(defaultForm())
const isShow = ref(false)
const isEdit = ref(false)
const isLocked = ref(false)
const confirmLoading = ref(false)
const luckGiftConfigVo = ref<LuckGiftConfigVo>({
  luckConfigList: []
})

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
  giftBusType: [
    // 类型必选
    {
      required: true,
      message: '请选择业务礼物类型',
      trigger: 'change'
    }
  ],
  redPacketNum: [
    {
      validator: (rule: any, value: number, callback: any) => {
        if (form.value.giftBusType !== FULL_SITE_GIFT_BUS_TYPE) {
          callback()
          return
        }

        if (!value || value < 1) {
          callback(new Error('请输入红包个数'))
          return
        }

        callback()
      },
      trigger: 'change'
    }
  ],
  faceTouchingGift: [
    {
      validator: (rule: any, value: string, callback: any) => {
        if (form.value.giftBusType !== FACE_TOUCHING_GIFT_BUS_TYPE) {
          callback()
          return
        }

        if (!value) {
          callback(new Error('请上传贴脸礼物 ZIP'))
          return
        }

        callback()
      },
      trigger: 'change'
    }
  ],
  faceTouchingGiftTime: [
    {
      validator: (rule: any, value: number, callback: any) => {
        if (form.value.giftBusType !== FACE_TOUCHING_GIFT_BUS_TYPE) {
          callback()
          return
        }

        if (!value || value < 1) {
          callback(new Error('请输入贴脸礼物播放时长(s)'))
          return
        }

        callback()
      },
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
const isFullSiteGift = computed(
  () => Number(form.value.giftBusType) === FULL_SITE_GIFT_BUS_TYPE
)
const isFaceTouchingGift = computed(
  () => Number(form.value.giftBusType) === FACE_TOUCHING_GIFT_BUS_TYPE
)
const redPacketTotalGold = computed(
  () => Number(form.value.giftPrice) - Number(form.value.giftScore)
)

const COUNTRY_TO_GROUP_MAP = new Map<string, string>(
  COUNTRY_OPTIONS.flatMap(group =>
    (group.children || []).map(child => [child.value, group.value] as const)
  )
)

const getCountryCascaderPath = (country: string): string[] => {
  const group = COUNTRY_TO_GROUP_MAP.get(country)

  if (group) {
    return [group, country]
  }

  return ['ME', country]
}

const millisecondsToSeconds = (value?: number): number | undefined =>
  typeof value === 'number' ? value / MILLISECONDS_PER_SECOND : undefined

const secondsToMilliseconds = (value?: number): number | undefined =>
  typeof value === 'number' ? value * MILLISECONDS_PER_SECOND : undefined

let countryResult: string[] = []
const reset = () => {
  form.value = defaultForm()

  origin = null
  countryResult = []
  isEdit.value = false
  isShow.value = true
  isFirstOpenLuckyGiftConfigModal = true
  isSaveLuckyGiftConfig = false
  luckGiftConfigVo.value = {
    luckConfigList: []
  }
  isLocked.value = false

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
  luckGiftConfigVo.value = row.luckGiftConfigVo ?? {
    luckConfigList: []
  }
  if (Number(row.giftBusType) === 1) {
    isLocked.value = true
  }

  // 必填且键名一致
  for (const key in form.value) {
    if (
      [
        'giftPrice',
        'giftScore',
        'giftBusType',
        'redPacketNum',
        'faceTouchingGift',
        'faceTouchingGiftTime',
        'sort',
        'comboGift',
        'giftImg',
        'useFlag',
        'openLiveRoomType'
      ].includes(key)
    ) {
      form.value[key] = row[key]
      continue
    }
  }
  form.value.faceTouchingGiftTime = millisecondsToSeconds(
    row.faceTouchingGiftTime
  )

  if (row.giftBusType === 4) {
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
    form.value.countries.push(getCountryCascaderPath(country))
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
        giftType: 0, // 礼物类型
        giftBusType: form.value.giftBusType, // 业务礼物类型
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
        useFlag: form.value.useFlag, // 是否上架
        luckGiftConfigVo: luckGiftConfigVo.value, // 幸运礼物配置信息
        openLiveRoomType: form.value.openLiveRoomType, // 上线房间类型
        redPacketTotalGold: redPacketTotalGold.value, // 红包金额
        redPacketNum: form.value.redPacketNum, // 红包个数
        faceTouchingGift: form.value.faceTouchingGift, // 贴脸礼物 ZIP 资源 URL
        faceTouchingGiftTime: secondsToMilliseconds(
          form.value.faceTouchingGiftTime
        ) // 贴脸礼物播放时长，后端单位 ms
      }

      if (Number(data.giftBusType) === FULL_SITE_GIFT_BUS_TYPE) {
        if (Number(data.giftPrice) < FULL_SITE_GIFT_MIN_PRICE) {
          message('全站礼物金币价格需大于等于675,000金币，不能保存', {
            type: 'error'
          })
          return
        }

        if (
          Number(data.redPacketTotalGold) < FULL_SITE_GIFT_RED_PACKET_MIN_GOLD
        ) {
          message('需满足礼物价格减主播收入积分≥1000', { type: 'error' })
          return
        }
      }

      // 校验：giftBusType为1时，luckGiftConfigVo必须填写
      if (
        Number(data.giftBusType) === 1 &&
        data?.luckGiftConfigVo?.luckConfigList?.length <= 0
      ) {
        message('请先配置出奖，再提交礼物', { type: 'error' })
        return
      }

      // 删除无需的数据
      if (data.giftBusType !== 4) {
        delete data.giftExclusiveType
        delete data.exclusiveLevel
      }
      if (data.giftBusType !== FULL_SITE_GIFT_BUS_TYPE) {
        delete data.redPacketTotalGold
        delete data.redPacketNum
      }
      if (data.giftBusType !== FACE_TOUCHING_GIFT_BUS_TYPE) {
        delete data.faceTouchingGift
        delete data.faceTouchingGiftTime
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

  confirmLoading.value = true
  method(data)
    .then(result => {
      if (result.code === 0) {
        message(t('tips.operateFailed'), { type: 'error' })
        return
      }
      message(t('tips.operateSuccess'), { type: 'success' })
      emit('submit')
      isShow.value = false
    })
    .finally(() => {
      confirmLoading.value = false
    })
}
const showLuckyGiftConfigModal = () => {
  if (isEdit.value) {
    if (origin.giftBusType !== 1 && form.value.giftBusType === 1) {
      luckyGiftConfigModalRef.value.showAdd()
    } else {
      luckyGiftConfigModalRef.value.showEdit()
    }
    return
  }
  if (isFirstOpenLuckyGiftConfigModal) {
    luckyGiftConfigModalRef.value.showAdd()
    isFirstOpenLuckyGiftConfigModal = false
  } else {
    luckyGiftConfigModalRef.value.show()
  }
}
const handleLuckyGiftConfigModalSave = (data: LuckGiftConfigVo) => {
  luckGiftConfigVo.value = data
  isLocked.value = true
  isSaveLuckyGiftConfig = true
}
const handleClose = () => {
  isShow.value = false
  if (isLocked.value && isSaveLuckyGiftConfig) {
    emit('submit')
  }
  isLocked.value = false
}
const handleGiftBusTypeChange = (value: number) => {
  if (value !== 1) {
    isLocked.value = false
    luckGiftConfigVo.value = {
      luckConfigList: []
    }
  }
  if (value !== FULL_SITE_GIFT_BUS_TYPE) {
    form.value.redPacketNum = 1
  }
  if (value !== FACE_TOUCHING_GIFT_BUS_TYPE) {
    form.value.faceTouchingGift = ''
    form.value.faceTouchingGiftTime = undefined
  }
}

const handleFaceTouchingGiftUploadSuccess = (res: {
  result?: { url?: string }
}) => {
  form.value.faceTouchingGift = res.result?.url || ''
}

const handleRoomTypeChange = (newValues: number[]) => {
  const currentValues = form.value.openLiveRoomType

  // 如果选择了"all"，清空其他选项
  if (newValues.includes(0) && newValues.length > 1) {
    form.value.openLiveRoomType = [0]
  }
  // 如果选择了其他选项，移除"all"选项
  else if (!newValues.includes(0) && currentValues.includes(0)) {
    // 从all切换到其他选项，保持其他选项
    form.value.openLiveRoomType = newValues.filter(v => v !== 0)
  }
  // 其他情况保持原值
  else {
    form.value.openLiveRoomType = newValues
  }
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
    @close="handleClose"
    @click.stop
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      class="gift-config-modal-form"
      style="max-width: 500px; margin: 0 auto"
      label-width="auto"
      @click.stop
    >
      <el-form-item
        label="礼物名称 EN"
        prop="giftName"
      >
        <el-input
          v-model="form.giftName"
          class="gift-config-modal-form-gift-name"
          style="width: 70%"
          maxlength="20"
          placeholder="请输入礼物名称"
          show-word-limit
        />

        <CustomButton
          style="width: 25%; margin-left: 5%"
          scene="suffix"
          type="primary"
          @click="showLanguageModal"
        >
          多语言配置
        </CustomButton>
      </el-form-item>

      <el-form-item
        label="礼物价格"
        prop="giftPrice"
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
          :disabled="isLocked"
        />
      </el-form-item>

      <el-form-item
        label="主播收入积分"
        prop="giftScore"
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
          :disabled="isLocked"
        />

        <div
          v-if="isFullSiteGift"
          style="width: 100%; margin-top: 8px; color: #f56c6c"
        >
          全站礼物红包金额：{{ redPacketTotalGold }}
        </div>
      </el-form-item>

      <el-form-item
        label="业务礼物类型"
        prop="giftBusType"
      >
        <el-select
          v-model="form.giftBusType"
          class="gift-config-modal-form-gift-bus-type"
          placeholder="请选择业务礼物类型"
          @change="handleGiftBusTypeChange"
        >
          <el-option
            v-for="item in GIFT_BUS_TYPE_OPTIONS"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="isFullSiteGift"
        label="红包个数"
        prop="redPacketNum"
      >
        <el-input-number
          v-model="form.redPacketNum"
          class="gift-config-modal-form-red-packet-num"
          style="width: 100%"
          placeholder="请输入红包个数"
          :min="1"
          :max="999999999999"
          :step="1"
          :step-strictly="true"
        />
      </el-form-item>

      <el-form-item
        v-if="isFaceTouchingGift"
        label="贴脸礼物"
        prop="faceTouchingGift"
        class="gift-config-modal-form-face-touching-gift"
      >
        <div class="face-touching-gift-wrap">
          <el-upload
            action="/kiti-newadmin/api/admin/file/upload/v2"
            :data="{ type: 'common' }"
            :headers="{
              Authorization: formatToken(getToken().token || '')
            }"
            :show-file-list="false"
            accept=".zip"
            :on-success="handleFaceTouchingGiftUploadSuccess"
          >
            <CustomButton
              type="primary"
              plain
            >
              上传 ZIP
            </CustomButton>
          </el-upload>

          <div
            v-if="form.faceTouchingGift"
            class="face-touching-gift-link"
          >
            <el-link
              :href="form.faceTouchingGift"
              target="_blank"
              type="primary"
            >
              {{ form.faceTouchingGift }}
            </el-link>
          </div>
        </div>
      </el-form-item>

      <el-form-item
        v-if="isFaceTouchingGift"
        label="贴脸礼物播放时长"
        prop="faceTouchingGiftTime"
        class="gift-config-modal-form-face-touching-gift-time"
      >
        <el-input-number
          v-model="form.faceTouchingGiftTime"
          style="width: 100%"
          placeholder="请输入贴脸礼物播放时长(s)"
          :min="1"
          :max="999999999999"
          :step="1"
          :step-strictly="true"
        />
      </el-form-item>

      <el-form-item
        v-if="form.giftBusType === 1"
        label="出奖配置"
      >
        <CustomButton
          style="width: 25%"
          scene="suffix"
          type="primary"
          @click="showLuckyGiftConfigModal"
        >
          查看
        </CustomButton>
      </el-form-item>

      <el-form-item
        v-if="form.giftBusType === 4"
        label="专属类型"
        prop="exclusiveLevel"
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

      <el-form-item
        label="上线房间类型"
        prop="openLiveRoomType"
        required
      >
        <el-checkbox-group
          v-model="form.openLiveRoomType"
          @change="handleRoomTypeChange"
        >
          <el-checkbox
            v-for="option in ROOM_TYPE_OPTIONS"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </el-checkbox>
        </el-checkbox-group>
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
        item-class="gift-config-modal-form-gift-img"
        prop="giftImg"
        required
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
      <CustomButton
        preset="close"
        @click.stop="handleClose"
      />

      <CustomButton
        preset="confirm"
        :loading="confirmLoading"
        @click.stop="handleSubmit"
      />
    </template>

    <LanguageModal ref="languageModalRef" />

    <LuckyGiftConfigModal
      ref="luckyGiftConfigModalRef"
      :giftPrice="form.giftPrice"
      :luckGiftConfigVo="luckGiftConfigVo"
      :giftScore="form.giftScore"
      @save="handleLuckyGiftConfigModalSave"
    />
  </el-dialog>
</template>

<style scoped>
.face-touching-gift-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-start;
  width: 100%;
}

.face-touching-gift-link {
  width: 100%;
  padding: 10px 12px;
  line-height: 1.6;
  background-color: var(--el-fill-color-light);
  border-radius: 8px;
}

.face-touching-gift-link :deep(.el-link) {
  max-width: 100%;
  text-align: left;
  word-break: break-all;
  white-space: normal;
}
</style>
