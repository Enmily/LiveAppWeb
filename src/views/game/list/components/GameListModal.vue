<script setup lang="ts">
import {
  COUNTRY_FULLY_PATH_MAP,
  COUNTRY_OPTIONS_WITHOUT_ALL
} from '@/constants/common'
import { ElMessageBox, type FormRules } from 'element-plus'
import { GameAddFormData, GameEditFormData, GameListItem } from '../types'
import { addGame, updateGame } from '@/api/game/list'
import { computed, nextTick, ref } from 'vue'
import {
  getGameTypeListOptions,
  getServiceProviderOptions,
  getStatusOptions
} from '../columnsConfig'
import CountryCascader from '@/components/common/CountryCascader.vue'
import ImageUpload from '@/components/common/ImageUpload.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameListModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const countries = ref<string[][]>([])
const visible = ref(false)
const loading = ref(false)
const type = ref<'add' | 'edit'>('add')
const formRef = ref<ElFormInstance>()
const formData = ref<GameAddFormData | GameEditFormData>({
  type: '',
  name: '',
  previewUrl: '',
  bgUrl: '',
  canImmersive: false,
  gameId: '',
  gameType: undefined,
  supportSeven: 0,
  supportFull: 0,
  isZip: 0,
  zipActive: 0,
  status: undefined,
  sort: undefined,
  countryList: null
})

// 是否折叠国家列表
const isCollapseCountryList = ref(true)

// 是否选择了ALL
const isSelectAllCountry = computed(
  () =>
    !!countryGroupList.value.find(c =>
      c?.country?.find(cc => cc && cc[cc.length - 1] === 'ALL')
    )
)

const rules: FormRules = {
  name: [{ required: true, message: t('validator.required'), trigger: 'blur' }],
  gameId: [
    {
      pattern: /^\d+$/,
      message: t('game.list.validate.gameId'),
      trigger: 'blur'
    }
  ],
  gameType: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  status: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  type: [{ required: true, message: t('validator.required'), trigger: 'blur' }],
  countryList: [
    {
      required: true,
      validator: (rule, value, callback) => {
        if (!countryGroupList?.value || countryGroupList.value?.length === 0) {
          callback(t('validator.atLeastOneCountry'))
          return
        }
        if (
          countryGroupList.value.some(
            c => !c || !c?.country || c.country?.length === 0
          )
        ) {
          callback(t('validator.country'))
          return
        }
        if (countryGroupList.value.some(c => c?.sort === undefined)) {
          callback(t('validator.sort'))
          return
        }
        callback()
      },
      trigger: 'change'
    }
  ]
}

const countryGroupList = ref<
  { country: string[][]; sort: number; key: number }[]
>([])

const resetForm = () => {
  formRef.value?.resetFields()
  countries.value = []
}

// 将后端返回的最后一级值转换为完整的层级路径
const convertCountriesToCascaderFormat = (
  countryValues: { country: string[]; sort: number }[]
): string[][] => {
  if (!countryValues || countryValues.length === 0) {
    return []
  }

  const result: string[][] = []

  countryValues.forEach(value => {
    // 如果是顶级选项（TR、OTHER、ALL），直接返回单级数组
    if (
      value.country[value.country.length - 1] === 'TR' ||
      value.country[value.country.length - 1] === 'OTHER' ||
      value.country[value.country.length - 1] === 'ALL'
    ) {
      result.push(value.country)
      return
    }

    // 查找该值属于哪个父级
    for (const parentOption of [...COUNTRY_OPTIONS_WITHOUT_ALL]) {
      if (parentOption.children) {
        const childOption = parentOption.children.find(
          child => child.value === value.country[value.country.length - 1]
        )

        if (childOption) {
          result.push([parentOption.value, childOption.value])
          break
        }
      }
    }
  })

  return result
}

const open = (modalType: 'add' | 'edit', row?: GameListItem) => {
  visible.value = true
  type.value = modalType
  nextTick(() => {
    if (modalType === 'edit' && row) {
      formData.value = {
        type: row.type,
        id: row.id,
        name: row.name,
        previewUrl: row.previewUrl,
        bgUrl: row.bgUrl || '',
        canImmersive: row.canImmersive || false,
        gameId: row.gameId,
        gameType: row.gameType,
        supportSeven: row.supportSeven,
        supportFull: row.supportFull,
        isZip: row.isZip,
        zipActive: row.zipActive,
        status: row.status,
        sort: row.sort,
        countryList: row.countryList || []
      }
      if (row.countryList && Array.isArray(row.countryList)) {
        countries.value = convertCountriesToCascaderFormat(
          row?.countryList || []
        )
        const list = []

        row.countryList.forEach((c, index) => {
          list.push({
            country: c.country.map(cc => COUNTRY_FULLY_PATH_MAP[cc]),
            sort: c.sort,
            key: index
          })
        })

        countryGroupList.value = list.sort((a, b) => b.sort - a.sort)
      } else {
        countries.value = []
        countryGroupList.value = []
      }
    }
  })
}

/**
 * 已选国家列表
 */
const disabledCountries = computed(() => {
  const set = new Set<string>()

  countryGroupList.value.forEach(country => {
    if (!country.country) {
      return
    }
    country.country.forEach(c => {
      if (c && c.length > 0) {
        set.add(c[c.length - 1])
      }
    })
  })
  return Array.from(set)
})

const close = () => {
  resetForm()
  isCollapseCountryList.value = true
  countryGroupList.value = []
  formData.value = {
    type: '',
    name: '',
    previewUrl: '',
    bgUrl: '',
    canImmersive: false,
    gameId: '',
    gameType: undefined,
    supportSeven: 0,
    supportFull: 0,
    isZip: 0,
    zipActive: 0,
    status: undefined,
    sort: 0,
    countryList: null
  }
  visible.value = false
}

const handleConfirm = async () => {
  try {
    await formRef.value?.validate()
  } catch (e) {
    console.error(e)
    return
  }

  formData.value.countryList = countryGroupList.value.map(c => ({
    country: c.country.map(c => c[c.length - 1]),
    sort: c.sort
  }))

  try {
    loading.value = true
    if (type.value === 'add') {
      await addGame(formData.value)
    } else {
      await updateGame(formData.value as GameEditFormData)
    }
    close()
    emits('confirm')
  } catch (error) {
    message(t('tips.operateFailed'), {
      type: 'error'
    })
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  close()
  emits('cancel')
}

const modalTitle = computed(() =>
  type.value === 'add' ? t('game.list.addGame') : t('game.list.editGame')
)

const handleAddCountry = () => {
  countryGroupList.value.push({
    country: [],
    sort: undefined,
    key: Date.now()
  })
}

const handleRemoveCountry = (key: number) => {
  const handler = () => {
    countryGroupList.value = countryGroupList.value.filter(
      country => country.key !== key
    )
  }

  const countryGroup = countryGroupList.value.find(group => group.key === key)

  if (countryGroup?.country?.length === 0 && countryGroup?.sort === undefined) {
    handler()
  } else {
    ElMessageBox.confirm(
      t('game.list.confirmDeleteCountry'),
      t('common.tips'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )
      .then(handler)
      .catch(() => {})
  }
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="600px"
    :title="modalTitle"
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-position="right"
      label-width="auto"
    >
      <el-form-item
        :label="t('game.list.gameType')"
        prop="type"
      >
        <el-select
          v-model="formData.type"
          style="width: 100%"
        >
          <el-option
            v-for="option in getGameTypeListOptions()"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-row :gutter="24">
        <el-col :span="24">
          <el-form-item
            :label="t('game.list.gameName')"
            prop="name"
          >
            <el-input
              v-model="formData.name"
              :placeholder="t('game.list.placeholder.gameName')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.gameId')"
            prop="gameId"
          >
            <el-input
              v-model="formData.gameId"
              :placeholder="t('game.list.placeholder.gameId')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.previewUrl')"
            prop="previewUrl"
          >
            <el-input
              v-model="formData.previewUrl"
              :placeholder="t('game.list.placeholder.previewUrl')"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <ImageUpload
            v-model="formData.bgUrl"
            :label="t('game.list.bgUrl')"
            prop="bgUrl"
          />
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.canImmersive')"
            prop="canImmersive"
          >
            <el-switch
              v-model="formData.canImmersive"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.serviceProvider')"
            prop="gameType"
          >
            <el-select
              v-model="formData.gameType"
              :placeholder="t('game.list.placeholder.serviceProvider')"
              style="width: 100%"
            >
              <el-option
                v-for="option in getServiceProviderOptions()"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="t('game.list.status')"
            prop="status"
          >
            <el-select
              v-model="formData.status"
              :placeholder="t('game.list.placeholder.status')"
              style="width: 100%"
            >
              <el-option
                v-for="option in getStatusOptions()"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('game.list.supportSeven')"
            prop="supportSeven"
          >
            <el-switch
              v-model="formData.supportSeven"
              :active-value="1"
              :inactive-value="0"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('game.list.supportFull')"
            prop="supportFull"
          >
            <el-switch
              v-model="formData.supportFull"
              :active-value="1"
              :inactive-value="0"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item
            :label="t('game.list.isZip')"
            prop="isZip"
          >
            <el-switch
              v-model="formData.isZip"
              :active-value="1"
              :inactive-value="0"
              :active-text="t('common.yes')"
              :inactive-text="t('common.no')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col
          v-if="formData.isZip === 1"
          :span="12"
        >
          <el-form-item
            :label="t('game.list.zipActive')"
            prop="zipActive"
          >
            <el-switch
              v-model="formData.zipActive"
              :active-value="1"
              :inactive-value="0"
              :active-text="t('status.enabled')"
              :inactive-text="t('status.disabled')"
              inline-prompt
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item
            :label="`${t('game.list.country')} (${disabledCountries.length})`"
            prop="countryList"
          >
            <div>
              <div class="flex flex-col gap-2">
                <CustomButton
                  :disabled="isSelectAllCountry"
                  @click="handleAddCountry"
                >
                  {{ t('buttons.addCountry') }}
                </CustomButton>

                <div
                  v-for="g in isCollapseCountryList
                    ? [...countryGroupList].toReversed().slice(0, 3)
                    : [...countryGroupList].toReversed()"
                  :key="g.key"
                  class="flex items-center gap-2"
                  :class="{
                    disabled:
                      isSelectAllCountry &&
                      !g.country?.find(c => c && c[c.length - 1] === 'ALL')
                  }"
                >
                  <CountryCascader
                    v-model="g.country"
                    show-checked-strategy="parent-when-all-selected"
                    :disabled-countries="disabledCountries"
                    item-style="width: 100%"
                    :label="''"
                    :maxTags="1"
                    :filterable="false"
                    show-select-all-button
                    :options="COUNTRY_OPTIONS_WITHOUT_ALL"
                  />

                  <el-input-number
                    v-model="g.sort"
                    :min="0"
                    :placeholder="t('field.sort')"
                  />

                  <CustomButton
                    scene="suffix"
                    @click="handleRemoveCountry(g.key)"
                  >
                    <IconifyIconOnline icon="ep:delete" />
                  </CustomButton>
                </div>
              </div>

              <div v-if="countryGroupList.length > 3">
                <CustomButton
                  v-if="isCollapseCountryList"
                  type="primary"
                  scene="operation"
                  @click="isCollapseCountryList = false"
                >
                  {{
                    t('game.list.expandCountry', {
                      count: countryGroupList.length - 3
                    })
                  }}{{ t('buttons.expand') }}
                </CustomButton>

                <CustomButton
                  v-else
                  type="primary"
                  scene="operation"
                  @click="isCollapseCountryList = true"
                >
                  {{ t('buttons.collapse') }}
                </CustomButton>
              </div>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <CustomButton @click="handleCancel">
        {{ t('buttons.cancel') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ t('buttons.confirm') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
.disabled {
  cursor: not-allowed;
  opacity: 0.3;
}
</style>
