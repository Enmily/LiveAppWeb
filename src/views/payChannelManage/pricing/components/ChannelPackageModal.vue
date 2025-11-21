<script setup lang="ts">
import { Delete, Plus } from '@element-plus/icons-vue'
import type {
  PackageFormData,
  PayChannelConfigResult,
  PayChannelPricingRecord,
  RechargePackage
} from '../types'
import {
  buildCountrySelectionPaths,
  getAreaCodeByCountryCode
} from '@/utils/country'
import type { FormInstance } from 'element-plus'

import { computed, ref } from 'vue'
import { debounce } from 'lodash-es'

import {
  postPayChannelSetAddAndUpdate,
  postPayChannelSetGetPayChannelConfig,
  postPayChannelSetGetUsdExchange
} from '@/api/payChannelSet'

import CountryCascader from '@/components/common/CountryCascader.vue'
import { useChannelList } from '@/hooks/useChannelList'

import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

import PureTable from '@pureadmin/table'

import { getPageConfig } from '../pageConfig'

interface Emits {
  (e: 'success'): void
}

const emit = defineEmits<Emits>()
const visible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const modalTitle = computed(() =>
  isEdit.value
    ? t('payChannelManage.pricing.modal.editChannelPackage')
    : t('payChannelManage.pricing.modal.addChannelPackage')
)
const MAX_PACKAGES = 10
// 获取页面配置
const { rechargePackageColumns } = getPageConfig()

// 表单数据
const formData = ref<PackageFormData>({
  id: undefined,
  orderNo: '',
  payChannelId: undefined,
  subPayChannelId: undefined,
  countryList: [],
  whiteUserId: undefined,
  coin: '',
  detailList: []
})
const productId = ref<number | undefined>(undefined)

// 不同币种对应的充值套餐列表
const packagesByCoin = ref<Record<string, RechargePackage[]>>({})
// 记录上一个币种，用于切换时保存数据
const previousCoin = ref<string>('')

// 表单规则
const rules = {
  payChannelId: [
    {
      required: true,
      message: t('payChannelManage.pricing.modal.majorChannelPlaceholder'),
      trigger: 'change'
    }
  ],
  // subPayChannelId: [
  //   {
  //     required: true,
  //     message: t('payChannelManage.pricing.modal.subChannelPlaceholder'),
  //     trigger: 'change'
  //   }
  // ],
  countryList: [
    {
      required: true,
      message: t('payChannelManage.validation.onlineCountriesRequired'),
      trigger: 'change'
    }
  ],
  coin: [
    {
      required: true,
      message: t('payChannelManage.pricing.modal.currencyPlaceholder'),
      trigger: 'change'
    }
  ]
}

// 国家选择数据
const countrySelection = ref<string[][]>([])

// 使用渠道列表 composable
const {
  mainChannelList: majorChannelList,
  subChannelList,
  fetchMainChannelList: fetchMajorChannelList,
  onMainChannelChange: handleMajorChannelChange
} = useChannelList()

// 币种列表
const currencyList = ref<Array<{ code: string; name: string }>>([])

// 白名单列表
const whiteList = ref<Array<{ label: string; value: number | string }>>([])

// 重置表单
const resetForm = () => {
  formData.value = {
    id: undefined,
    orderNo: '',
    payChannelId: undefined,
    subPayChannelId: undefined,
    countryList: [],
    whiteUserId: undefined,
    coin: '',
    detailList: []
  }
  countrySelection.value = []
  packagesByCoin.value = {}

  // 添加默认的充值套餐
  addDefaultRechargePackage()
}

// 打开模态框
const open = async (editData?: PayChannelPricingRecord) => {
  visible.value = true

  if (editData) {
    // 编辑模式
    isEdit.value = true
    // 填充表单数据
    const { setDetailList, ...rest } = editData

    formData.value = {
      ...formData.value,
      ...rest,
      detailList: setDetailList
    }
    productId.value = rest.id

    // 如果编辑模式下的detailList为空，添加默认数据
    if (formData.value.detailList.length === 0) {
      addDefaultRechargePackage()
    }
    // 根据国家代码构建级联选择器的路径
    countrySelection.value = buildCountrySelectionPaths(
      editData.countryList || []
    )

    // 将后台返回的套餐按币种分组
    const grouped: Record<string, RechargePackage[]> = {}

    ;(editData.setDetailList ?? []).forEach(pkg => {
      const key = pkg.coin || ''

      if (!grouped[key]) {
        grouped[key] = []
      }
      grouped[key].push({ ...pkg })
    })
    packagesByCoin.value = grouped
    // 根据当前币种展示对应套餐
    const currentCoin = formData.value.coin || ''

    formData.value.detailList = packagesByCoin.value[currentCoin] || []
    if (formData.value.detailList.length === 0) {
      addDefaultRechargePackage()
    }

    // 初始化上一个币种记录
    previousCoin.value = currentCoin
  } else {
    // 新增模式
    isEdit.value = false
    resetForm()
    // 新增模式下初始化上一个币种记录
    previousCoin.value = ''
  }

  await fetchMajorChannelList('')
  // 预填大渠道时，联动加载子渠道列表，确保子渠道下拉展示label
  if (formData.value.payChannelId !== undefined) {
    handleMajorChannelChange(formData.value.payChannelId as number)
  }
  fetchConfigData()
}

// 大渠道选择变化（重写以包含表单更新）
const handleMajorChannelChangeWrapper = (value: number) => {
  formData.value.subPayChannelId = undefined
  handleMajorChannelChange(value)
}

// 解析币种字符串数据
const parseCurrencyData = (currencyString: string) => {
  if (!currencyString) {
    return []
  }

  return currencyString
    .split(',')
    .map(item => {
      const [name, code] = item.trim().split('-')

      return { code: code || '', name: item || '' }
    })
    .filter(item => item.code && item.name)
}

// 获取配置数据（币种列表和白名单列表）
const fetchConfigData = async () => {
  try {
    const res = await postPayChannelSetGetPayChannelConfig()

    if (res.resultCode === 1 && res.result) {
      // 使用 pricing/types 中的最小类型
      const result = res.result as PayChannelConfigResult

      const currencyString =
        result.coinType?.settingsPrize ?? result.coinType?.configValue ?? ''

      currencyList.value = parseCurrencyData(currencyString)

      const wl = result.whiteList

      // 根据 whiteList 的数据类型进行处理
      if (Array.isArray(wl)) {
        // 如果是数组，使用 map 处理
        whiteList.value = wl.map(item => ({
          value: item.id,
          label: `${item.id}-${item.rubric ?? item.title}`
        }))
      } else if (wl && typeof wl === 'object') {
        // 如果是对象，使用现有逻辑
        whiteList.value = [
          {
            value: wl.id,
            label: `${wl.id}-${wl.rubric ?? wl.title}`
          }
        ]
      } else {
        // 如果为空或无效数据，设置为空数组
        whiteList.value = []
      }
    }
  } catch (error) {
    console.error(t('payChannelManage.pricing.message.fetchConfigError'), error)
  }
}

// 国家选择变化处理
const handleCountryChange = (countries: string[]) => {
  // countries 是扁平化的国家代码数组，如 ['SA', 'AE']
  const existingCountries = new Map(
    (formData.value.countryList || []).map(item => [item.country, item])
  )

  // 保留已存在国家的完整数据，新增的国家创建新数据
  formData.value.countryList = countries.map(countryCode => {
    const existing = existingCountries.get(countryCode)

    if (existing) {
      // 保留原有数据（包括 id 等字段）
      return existing
    }

    // 新增国家，创建新数据
    return {
      country: countryCode,
      area: getAreaCodeByCountryCode(countryCode)
    }
  })
}

// 币种选择变化处理
const handleCurrencyChange = (currencyCode: string) => {
  // 先保存上一个币种的套餐
  if (previousCoin.value) {
    packagesByCoin.value[previousCoin.value] = [
      ...(formData.value.detailList || [])
    ]
  }

  // 读取新币种的套餐，没有则创建新的空数组
  if (!packagesByCoin.value[currencyCode]) {
    packagesByCoin.value[currencyCode] = []
  }

  // 设置当前展示的套餐列表
  formData.value.detailList = [...packagesByCoin.value[currencyCode]]

  // 如果新币种没有套餐，添加一条默认的（复用 addDefaultRechargePackage，默认首充赠送金币为0）
  if (formData.value.detailList.length === 0) {
    addDefaultRechargePackage()
  } else {
    // 确保当前展示列表的币种字段一致
    formData.value.detailList.forEach(pkg => {
      pkg.coin = currencyCode
    })
  }

  // 更新上一个币种记录
  previousCoin.value = currencyCode
}

// 获取币种名称
const getCurrencyName = (currencyCode: string): string => {
  const currency = currencyList.value.find(c => c.code === currencyCode)

  return currency ? currency.name : currencyCode
}

// 添加默认充值套餐
const addDefaultRechargePackage = () => {
  const defaultPackage: RechargePackage = {
    coin: formData.value.coin || '',
    price: undefined,
    gold: undefined,
    goldDollar: undefined,
    dollarGold: undefined,
    firstSendGold: 0,
    productId: undefined
  }

  formData.value.detailList.push(defaultPackage)
  const key = formData.value.coin || ''

  packagesByCoin.value[key] = formData.value.detailList
}

// 添加充值套餐
const addRechargePackage = () => {
  if (formData.value.detailList.length >= MAX_PACKAGES) {
    message(t('payChannelManage.pricing.approvalSuccess.maxPackages'), {
      type: 'warning'
    })
    return
  }

  const newPackage: RechargePackage = {
    coin: formData.value.coin,
    productId: undefined,
    price: undefined,
    gold: undefined,
    goldDollar: undefined,
    dollarGold: undefined,
    firstSendGold: 0
  }

  formData.value.detailList.push(newPackage)
  const key = formData.value.coin || ''

  packagesByCoin.value[key] = formData.value.detailList
}

// 删除充值套餐
const removeRechargePackage = (index: number) => {
  // 确保至少保留一行数据
  if (formData.value.detailList.length > 1) {
    formData.value.detailList.splice(index, 1)
  } else {
    message(t('payChannelManage.pricing.approvalSuccess.minPackages'), {
      type: 'warning'
    })
  }
}

// 通过接口获取1美元充值金币数/金币单价
const calculateUsdRechargeGoldCoins = async (pkg: RechargePackage) => {
  if (pkg.price > 0 && pkg.gold > 0) {
    try {
      ;(pkg as any)._usdLoading = true
      const res = await postPayChannelSetGetUsdExchange({
        coinType: pkg.coin,
        price: pkg.price,
        gold: pkg.gold
      })

      if (res.resultCode === 1 && res.result) {
        pkg.goldDollar = res.result?.goldDollar
        pkg.dollarGold = res.result?.dollarGold
        pkg.usd = res.result?.usd
      }
    } catch (error) {
      console.error('获取美元金币数失败:', error)
      message(t('payChannelManage.pricing.message.getUsdExchangeError'), {
        type: 'error'
      })
      // 失败时清空结果
      pkg.goldDollar = undefined
      pkg.dollarGold = undefined
      pkg.usd = undefined
    } finally {
      ;(pkg as any)._usdLoading = false
    }
  }
}

// 防抖：避免价格/金币输入快速变更时重复请求（使用 lodash-es 的 debounce）
const calculateDebounceFns = new WeakMap<
  RechargePackage,
  ReturnType<typeof debounce>
>()

const handlePriceOrGoldChange = (pkg: RechargePackage) => {
  // 修改输入时先重置结果并标记加载中
  pkg.goldDollar = undefined
  pkg.dollarGold = undefined
  pkg.usd = undefined
  ;(pkg as any)._usdLoading = true

  let fn = calculateDebounceFns.get(pkg)

  if (!fn) {
    fn = debounce(() => {
      void calculateUsdRechargeGoldCoins(pkg)
    }, 300)
    calculateDebounceFns.set(pkg, fn)
  }

  fn()
}

// 格式化价格，确保大于0且保留两位小数
const formatPrice = (pkg: RechargePackage) => {
  if (pkg.price <= 0) {
    pkg.price = undefined
  } else {
    pkg.price = Math.round(pkg.price * 100) / 100
  }
}

// 格式化金币数，确保大于0且为整数
const formatGold = (pkg: RechargePackage) => {
  if (pkg.gold <= 0) {
    pkg.gold = undefined
  } else {
    pkg.gold = Math.floor(pkg.gold)
  }
}

// 保存
const handleSave = async () => {
  try {
    await formRef.value?.validate()

    // 过滤掉空的占位数据，只保留有效的充值套餐
    const filteredDetailList = formData.value.detailList.filter(
      pkg => pkg.price && pkg.price > 0 && pkg.gold && pkg.gold > 0
    )

    // 校验：套餐ID必填
    const missingIdIndex = filteredDetailList.findIndex(pkg => !pkg.productId)

    if (missingIdIndex !== -1) {
      message(
        t('payChannelManage.pricing.message.packageIdRequired') ||
          '请填写套餐ID',
        { type: 'warning' }
      )
      return
    }

    // 为每个有效套餐计算 USD 相关数据
    const processedDetailList = await Promise.all(
      filteredDetailList.map(async pkg => {
        // 如果还没有 USD 数据，则计算
        if (!pkg.goldDollar || !pkg.dollarGold || !pkg.usd) {
          await calculateUsdRechargeGoldCoins(pkg)
        }
        return pkg
      })
    )

    // 创建提交数据，使用处理后的数据
    const submitData = {
      ...formData.value,
      detailList: processedDetailList
    }

    // 这里应该调用保存API
    const res = await postPayChannelSetAddAndUpdate(submitData)

    if (res.resultCode === 1) {
      message(
        isEdit.value
          ? t('payChannelManage.pricing.message.editSuccess')
          : t('payChannelManage.pricing.message.addSuccess'),
        {
          type: 'success'
        }
      )
      emit('success')
      visible.value = false
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('payChannelManage.pricing.channelPackageModal.operationFailed'), {
      type: 'error'
    })
  }
}

// 只有当有效行的美元相关数据加载完成后才允许点击确认
const isUsdReady = computed(() => {
  const list = formData.value.detailList || []

  return list.every(pkg => {
    // 仅对有效数据行进行校验；占位/无效行不阻塞
    if (!pkg.price || pkg.price <= 0 || !pkg.gold || pkg.gold <= 0) {
      return true
    }

    const loading = (pkg as any)._usdLoading

    return !loading
  })
})

// 关闭弹窗
const handleClose = () => {
  visible.value = false
  resetForm()
  formRef.value?.resetFields()
}

// 暴露方法给父组件
defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="modalTitle"
    width="80%"
    :before-close="handleClose"
    @close="handleClose"
  >
    <div class="channel-package-modal">
      <div class="form-section">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-width="140px"
        >
          <el-form-item
            :label="t('payChannelManage.pricing.modal.packageOrderNumber')"
          >
            <el-input
              v-model="formData.orderNo"
              disabled
              :placeholder="
                t(
                  'payChannelManage.pricing.channelPackageModal.systemAutoGenerate'
                )
              "
            />
          </el-form-item>

          <el-form-item
            :label="t('payChannelManage.pricing.modal.majorChannel')"
            prop="payChannelId"
            required
          >
            <el-select
              v-model="formData.payChannelId"
              :placeholder="
                t('payChannelManage.pricing.modal.majorChannelPlaceholder')
              "
              @change="handleMajorChannelChangeWrapper"
            >
              <el-option
                v-for="channel in majorChannelList"
                :key="channel.id"
                :label="channel.name"
                :value="channel.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item
            :label="t('payChannelManage.pricing.modal.subChannel')"
            prop="subPayChannelId"
          >
            <el-select
              v-model="formData.subPayChannelId"
              :placeholder="
                t('payChannelManage.pricing.modal.subChannelPlaceholder')
              "
            >
              <el-option
                v-for="channel in subChannelList"
                :key="channel.id"
                :label="channel.name"
                :value="channel.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item
            :label="t('payChannelManage.pricing.modal.countries')"
            prop="countryList"
            required
          >
            <CountryCascader
              v-model="countrySelection"
              label=""
              @change="handleCountryChange"
            />
          </el-form-item>

          <el-form-item :label="t('payChannelManage.pricing.modal.whitelist')">
            <el-select
              v-model="formData.whiteUserId"
              :placeholder="
                t('payChannelManage.pricing.modal.whitelistPlaceholder')
              "
              filterable
              clearable
            >
              <el-option
                v-for="whitelist in whiteList"
                :key="whitelist.value"
                :label="whitelist.label"
                :value="whitelist.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item
            :label="t('payChannelManage.pricing.modal.currency')"
            prop="coin"
            required
          >
            <el-select
              v-model="formData.coin"
              :placeholder="
                t('payChannelManage.pricing.modal.currencyPlaceholder')
              "
              @change="handleCurrencyChange"
            >
              <el-option
                v-for="currency in currencyList"
                :key="currency.code"
                :label="currency.name"
                :value="currency.code"
              />
            </el-select>
          </el-form-item>
        </el-form>

        <!-- 充值套餐表格 -->
        <div
          v-if="formData?.coin"
          class="recharge-package-section"
        >
          <h3>{{ t('payChannelManage.pricing.channelPackageModal.title') }}</h3>

          <PureTable
            :data="formData.detailList"
            :columns="rechargePackageColumns"
            border
            style="width: 100%"
            label-width="auto"
            align="center"
          >
            <template #coin="{ row }">
              <span>{{ getCurrencyName(row.coin) }}</span>
            </template>

            <template #price="{ row }">
              <el-input
                v-model.number="row.price"
                type="number"
                :step="0.01"
                :precision="2"
                :placeholder="
                  t('payChannelManage.pricing.rechargePackage.price')
                "
                @input="handlePriceOrGoldChange(row)"
                @blur="formatPrice(row)"
              />
            </template>

            <template #rechargeGoldCoins="{ row }">
              <el-input
                v-model.number="row.gold"
                type="number"
                :step="1"
                :precision="0"
                :placeholder="
                  t(
                    'payChannelManage.pricing.rechargePackage.rechargeGoldCoins'
                  )
                "
                @input="handlePriceOrGoldChange(row)"
                @blur="formatGold(row)"
              />
            </template>

            <template #firstSendGold="{ row }">
              <el-input
                v-model.number="row.firstSendGold"
                type="number"
                :step="1"
                :precision="0"
                disabled
                :placeholder="
                  t(
                    'payChannelManage.pricing.rechargePackage.firstRechargeBonusGold'
                  )
                "
              />
            </template>

            <template #productId="{ row }">
              <el-input
                v-model.number="row.productId"
                :placeholder="
                  t('payChannelManage.pricing.rechargePackage.packageId')
                "
                required
              />
            </template>

            <template #goldCoinUnitPrice="{ row }">
              <span>{{ row.goldDollar }}</span>
            </template>

            <template #usdRechargeGoldCoins="{ row }">
              <span>{{ row.dollarGold }}</span>
            </template>

            <template #operation="{ index }">
              <el-button
                type="primary"
                size="small"
                @click="addRechargePackage"
              >
                <el-icon><Plus /></el-icon>
                {{ t('buttons.add') }}
              </el-button>

              <el-button
                type="danger"
                size="small"
                @click="removeRechargePackage(index)"
              >
                <el-icon><Delete /></el-icon>
                {{ t('buttons.delete') }}
              </el-button>
            </template>
          </PureTable>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="handleClose">{{ t('buttons.cancel') }}</el-button>

      <el-button
        type="primary"
        :disabled="!isUsdReady"
        @click="handleSave"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.channel-package-modal {
  display: flex;
  gap: 20px;

  .form-section {
    flex: 1;
  }

  .recharge-package-section {
    margin-top: 20px;

    h3 {
      margin-bottom: 16px;
      color: #333;
    }

    .add-package-btn {
      margin-top: 16px;
      text-align: center;
    }
  }
}
</style>
